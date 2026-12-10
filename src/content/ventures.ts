export const VENTURE_IDS = ["safaar", "baito"] as const;

export type VentureId = (typeof VENTURE_IDS)[number];

export type ScreenKey = "home" | "catalog" | "map";

interface VentureScreen {
  key: ScreenKey;
  src: string;
}

export interface Venture {
  id: VentureId;
  name: string;
  url: string;
  domain: string;
  /** Technology names: not translated. */
  stack: string;
  /** First screen is the hero/cover image. */
  screens: readonly [VentureScreen, VentureScreen];
}

export const VENTURES: readonly Venture[] = [
  {
    id: "safaar",
    name: "Safaar",
    url: "https://www.safaar.uz/",
    domain: "safaar.uz",
    stack: "Next.js · NestJS · PostgreSQL · Uzum / Payme / Click",
    screens: [
      { key: "home", src: "/images/safaar-main.jpg" },
      { key: "catalog", src: "/images/safaar-hotels.jpg" },
    ],
  },
  {
    id: "baito",
    name: "Baito",
    url: "https://baito.uz/",
    domain: "baito.uz",
    stack: "React · FastAPI · PostgreSQL · Leaflet",
    screens: [
      { key: "home", src: "/images/baito-main.jpeg" },
      { key: "map", src: "/images/baito-map.jpeg" },
    ],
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
