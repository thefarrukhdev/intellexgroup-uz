import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { routing } from "../src/i18n/routing";
import { compareCatalogues } from "./message-parity";

/** `en.json` types the messages (src/i18n/next-intl.d.ts), so it is the reference. */
const REFERENCE = "en";
const LOCALES = routing.locales.filter((locale) => locale !== REFERENCE);
const dir = fileURLToPath(new URL("../src/messages", import.meta.url));
const load = (locale: string) => JSON.parse(readFileSync(join(dir, `${locale}.json`), "utf8"));

const reports = compareCatalogues(
  load(REFERENCE),
  Object.fromEntries(LOCALES.map((locale) => [locale, load(locale)])),
);

let failed = false;
for (const { locale, missing, extra } of reports) {
  if (missing.length === 0 && extra.length === 0) {
    console.log(`✓ ${locale} matches ${REFERENCE}`);
    continue;
  }
  failed = true;
  for (const path of missing) console.error(`✗ ${locale}: missing ${path}`);
  for (const path of extra) console.error(`✗ ${locale}: extra ${path}`);
}
process.exit(failed ? 1 : 0);
