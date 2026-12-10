/**
 * Girih geometry: the 8-fold star-and-cross lattice found on Samarkand tilework
 * (Shah-i-Zinda, Registan). Each square cell holds one octagram whose axial tips
 * touch the cell's edge midpoints; the negative space between four stars forms
 * the cross. The same parameters drive the WebGL field and the static SVG.
 */

/** Outer radius of the star as a fraction of the cell size (tips touch edges). */
export const GIRIH_OUTER = 0.5;

/** {8/3} sharp star. */
export const GIRIH_INNER_MIN = 0.21;
/** {8/2} classic khatam star: R·cos45°/cos22.5°. */
export const GIRIH_INNER_CLASSIC = 0.3827;
/** Near-octagon. */
export const GIRIH_INNER_MAX = 0.44;

const STEP = Math.PI / 4;
const HALF_STEP = Math.PI / 8;

/** Inner radius used by the live field at a given time and scroll progress. */
export function girihInnerAt(timeSeconds: number, scroll: number): number {
  const breathe = 0.5 + 0.5 * Math.sin(timeSeconds * 0.18);
  const base = GIRIH_INNER_MIN + (GIRIH_INNER_CLASSIC - GIRIH_INNER_MIN) * (0.35 + 0.65 * breathe);
  const clampedScroll = Math.min(1, Math.max(0, scroll));
  return base + (GIRIH_INNER_MAX - base) * clampedScroll;
}

function round(value: number): string {
  return (Math.round(value * 1000) / 1000).toString();
}

/** Closed SVG path of one octagram centred at (cx, cy). */
export function octagramPath(cx: number, cy: number, outer: number, inner: number): string {
  const points: string[] = [];
  for (let k = 0; k < 8; k += 1) {
    const a = k * STEP;
    const b = a + HALF_STEP;
    points.push(`${round(cx + outer * Math.cos(a))} ${round(cy + outer * Math.sin(a))}`);
    points.push(`${round(cx + inner * Math.cos(b))} ${round(cy + inner * Math.sin(b))}`);
  }
  return `M${points.join("L")}Z`;
}

export interface GirihTile {
  /** Tile edge length in SVG user units. */
  size: number;
  /** Main star, centred in the tile. */
  star: string;
  /** Secondary interlace, centred on the tile corners (clipped by the pattern). */
  interlace: string;
}

/** One repeating tile for an SVG <pattern>. */
export function girihTile(size: number, inner = GIRIH_INNER_CLASSIC): GirihTile {
  const outer = GIRIH_OUTER * size;
  const innerAbs = inner * size;
  const c = size / 2;
  const corners: ReadonlyArray<readonly [number, number]> = [
    [0, 0],
    [size, 0],
    [0, size],
    [size, size],
  ];
  const interlace = corners
    .map(([x, y]) => octagramPath(x, y, outer * 0.58, innerAbs * 0.58))
    .join("");

  return {
    size,
    star: octagramPath(c, c, outer, innerAbs),
    interlace,
  };
}

/** Name of the star family for an inner/outer radius ratio (r/R). */
export function starName(ratio: number): string {
  if (ratio < 0.56) return "{8/3}";
  if (ratio < 0.84) return "{8/2}";
  return "≈ octagon";
}

/** Short live description of the star shape, e.g. "r/R 0.765 · {8/2}". */
export function girihReadout(inner: number): string {
  const ratio = inner / GIRIH_OUTER;
  return `r/R ${ratio.toFixed(3)} · ${starName(ratio)}`;
}

/** Live-field cell size in CSS pixels for a given field width. */
export function girihCellSize(width: number): number {
  if (width < 640) return 64;
  if (width < 1100) return 84;
  return 104;
}
