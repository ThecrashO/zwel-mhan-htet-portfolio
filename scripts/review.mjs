import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const base = process.env.SITE || "http://127.0.0.1:3982";
const errors = [];
async function check(width, theme) {
  const p = await browser.newPage({
    viewport: { width, height: 850 },
    colorScheme: theme,
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(9000);
  await p.goto(base + "/en/");
  const burger = p.locator(".burger");
  async function navigate(index) {
    await p.waitForLoadState("networkidle");
    if (width <= 980) await burger.click();
    await p.locator("nav a").nth(index).click();
  }
  if (width <= 980) {
    await expect(p.locator("nav")).toBeHidden();
    const before = await p.locator("main").boundingBox();
    await burger.click();
    await expect(p.locator("nav")).toBeVisible();
    expect(
      await p.evaluate(
        () =>
          document.querySelector("nav").getBoundingClientRect().bottom >
          document.querySelector("main").getBoundingClientRect().top,
      ),
    ).toBe(true);
    expect(await p.locator("main").boundingBox()).toEqual(before);
    expect((await p.locator("nav").boundingBox()).width).toBe(width);
    await p.screenshot({ path: "/tmp/menu-" + width + "-" + theme + ".png" });
    await p.keyboard.press("Escape");
    await expect(burger).toBeFocused();
    await burger.click();
    await p.mouse.click(8, 320);
    await expect(p.locator("nav")).toBeHidden();
  } else await expect(burger).toBeHidden();
  for (const [i, section] of ["", "lessons/", "about/", "contact/"].entries()) {
    if (i) await navigate(i);
    for (const lang of ["en", "my"]) {
      if (lang === "my") await p.locator("header a[lang]").click();
      await expect(p).toHaveURL(base + "/" + lang + "/" + section);
      await expect(p.locator("nav a").nth(i)).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect(p.locator("h1")).toHaveCount(1);
      if (lang === "en")
        await expect(p.locator("main p").first()).toHaveCSS(
          "font-size",
          "15px",
        );
      await p.evaluate(() => document.fonts.ready);
      expect(
        await p.locator("header").evaluate((el) => el.offsetHeight),
      ).toBeLessThanOrEqual(72);
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("overflow " + p.url() + width);
      await p.screenshot({
        fullPage: true,
        path:
          ".ui-review/2026-12-14/pages/" +
          (section.slice(0, -1) || "home") +
          "-" +
          width +
          "-" +
          theme +
          "-" +
          lang +
          ".png",
      });
      if (i === 1) {
        await p.locator("summary").first().click();
        const quote = p.locator("blockquote").first();
        const initial = await quote.innerText();
        await p.locator("select").selectOption("1");
        await expect(quote).not.toHaveText(initial);
        await p.locator("summary").last().click();
        await expect(p.locator("blockquote").last()).toBeVisible();
      }
      if (i === 3)
        await expect(
          p.locator('main a[href^="https://www.facebook.com/"]'),
        ).toHaveCount(2);
    }
    await p.locator("header a[lang]").click();
  }
  await navigate(0);
  for (const lang of ["en", "my"]) {
    await p.goto(base + "/" + lang + "/");
    await expect(p.locator("main > section")).toHaveCount(1);
    await expect(p.locator(".blue-hero")).toBeVisible();
    await expect(p.locator("main [data-slot='card']")).toHaveCount(0);
    await expect(p.locator(".hero-actions a").first()).toHaveAttribute(
      "href",
      "/" + lang + "/lessons/",
    );
  }
  await p.goto(base + "/en/lessons/#image");
  await expect(p.locator("details#image")).toHaveAttribute("open", "");
  await p.locator("header button:not(.burger)").click();
  await p.locator("html." + (theme === "dark" ? "light" : "dark")).waitFor();
  if (theme === "light") {
    const section =
      width === 375 ? "lessons" : width === 768 ? "about" : "contact";
    await p.goto(base + "/my/#" + section);
    await expect(p).toHaveURL(base + "/my/" + section + "/");
  }
  await p.close();
}
try {
  for (const width of [375, 768, 1280])
    await Promise.all(["light", "dark"].map((theme) => check(width, theme)));
  expect(errors).toEqual([]);
  console.log("48 page views passed");
} finally {
  await browser.close();
}
