/**
 * Search and AI-readability audit. Follows the sitemap of a running site.
 *
 *   bun run audit:seo                                  # local production server on :3010
 *   BASE=https://www.intellexgroup.uz bun run audit:seo
 */
const BASE = (process.env.BASE ?? "http://localhost:3010").replace(/\/$/, "");

const problems: string[] = [];

async function get(path: string): Promise<{ status: number; type: string; body: string }> {
  const response = await fetch(BASE + path, { headers: { "User-Agent": "seo-audit/1.0" } });
  return {
    status: response.status,
    type: response.headers.get("content-type") ?? "",
    body: await response.text(),
  };
}

const decode = (text: string) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"');

const all = (html: string, pattern: RegExp) =>
  [...html.matchAll(pattern)].map((match) => decode(match[1] ?? ""));

/** Path of an absolute URL, so canonical-origin links can be checked against `BASE`. */
const pathOf = (url: string) => new URL(url).pathname;

async function main() {
  const sitemap = await get("/sitemap.xml");
  const urls = all(sitemap.body, /<loc>([^<]+)<\/loc>/g);
  if (urls.length === 0) throw new Error(`No URLs in ${BASE}/sitemap.xml`);

  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  const assets = new Set<string>(all(sitemap.body, /<image:loc>([^<]+)<\/image:loc>/g).map(pathOf));

  for (const url of urls) {
    const path = pathOf(url);
    const fail = (message: string) => problems.push(`${path}: ${message}`);
    const page = await get(path);
    if (page.status !== 200) {
      fail(`status ${page.status}`);
      continue;
    }
    const html = page.body;

    const [title = ""] = all(html, /<title>([^<]*)<\/title>/g);
    if (!title || title.length > 90) fail(`title is missing or too long (${title.length})`);
    // Within one language only: a name and a job title may read the same in all three.
    const locale = path.split("/")[1];
    const titleKey = `${locale} ${title}`;
    if (titles.has(titleKey)) fail(`same title as ${titles.get(titleKey)}`);
    titles.set(titleKey, path);

    const [description = ""] = all(html, /<meta name="description" content="([^"]*)"/g);
    if (description.length < 50 || description.length > 300) {
      fail(`description is ${description.length} characters`);
    }
    if (descriptions.has(description)) fail(`same description as ${descriptions.get(description)}`);
    descriptions.set(description, path);

    const [canonical] = all(html, /<link rel="canonical" href="([^"]*)"/g);
    if (canonical !== url) fail(`canonical is ${canonical ?? "missing"}`);

    const alternates = all(html, /<link rel="alternate" hrefLang="[^"]*" href="([^"]*)"/g);
    if (alternates.length !== 4) fail(`${alternates.length} hreflang links, expected 4`);
    for (const alternate of alternates) {
      if (!urls.includes(alternate)) fail(`hreflang points outside the sitemap: ${alternate}`);
    }

    const headings = all(html, /<h1[\s>]/g).length;
    if (headings !== 1) fail(`${headings} h1 elements`);
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) fail("is marked noindex");

    const [image] = all(html, /<meta property="og:image" content="([^"]*)"/g);
    if (image) assets.add(pathOf(image) + new URL(image).search);
    else fail("no og:image");

    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    if (blocks.length === 0) fail("no structured data");
    for (const [, json = ""] of blocks) {
      try {
        JSON.parse(json);
      } catch {
        fail("structured data is not valid JSON");
      }
    }
    for (const icon of all(html, /<link rel="(?:icon|apple-touch-icon)" href="([^"]*)"/g)) {
      assets.add(icon);
    }
  }

  for (const path of assets) {
    const asset = await get(path);
    if (asset.status !== 200) problems.push(`${path}: status ${asset.status}`);
  }

  for (const path of ["/llms.txt", "/llms-full.txt"]) {
    const file = await get(path);
    if (file.status !== 200 || !file.type.startsWith("text/plain")) {
      problems.push(`${path}: status ${file.status}, ${file.type}`);
    }
  }
  const robots = await get("/robots.txt");
  if (!/^Sitemap: /m.test(robots.body)) problems.push("/robots.txt: no sitemap line");
  const missing = await get("/uz/no-such-page");
  if (missing.status !== 404) problems.push(`unknown address answers ${missing.status}, not 404`);

  console.log(`checked ${urls.length} pages and ${assets.size} linked files at ${BASE}`);
  for (const problem of problems) console.log(`- ${problem}`);
  console.log(problems.length === 0 ? "no problems" : `${problems.length} problem(s)`);
  process.exitCode = problems.length === 0 ? 0 : 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
