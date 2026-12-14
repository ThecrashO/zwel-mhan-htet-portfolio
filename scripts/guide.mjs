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
      await p.goto("http://127.0.0.1:3000/design", {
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
            "/design-" +
            width +
            "-" +
            theme +
            "-" +
            lang +
            ".png",
          fullPage: true,
        });
      }
      await p.close();
    }
} finally {
  await browser.close();
}
