import type { AppLocale } from "@/i18n/routing";

export const VENTURE_IDS = ["safaar", "baito"] as const;

export type VentureId = (typeof VENTURE_IDS)[number];

export type ScreenKey = "home" | "catalog" | "map";

/** One image per site language, so the screenshot matches the page it sits on. */
export type LocalizedSrc = Readonly<Record<AppLocale, string>>;

/** `/images/name` → `/images/name.uz.jpg`, `.ru.jpg`, `.en.jpg`. */
const perLocale = (base: string): LocalizedSrc => ({
  uz: `${base}.uz.jpg`,
  ru: `${base}.ru.jpg`,
  en: `${base}.en.jpg`,
});

interface VentureScreen {
  key: ScreenKey;
  src: LocalizedSrc;
}

/** A full-length page capture, panned by scroll in the case study. */
interface TallScreenshot {
  src: LocalizedSrc;
  /** Intrinsic pixel size, used for the aspect ratio and the pan distance. */
  width: number;
  height: number;
}

export interface Venture {
  id: VentureId;
  name: string;
  url: string;
  domain: string;
  /** schema.org application category, for structured data. */
  category: "TravelApplication" | "BusinessApplication";
  /** Technology names: not translated. */
  stack: string;
  /** First screen is the hero/cover image. */
  screens: readonly [VentureScreen, VentureScreen];
  tall: TallScreenshot;
}

export const VENTURES: readonly Venture[] = [
  {
    id: "safaar",
    name: "Safaar",
    url: "https://www.safaar.uz/",
    domain: "safaar.uz",
    category: "TravelApplication",
    stack: "Next.js · NestJS · PostgreSQL · Uzum / Payme / Click",
    screens: [
      { key: "home", src: perLocale("/images/safaar-main") },
      { key: "catalog", src: perLocale("/images/safaar-hotels") },
    ],
    tall: { src: perLocale("/images/safaar-scroll"), width: 1430, height: 1190 },
  },
  {
    id: "baito",
    name: "Baito",
    url: "https://baito.uz/",
    domain: "baito.uz",
    category: "BusinessApplication",
    stack: "React · FastAPI · PostgreSQL · Leaflet",
    screens: [
      { key: "home", src: perLocale("/images/baito-main") },
      { key: "map", src: perLocale("/images/baito-map") },
    ],
    tall: { src: perLocale("/images/baito-scroll"), width: 1440, height: 2330 },
  },
];

export function isVentureId(value: string): value is VentureId {
  return (VENTURE_IDS as readonly string[]).includes(value);
}

/** The venture and the one after it (wrapping), for "next project" links. */
export function getVentureWithNext(id: VentureId): {
  venture: Venture;
  next: Venture;
  index: number;
} {
  const index = VENTURES.findIndex((item) => item.id === id);
  const venture = VENTURES[index];
  const next = VENTURES[(index + 1) % VENTURES.length];
  if (!venture || !next) {
    throw new Error(`Unknown venture: ${id}`);
  }
  return { venture, next, index };
}
