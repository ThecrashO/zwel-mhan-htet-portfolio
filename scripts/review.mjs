import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  for (const width of [375, 768, 1280])
    for (const theme of ["light", "dark"]) {
      const p = await browser.newPage({
        viewport: { width, height: 850 },
        colorScheme: theme,
      });
      p.setDefaultTimeout(12000);
      p.on("pageerror", (e) => console.log(e.message.slice(0, 140)));
      await p.goto((process.env.SITE || "http://127.0.0.1:3982") + "/en/", {
        waitUntil: "networkidle",
      });
      for (const lang of ["en", "my"]) {
        if (lang === "my") await p.getByText("မြန်မာ", { exact: true }).click();
        await p.locator("html[lang=" + lang + "] main").waitFor();
        await p.evaluate(() => document.fonts.ready);
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          throw Error("overflow");
        await p.screenshot({
          path:
            ".ui-review/" +
            new Date().toISOString().slice(0, 10) +
            "/home-" +
            width +
            "-" +
            theme +
            "-" +
            lang +
            ".png",
          fullPage: true,
        });
      }
      await p.locator("summary").first().click();
      const output = p.locator("blockquote").first();
      const initial = await output.innerText();
      await p.locator("select").selectOption("1");
      if(initial===await output.innerText()) throw Error("Prompt unchanged");
      await p.locator("summary").last().click();
      await p.locator("blockquote").last().waitFor();
      await p.locator("header button").click();
      await p.locator("html."+(theme==="dark"?"light":"dark")).waitFor();
      if(await p.locator("footer a").count()!==2)throw Error("Contact links missing");
      await p.close();
    }
} finally {
  await browser.close();
}
