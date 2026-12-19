/**
 * Layout regression audit: every route, in every locale, on phones to 4K screens.
 *
 *   bun run build && bun run start          # in one terminal
 *   bun run audit:responsive                # in another
 *
 * Environment:
 *   BASE         site to audit (default http://localhost:3010)
 *   FONT         browser default font size in px, e.g. 24, to check enlarged text
 *   CHROME_PATH  Chrome or Chromium binary, if it is not in a usual place
 */
import { existsSync } from "node:fs";
import puppeteer, { type Page } from "puppeteer-core";
import { TEAM_IDS } from "../src/content/team";
import { VENTURE_IDS } from "../src/content/ventures";
import { routing } from "../src/i18n/routing";

const BASE = (process.env.BASE ?? "http://localhost:3010").replace(/\/$/, "");
const FONT = Number(process.env.FONT ?? 0);
const WORKERS = 4;

const PATHS = [
  "",
  ...VENTURE_IDS.map((id) => `/work/${id}`),
  ...TEAM_IDS.map((id) => `/team/${id}`),
  "/faq",
  "/privacy",
  "/terms",
  "/no-such-page",
];

const VIEWPORTS: readonly (readonly [number, number])[] = [
  // foldables and phones, portrait
  [280, 653],
  [320, 568],
  [344, 882],
  [360, 640],
  [375, 667],
  [390, 844],
  [430, 932],
  [600, 960],
  // phones, landscape
  [568, 320],
  [667, 375],
  [844, 390],
  [932, 430],
  // tablets
  [768, 1024],
  [820, 1180],
  [1024, 1366],
  [1024, 768],
  [1180, 820],
  // laptops, desktops, large screens
  [1280, 620],
  [1280, 720],
  [1366, 650],
  [1440, 900],
  [1920, 935],
  [2560, 1300],
  [3440, 1300],
  [3840, 2000],
];

interface Issue {
  type: string;
  detail: string;
}

interface Result {
  url: string;
  viewport: string;
  issues: Issue[];
}

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error("Chrome not found: set CHROME_PATH to the browser binary.");
  return found;
}

/** Runs in the page, so it must not reference anything outside its own body. */
function probe(scope: "page" | "dialog"): Issue[] {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const root: Element =
    scope === "dialog"
      ? (document.querySelector('[role="dialog"]:not([hidden])') ?? document.body)
      : document.body;
  const issues: Issue[] = [];
  const add = (type: string, detail: string) => issues.push({ type, detail });
  const label = (el: Element) => {
    const text = (el.textContent || el.getAttribute("aria-label") || el.getAttribute("name") || "")
      .trim()
      .replace(/\s+/g, " ");
    return `${el.tagName.toLowerCase()} "${text.slice(0, 32)}"`;
  };
  const hidden = (el: Element) =>
    el.closest('[aria-hidden="true"], [inert], [hidden], [class*="sr-only"]') !== null ||
    getComputedStyle(el).visibility === "hidden";
  const inScroller = (el: Element) => {
    for (let node = el.parentElement; node && node !== root; node = node.parentElement) {
      const overflow = getComputedStyle(node).overflowX;
      if (overflow === "auto" || overflow === "scroll") return true;
    }
    return false;
  };

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const seen = new Set<Element>();
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const el = text.parentElement;
    if (!text.textContent?.trim() || !el || seen.has(el) || hidden(el)) continue;
    if (["SCRIPT", "STYLE", "NOSCRIPT", "OPTION"].includes(el.tagName)) continue;
    seen.add(el);
    const range = document.createRange();
    range.selectNodeContents(text);
    const box = range.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    if (!inScroller(el) && (box.right > width + 1 || box.left < -1)) {
      add("text-off-screen", `${label(el)} [${Math.round(box.left)}..${Math.round(box.right)}]`);
    }
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < 11) add("tiny-text", `${label(el)} ${size}px`);
    // Text cut by a clipping ancestor; ellipsis truncation is reported separately.
    for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowX)) break;
      if (/(hidden|clip)/.test(style.overflowX)) {
        const clip = node.getBoundingClientRect();
        if (clip.width > 4 && (box.right > clip.right + 2 || box.left < clip.left - 2)) {
          add(style.textOverflow === "ellipsis" ? "ellipsis" : "text-clipped", label(el));
        }
        break;
      }
    }
  }

  // WCAG 2.2 AA target size (24px) on touch layouts, ignoring links inside running text.
  if (width < 1024) {
    for (const el of root.querySelectorAll<HTMLElement>(
      "a[href], button, select, input, textarea",
    )) {
      if (hidden(el) || !el.offsetParent) continue;
      const box = el.getBoundingClientRect();
      // iOS Safari zooms the page when a focused field's text is under 16px.
      if (el.matches("input, textarea, select")) {
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (box.width > 0 && size < 16) add("ios-focus-zoom", `${label(el)} ${size}px`);
      }
      if (!box.width || (box.width >= 24 && box.height >= 24)) continue;
      const sentence = el.parentElement?.textContent?.trim().length ?? 0;
      const own = el.textContent?.trim().length ?? 0;
      if (getComputedStyle(el).display === "inline" && sentence > own + 8) continue;
      add("small-target", `${label(el)} ${Math.round(box.width)}x${Math.round(box.height)}`);
    }
  }

  if (scope === "dialog") {
    const close = root.querySelector("button[aria-label]")?.getBoundingClientRect();
    if (!close || close.top < 0 || close.bottom > height || close.right > width) {
      add("dialog-close-unreachable", "close button is outside the screen when the dialog opens");
    }
    return issues;
  }

  if (document.documentElement.scrollWidth > width + 1) {
    add("x-scroll", `scrollWidth ${document.documentElement.scrollWidth} > ${width}`);
  }
  // The first screen must not show a sliver of the next section under a dark opening block.
  const opening = document.querySelector('main [data-tone="dark"]')?.getBoundingClientRect();
  if (opening && opening.top <= 1 && opening.bottom < height - 1) {
    add("peek-under-hero", `opening block ends at ${Math.round(opening.bottom)} of ${height}`);
  }
  // Header items must not collide.
  const bar = document.querySelector("[data-site-header] .rounded-full");
  if (bar) {
    const items = [
      ...bar.querySelectorAll<HTMLElement>(":scope > *, nav button, :scope > div > *"),
    ].filter((el) => el.offsetParent && el.getBoundingClientRect().width);
    const leaves = items.filter((el) => !items.some((other) => other !== el && el.contains(other)));
    leaves.forEach((first, index) => {
      for (const second of leaves.slice(index + 1)) {
        const a = first.getBoundingClientRect();
        const b = second.getBoundingClientRect();
        if (a.right > b.left + 1 && b.right > a.left + 1 && a.bottom > b.top + 1) {
          if (b.bottom > a.top + 1) add("header-overlap", `${label(first)} / ${label(second)}`);
        }
      }
    });
  }
  // On a landscape desktop a whole profile introduction fits the first screen.
  const links = document.querySelector("article > header ul")?.getBoundingClientRect();
  const portrait = document.querySelector("article > header figure")?.getBoundingClientRect();
  if (links && portrait && width >= 1024 && width > height) {
    if (links.bottom > height)
      add("profile-below-fold", `links end at ${links.bottom} of ${height}`);
    if (portrait.bottom > height) add("profile-photo-cut", `photo ends at ${portrait.bottom}`);
  }
  // One visual unit (portrait, team card) must not be taller than the screen.
  for (const el of document.querySelectorAll<HTMLElement>(
    'article > header figure, [aria-roledescription="carousel"] li',
  )) {
    if (el.offsetHeight > height) {
      add("taller-than-screen", `${el.offsetWidth}x${el.offsetHeight} on ${width}x${height}`);
      break;
    }
  }
  return issues;
}

/** Rules about fitting one screen do not apply once the visitor has enlarged the text. */
const FIT_RULES = new Set([
  "profile-below-fold",
  "profile-photo-cut",
  "taller-than-screen",
  // Focusing the first field scrolls a tall dialog, and the close button with it.
  "dialog:dialog-close-unreachable",
]);

async function auditDialog(page: Page): Promise<Issue[]> {
  // The hero's primary button is the first button on the home page.
  await page.evaluate(() => document.querySelector<HTMLButtonElement>("main button")?.click());
  await page.waitForSelector('[role="dialog"]:not([hidden])', { timeout: 5000 });
  await new Promise((resolve) => setTimeout(resolve, 700)); // entrance animation
  const issues = await page.evaluate(probe, "dialog" as const);
  return issues.map((issue) => ({ ...issue, type: `dialog:${issue.type}` }));
}

async function main() {
  await fetch(`${BASE}/${routing.defaultLocale}`).catch(() => {
    throw new Error(`Nothing is answering at ${BASE}: run "bun run build && bun run start".`);
  });

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: ["--no-sandbox"],
  });

  const jobs = routing.locales.flatMap((locale) =>
    PATHS.flatMap((path) =>
      VIEWPORTS.map(([width, height]) => ({ url: `/${locale}${path}`, path, width, height })),
    ),
  );
  const results: Result[] = [];
  let next = 0;

  const worker = async () => {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    if (FONT) {
      // The browser's own font size setting: rem and rem-based media queries both follow it.
      const session = await page.createCDPSession();
      await session.send("Page.enable");
      await session.send("Page.setFontSizes", { fontSizes: { standard: FONT, fixed: FONT } });
    }

    for (let job = jobs[next++]; job; job = jobs[next++]) {
      const { url, path, width, height } = job;
      const result: Result = { url, viewport: `${width}x${height}`, issues: [] };
      try {
        const touch = width < 1024;
        await page.setViewport({ width, height, isMobile: touch, hasTouch: touch });
        await page.goto(BASE + url, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready.then(() => true));
        await new Promise((resolve) => setTimeout(resolve, 150));
        result.issues = await page.evaluate(probe, "page" as const);
        const actual = await page.evaluate(() => window.innerWidth);
        if (actual !== width) {
          result.issues.push({ type: "x-scroll", detail: `layout viewport grew to ${actual}` });
        }
        if (path === "") result.issues.push(...(await auditDialog(page)));
        if (FONT) result.issues = result.issues.filter((issue) => !FIT_RULES.has(issue.type));
        result.issues.push(...errors.splice(0).map((detail) => ({ type: "js-error", detail })));
      } catch (error) {
        result.issues.push({ type: "audit-failed", detail: String(error).slice(0, 120) });
      }
      results.push(result);
    }
    await context.close();
  };

  try {
    await Promise.all(Array.from({ length: WORKERS }, worker));
  } finally {
    await browser.close();
  }
  report(results);
}

function report(results: readonly Result[]) {
  const clean = results.filter((result) => result.issues.length === 0).length;
  console.log(`checked ${results.length} page/viewport combinations; clean: ${clean}`);

  const byType = new Map<string, { count: number; samples: Map<string, string> }>();
  for (const { url, viewport, issues } of results) {
    for (const { type, detail } of issues) {
      const entry = byType.get(type) ?? { count: 0, samples: new Map<string, string>() };
      entry.count++;
      const key = detail.replace(/\d+/g, "#");
      if (!entry.samples.has(key)) entry.samples.set(key, `${url} @${viewport}: ${detail}`);
      byType.set(type, entry);
    }
  }
  for (const [type, { count, samples }] of [...byType].sort((a, b) => b[1].count - a[1].count)) {
    console.log(`\n## ${type}: ${count}`);
    for (const sample of [...samples.values()].slice(0, 8)) console.log(`   - ${sample}`);
  }
  process.exitCode = clean === results.length ? 0 : 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
