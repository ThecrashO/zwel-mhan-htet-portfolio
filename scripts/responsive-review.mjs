#!/usr/bin/env node
/**
 * Responsive UX review. Start the site separately; this script never starts it.
 *
 *   node scripts/responsive-review.mjs
 *   SITE=http://127.0.0.1:3982 SCREENSHOTS=none node scripts/responsive-review.mjs
 *   SCREENSHOTS=all node scripts/responsive-review.mjs
 *
 * SCREENSHOTS: representative (default), all, or none.
 * Default screenshots: home at 375, 768, and 1440px, both locales/themes.
 * Results: .ui-review/responsive/summary.json; final stdout is a JSON summary.
 * Exit code: 0 = passed, 1 = UX/setup failure. No networkidle waits are used.
 */
import { chromium, expect as playwrightExpect } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const output = path.join(project, ".ui-review", "responsive");
const site = (process.env.SITE || "http://127.0.0.1:3000").replace(/\/+$/, "");
const widths = [320, 375, 430, 768, 980, 1024, 1440];
const themes = ["light", "dark"];
const locales = ["en", "my"];
const sections = ["home", "lessons", "about", "contact"];
const screenshotMode = process.env.SCREENSHOTS || "representative";
const timeout = 15_000;
const navigationTimeout = 90_000; // Allow cold route compilation in next dev.
const expect = playwrightExpect.configure({ timeout });
const concurrency = 2;
const report = {
  startedAt: new Date().toISOString(),
  configuration: {
    site,
    widths,
    themes,
    locales,
    sections,
    viewportHeight: 900,
    concurrency,
    mobileNavigationMaxWidth: 980,
    screenshotMode,
    output,
  },
  cases: [],
  runtimeErrors: [],
  setupErrors: [],
};

if (process.argv.includes("--help")) {
  console.log(
    "Usage: [SITE=http://127.0.0.1:3000] [SCREENSHOTS=representative|all|none] node scripts/responsive-review.mjs\nResults are written to .ui-review/responsive/summary.json. The site must already be running. Browser execution is limited to two pages.",
  );
  process.exit(0);
}

const routePath = (locale, section) =>
  `/${locale}/${section === "home" ? "" : `${section}/`}`;
const normalizePath = (value) => value.replace(/\/+$/, "") || "/";
const errorText = (error) =>
  String(error?.stack || error)
    .replace(/\u001b\[[0-9;]*m/g, "")
    .slice(0, 16_000);
const palette = (page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.body);
    return { background: style.backgroundColor, foreground: style.color };
  });
const colorScheme = (page) =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).colorScheme.trim(),
  );

async function ready(page) {
  await page.waitForLoadState("domcontentloaded", {
    timeout: navigationTimeout,
  });
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await page.waitForLoadState("load", { timeout: navigationTimeout });
  // Font completion is an explicit signal; a dev server's HMR connection is not.
  await page.evaluate(async (limit) => {
    let timer;
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("Fonts did not settle")),
            limit,
          );
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  }, timeout);
}

async function go(page, locale, section) {
  const response = await page.goto(site + routePath(locale, section), {
    waitUntil: "domcontentloaded",
    timeout: navigationTimeout,
  });
  expect(response, "Navigation should receive an HTTP response").not.toBeNull();
  expect(
    response.status(),
    "Page should not return an HTTP error",
  ).toBeLessThan(400);
  await ready(page);
}

function createCase(width, theme, locale, section) {
  const record = {
    id: `${section}-${width}-${theme}-${locale}`,
    width,
    theme,
    locale,
    section,
    url: site + routePath(locale, section),
    checks: [],
    metrics: {},
    screenshots: [],
  };
  report.cases.push(record);
  return record;
}

async function check(record, name, action) {
  const started = Date.now();
  try {
    await action();
    record.checks.push({
      name,
      status: "passed",
      durationMs: Date.now() - started,
    });
    return true;
  } catch (error) {
    record.checks.push({
      name,
      status: "failed",
      durationMs: Date.now() - started,
      error: errorText(error),
    });
    return false;
  }
}

async function resetScroll(page) {
  await page.evaluate(() =>
    window.scrollTo({ top: 0, left: 0, behavior: "instant" }),
  );
}

async function geometry(page) {
  return page.getByRole("main").evaluate((main) => {
    const visible = (el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return (
        rect.width > 0 &&
        rect.height > 0 &&
        style.visibility !== "hidden" &&
        style.display !== "none" &&
        el.getClientRects().length > 0
      );
    };
    const describe = (el) =>
      `${el.tagName.toLowerCase()}: ${(el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 100)}`;
    const box = main.getBoundingClientRect();
    const offenders = [];
    // Portraits may intentionally bleed inside an overflow-clipped hero. SVG
    // artwork is decorative. Test readable content/controls, not those assets.
    const elements = main.querySelectorAll(
      "h1,h2,h3,p,blockquote,label,a,button,input:not([type=hidden]),textarea,select,summary",
    );
    let checkedElements = 0;
    for (const el of elements) {
      if (!visible(el)) continue;
      checkedElements++;
      const rect = el.getBoundingClientRect();
      if (rect.left < -1 || rect.right > innerWidth + 1) {
        offenders.push({
          element: describe(el),
          left: rect.left,
          right: rect.right,
          kind: "element",
        });
      }
      // Detect text clipped by overflow-x:hidden even when its container fits.
      if (el.matches("input,textarea,select")) continue;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (
          !node.textContent.trim() ||
          !visible(parent) ||
          parent.closest("select,option,svg")
        )
          continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) {
          if (
            line.width > 0 &&
            (line.left < -1 || line.right > innerWidth + 1)
          ) {
            offenders.push({
              element: describe(el),
              text: node.textContent.trim().slice(0, 100),
              left: line.left,
              right: line.right,
              kind: "text",
            });
            break;
          }
        }
      }
    }
    return {
      viewportWidth: innerWidth,
      documentWidth: Math.max(
        document.documentElement.scrollWidth,
        document.body.scrollWidth,
      ),
      overflowPx: Math.max(
        0,
        Math.max(
          document.documentElement.scrollWidth,
          document.body.scrollWidth,
        ) - innerWidth,
      ),
      main: { left: box.left, right: box.right, width: box.width },
      checkedElements,
      offenders,
    };
  });
}

async function targetSizes(page) {
  return page.evaluate(() => {
    const targets = [];
    for (const el of document.querySelectorAll(
      "header a, a, button, summary, [role=button]",
    )) {
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      if (
        !box.width ||
        !box.height ||
        !el.getClientRects().length ||
        style.visibility === "hidden"
      )
        continue;
      const radius = parseFloat(style.borderTopLeftRadius) || 0;
      const pill = radius >= Math.min(box.width, box.height) / 2 - 1;
      const iconAction =
        el.matches("a,button,[role=button]") && !!el.querySelector("svg,img");
      if (
        !el.matches("button,summary,[role=button]") &&
        !el.closest("header") &&
        !pill &&
        !iconAction
      )
        continue;
      targets.push({
        element: el.tagName.toLowerCase(),
        name: (el.getAttribute("aria-label") || el.textContent || "")
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 100),
        height: box.height,
        width: box.width,
        pill,
        iconAction,
      });
    }
    return targets;
  });
}

async function menuChecks(page, record, t) {
  const header = page.getByRole("banner");
  const nav = header.getByRole("navigation", { includeHidden: true });
  const trigger = header.locator("button[aria-expanded][aria-controls]");
  await check(record, "navigation breakpoint and active page", async () => {
    await expect(nav).toHaveCount(1);
    await expect(trigger).toHaveCount(1);
    await expect(nav.locator("a")).toHaveCount(sections.length);
    const active = nav.locator('a[aria-current="page"]');
    await expect(active).toHaveCount(1);
    expect(
      normalizePath(
        new URL(await active.getAttribute("href"), page.url()).pathname,
      ),
    ).toBe(normalizePath(routePath(record.locale, record.section)));
    if (record.width <= 980) {
      await expect(trigger).toBeVisible();
      await expect(trigger).toHaveAccessibleName(t.openMenu);
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(nav).toBeHidden();
    } else {
      await expect(trigger).toBeHidden();
      await expect(nav).toBeVisible();
      for (const link of await nav.getByRole("link").all())
        await expect(link).toBeVisible();
    }
  });
  if (record.width > 980) return;
  await check(
    record,
    "menu overlays without moving main; Escape restores trigger focus",
    async () => {
      await resetScroll(page);
      const snapshot = () =>
        page.getByRole("main").evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return {
            x: rect.x + scrollX,
            y: rect.y + scrollY,
            width: rect.width,
            height: rect.height,
          };
        });
      const before = await snapshot();
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(nav).toBeVisible();
      const after = await snapshot();
      const delta = Object.fromEntries(
        Object.keys(before).map((key) => [
          key,
          Math.abs(after[key] - before[key]),
        ]),
      );
      record.metrics.menuMainDelta = delta;
      for (const value of Object.values(delta))
        expect(
          value,
          "Opening the menu must leave main in place",
        ).toBeLessThanOrEqual(1);
      const navBox = await nav.boundingBox();
      const headerBox = await header.boundingBox();
      expect(
        navBox.x,
        "Mobile menu should span the viewport",
      ).toBeGreaterThanOrEqual(-1);
      expect(navBox.x).toBeLessThanOrEqual(1);
      expect(Math.abs(navBox.width - record.width)).toBeLessThanOrEqual(1);
      expect(
        navBox.y,
        "Menu should begin below the header row",
      ).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 1);
      expect(
        navBox.y + navBox.height,
        "Menu should overlay the main area",
      ).toBeGreaterThan(after.y - (await page.evaluate(() => scrollY)));
      const targets = await targetSizes(page);
      expect(
        targets.filter((target) => target.height < 43.99),
        "Open-menu links and controls need 44px targets",
      ).toEqual([]);
      await nav.getByRole("link").first().focus();
      await page.keyboard.press("Escape");
      await expect(nav).toBeHidden();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).toBeFocused();
    },
  );
  // Keep later checks usable even if an earlier menu assertion failed.
  await page.keyboard.press("Escape");
}

async function lessonChecks(page, record, t) {
  const main = page.getByRole("main");
  await check(
    record,
    "lesson disclosures and task selector change visible feedback",
    async () => {
      const prompt = main
        .locator("details")
        .filter({ has: page.getByText(t.build, { exact: true }) });
      const image = main
        .locator("details")
        .filter({ has: page.getByText(t.sample, { exact: true }) });
      await expect(prompt).toHaveCount(1);
      await prompt.locator("summary").click();
      await expect(prompt).toHaveAttribute("open", "");
      const select = prompt.getByRole("combobox", { name: t.topic });
      await expect(select).toBeVisible();
      const feedback = prompt.locator("blockquote");
      await expect(feedback).toHaveText(t.result);
      await select.selectOption({ label: t.two });
      await expect(feedback).toHaveText(t.report);
      await select.selectOption({ label: t.three });
      await expect(feedback).toHaveText(t.video);
      await select.selectOption({ label: t.one });
      await expect(feedback).toHaveText(t.result);
      await image.locator("summary").click();
      await expect(image).toHaveAttribute("open", "");
      await expect(image.locator("blockquote")).toBeVisible();
      await expect(image.locator("blockquote")).toHaveText(t.tea);
      // A disclosure must also close, not just reveal its content once.
      await image.locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(image).not.toHaveAttribute("open", "");
      await image.locator("summary").click();
      await expect(image.locator("blockquote")).toBeVisible();
    },
  );
}

async function pageChecks(page, record, messages) {
  const t = messages[record.locale];
  const main = page.getByRole("main");
  const header = page.getByRole("banner");
  await check(
    record,
    "localized route and exactly one visible h1",
    async () => {
      expect(normalizePath(new URL(page.url()).pathname)).toBe(
        normalizePath(routePath(record.locale, record.section)),
      );
      await expect(page.locator("html")).toHaveAttribute("lang", record.locale);
      await expect(main).toHaveAttribute("lang", record.locale);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    },
  );
  if (record.section === "lessons") await lessonChecks(page, record, t);
  await resetScroll(page);
  await check(
    record,
    "document has at most 1px horizontal overflow and main content fits",
    async () => {
      const result = await geometry(page);
      record.metrics.geometry = result;
      expect(
        result.overflowPx,
        "Document overflow in pixels",
      ).toBeLessThanOrEqual(1);
      expect(result.main.left).toBeGreaterThanOrEqual(-1);
      expect(result.main.right).toBeLessThanOrEqual(record.width + 1);
      expect(result.main.width).toBeGreaterThan(0);
      expect(
        result.offenders,
        "Readable content must fit even if overflow is clipped",
      ).toEqual([]);
    },
  );
  await check(
    record,
    "compact header and visible locale/theme controls",
    async () => {
      const box = await header.boundingBox();
      record.metrics.headerHeight = box.height;
      expect(box.x).toBeGreaterThanOrEqual(-1);
      expect(box.x + box.width).toBeLessThanOrEqual(record.width + 1);
      // Only the 320px viewport may use a second compact control row.
      expect(box.height).toBeLessThanOrEqual(record.width === 320 ? 128 : 80);
      if (box.height > 80) {
        const tops = await header
          .locator("a,button")
          .evaluateAll((els) =>
            els
              .filter(
                (el) =>
                  el.getClientRects().length &&
                  el.getBoundingClientRect().height > 0,
              )
              .map((el) => el.getBoundingClientRect().top),
          );
        expect(
          Math.max(...tops) - Math.min(...tops),
          "A taller 320px header must actually wrap",
        ).toBeGreaterThan(20);
      }
      const locale = header.getByRole("link", {
        name: t.language,
        exact: true,
      });
      const theme = header.getByRole("button", { name: t.theme, exact: true });
      await expect(locale).toBeVisible();
      await expect(theme).toBeVisible();
      for (const control of [locale, theme]) {
        const controlBox = await control.boundingBox();
        expect(controlBox.x).toBeGreaterThanOrEqual(-1);
        expect(controlBox.x + controlBox.width).toBeLessThanOrEqual(
          record.width + 1,
        );
      }
    },
  );
  await menuChecks(page, record, t);
  await check(
    record,
    "pill, icon, button and disclosure targets are at least 44px tall",
    async () => {
      const targets = await targetSizes(page);
      record.metrics.targets = targets;
      expect(targets.length).toBeGreaterThan(0);
      expect(targets.filter((target) => target.height < 43.99)).toEqual([]);
      for (const button of await page.getByRole("button").all())
        await expect(button).toHaveAccessibleName(/\S/);
    },
  );
  await check(
    record,
    "English reading copy is 15px; form controls are 16px",
    async () => {
      const sizes = await main.evaluate((el) => {
        const visible = (node) =>
          node.getClientRects().length &&
          node.getBoundingClientRect().height > 0 &&
          getComputedStyle(node).visibility !== "hidden";
        const collect = (selector) =>
          [...el.querySelectorAll(selector)].filter(visible).map((node) => ({
            element: node.tagName.toLowerCase(),
            text: (node.textContent || node.getAttribute("aria-label") || "")
              .trim()
              .replace(/\s+/g, " ")
              .slice(0, 100),
            fontSize: parseFloat(getComputedStyle(node).fontSize),
          }));
        return {
          reading: collect("p,blockquote,label"),
          controls: collect("input:not([type=hidden]),textarea,select"),
        };
      });
      record.metrics.typography = sizes;
      if (record.locale === "en") {
        expect(
          sizes.reading.length,
          "Each page should contain reading copy",
        ).toBeGreaterThan(0);
        expect(
          sizes.reading.filter((item) => Math.abs(item.fontSize - 15) > 0.01),
        ).toEqual([]);
      }
      expect(
        sizes.controls.filter((item) => Math.abs(item.fontSize - 16) > 0.01),
      ).toEqual([]);
      if (record.section === "lessons")
        expect(sizes.controls.length).toBeGreaterThan(0);
    },
  );
  if (["home", "about"].includes(record.section)) {
    await check(
      record,
      "portrait image is visible and has loaded real image data",
      async () => {
        const portrait = main.getByRole("img", {
          name: record.section === "home" ? t.portrait : t.brand,
          exact: true,
        });
        await expect(portrait).toHaveCount(1);
        await portrait.scrollIntoViewIfNeeded(); // Also triggers the lazy about portrait.
        await expect(portrait).toBeVisible();
        await expect
          .poll(() =>
            portrait.evaluate(
              (img) =>
                img.complete && img.naturalWidth > 1 && img.naturalHeight > 1,
            ),
          )
          .toBe(true);
        record.metrics.portrait = await portrait.evaluate((img) => ({
          src: img.currentSrc,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        }));
      },
    );
  }
  await check(
    record,
    "theme toggle changes the visible palette and restores the initial theme",
    async () => {
      const theme = header.getByRole("button", { name: t.theme, exact: true });
      const opposite = record.theme === "dark" ? "light" : "dark";
      await expect.poll(() => colorScheme(page)).toBe(record.theme);
      const before = await palette(page);
      await theme.click();
      await expect.poll(() => colorScheme(page)).toBe(opposite);
      await expect.poll(() => palette(page)).not.toEqual(before);
      record.metrics.themePalette = { before, toggled: await palette(page) };
      await theme.click();
      await expect.poll(() => colorScheme(page)).toBe(record.theme);
      await expect.poll(() => palette(page)).toEqual(before);
    },
  );
  // Restore isolation if a palette assertion failed after the first click.
  await page.evaluate(
    (theme) => localStorage.setItem("theme", theme),
    record.theme,
  );
  if (
    screenshotMode === "all" ||
    (screenshotMode === "representative" &&
      record.section === "home" &&
      [375, 768, 1440].includes(record.width))
  ) {
    await check(record, "save screenshot", async () => {
      await resetScroll(page);
      const filename = path.join(output, `${record.id}.png`);
      await page.screenshot({
        path: filename,
        fullPage: true,
        animations: "disabled",
        caret: "hide",
      });
      record.screenshots.push(filename);
    });
  }
}

async function switchLocale(page, record, other, messages) {
  return check(record, "locale link preserves the current page", async () => {
    const link = page
      .getByRole("banner")
      .getByRole("link", {
        name: messages[record.locale].language,
        exact: true,
      });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("lang", other);
    const destination = new URL(await link.getAttribute("href"), page.url());
    expect(destination.origin).toBe(new URL(site).origin);
    expect(normalizePath(destination.pathname)).toBe(
      normalizePath(routePath(other, record.section)),
    );
    await link.click();
    await page.waitForURL(
      (url) =>
        normalizePath(url.pathname) ===
        normalizePath(routePath(other, record.section)),
      { waitUntil: "domcontentloaded", timeout: navigationTimeout },
    );
    await ready(page);
  });
}

async function scenario(browser, width, theme, messages) {
  let context;
  let active;
  try {
    context = await browser.newContext({
      viewport: { width, height: 900 },
      colorScheme: theme,
      reducedMotion: "reduce",
    });
    // Pin the app preference before next-themes mounts, not merely the OS hint.
    await context.addInitScript(
      (value) => localStorage.setItem("theme", value),
      theme,
    );
    const page = await context.newPage();
    page.setDefaultTimeout(timeout);
    page.setDefaultNavigationTimeout(navigationTimeout);
    page.on("pageerror", (error) =>
      report.runtimeErrors.push({
        width,
        theme,
        caseId: active?.id || null,
        url: page.url(),
        error: errorText(error),
      }),
    );
    for (const section of sections) {
      const english = createCase(width, theme, "en", section);
      active = english;
      const loaded = await check(english, "page loads and fonts settle", () =>
        go(page, "en", section),
      );
      if (!loaded) {
        const missing = createCase(width, theme, "my", section);
        active = missing;
        if (
          await check(missing, "page loads and fonts settle", () =>
            go(page, "my", section),
          )
        ) {
          await pageChecks(page, missing, messages);
          await switchLocale(page, missing, "en", messages);
        }
        continue;
      }
      await pageChecks(page, english, messages);
      const switched = await switchLocale(page, english, "my", messages);
      const myanmar = createCase(width, theme, "my", section);
      active = myanmar;
      // A broken language link should not prevent reviewing the other locale.
      const myanmarReady =
        switched ||
        (await check(myanmar, "fallback page loads and fonts settle", () =>
          go(page, "my", section),
        ));
      if (myanmarReady) {
        await pageChecks(page, myanmar, messages);
        await switchLocale(page, myanmar, "en", messages);
      }
    }
  } catch (error) {
    if (active)
      await check(active, "scenario completes", () => {
        throw error;
      });
    else report.setupErrors.push({ width, theme, error: errorText(error) });
  } finally {
    await context?.close();
    process.stderr.write(`Reviewed ${width}px / ${theme}\n`);
  }
}

let browser;
try {
  await mkdir(output, { recursive: true });
  if (!["representative", "all", "none"].includes(screenshotMode))
    throw new Error("SCREENSHOTS must be representative, all, or none");
  new URL(site);
  const messages = Object.fromEntries(
    await Promise.all(
      locales.map(async (locale) => [
        locale,
        JSON.parse(
          await readFile(
            path.join(project, "messages", `${locale}.json`),
            "utf8",
          ),
        ),
      ]),
    ),
  );
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    headless: true,
  });
  const jobs = widths.flatMap((width) =>
    themes.map((theme) => ({ width, theme })),
  );
  let next = 0;
  // Exactly two workers; each owns one context with one page at a time.
  await Promise.all(
    Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
      while (next < jobs.length) {
        const { width, theme } = jobs[next++];
        await scenario(browser, width, theme, messages);
      }
    }),
  );
} catch (error) {
  report.setupErrors.push({ error: errorText(error) });
} finally {
  try {
    await browser?.close();
  } catch (error) {
    report.setupErrors.push({ error: errorText(error) });
  }
  report.finishedAt = new Date().toISOString();
  report.durationMs =
    Date.parse(report.finishedAt) - Date.parse(report.startedAt);
  const expectedCases =
    widths.length * themes.length * locales.length * sections.length;
  const failures = report.cases.flatMap((record) =>
    record.checks
      .filter((item) => item.status === "failed")
      .map((item) => ({
        caseId: record.id,
        url: record.url,
        check: item.name,
        error: item.error,
      })),
  );
  for (const record of report.cases) {
    record.status =
      record.checks.some((item) => item.status === "failed") ||
      report.runtimeErrors.some((error) => error.caseId === record.id)
        ? "failed"
        : "passed";
  }
  const summary = {
    status:
      failures.length ||
      report.runtimeErrors.length ||
      report.setupErrors.length ||
      report.cases.length !== expectedCases
        ? "failed"
        : "passed",
    expectedCases,
    reviewedCases: report.cases.length,
    passedCases: report.cases.filter((record) => record.status === "passed")
      .length,
    failedCases: report.cases.filter((record) => record.status === "failed")
      .length,
    checks: report.cases.reduce(
      (count, record) => count + record.checks.length,
      0,
    ),
    failedChecks: failures.length,
    runtimeErrors: report.runtimeErrors.length,
    setupErrors: report.setupErrors.length,
    screenshots: report.cases.flatMap((record) => record.screenshots).length,
    durationMs: report.durationMs,
    reportPath: path.join(output, "summary.json"),
  };
  report.summary = summary;
  report.failures = failures;
  try {
    await mkdir(output, { recursive: true });
    await writeFile(summary.reportPath, `${JSON.stringify(report, null, 2)}\n`);
  } catch (error) {
    summary.status = "failed";
    report.setupErrors.push({ error: errorText(error) });
    summary.setupErrors = report.setupErrors.length;
  }
  console.log(
    JSON.stringify(
      {
        ...summary,
        failures,
        browserErrors: report.runtimeErrors,
        errors: report.setupErrors,
      },
      null,
      2,
    ),
  );
  process.exitCode = summary.status === "passed" ? 0 : 1;
}
