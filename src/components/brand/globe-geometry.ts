/**
 * Geometry of the INTELLEX brand mark: a sphere of halftone dots lit from the
 * front-left. Pure maths with no DOM, shared by the animated canvas and by the
 * script that writes the static SVG, so both always show the same globe.
 */

interface SphereCell {
  x: number;
  y: number;
  z: number;
}

/** One halftone dot in a `size`×`size` square, ready to draw as a rotated ellipse. */
export interface GlobeDot {
  cx: number;
  cy: number;
  /** Half-width of the ellipse along the rim-facing axis (foreshortened). */
  rx: number;
  ry: number;
  /** Rotation of the ellipse in radians (points along the rim). */
  angle: number;
  /** 0–255 colour channels. */
  r: number;
  g: number;
  b: number;
  alpha: number;
}

export const GLOBE = {
  latRings: 8,
  maxLon: 16,
  /** Sphere radius as a fraction of the square's side. */
  radiusFactor: 0.46,
  /** Fixed forward tilt of the axis, radians. */
  tiltX: 0.12,
  /** Rotation shown before the first animated frame (and in the static SVG). */
  restRotationY: -0.82,
  /** Spin speed in radians per second. */
  spinPerSecond: 0.33,
} as const;

/** Key light, unit-ish vector pointing at the sphere from the left front. */
const LIGHT = { x: -0.64, y: -0.14, z: 0.755 } as const;
/** Perspective strength. */
const CAMERA = 2.7;

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

function buildSphere(latRings: number, maxLon: number): readonly SphereCell[] {
  const cells: SphereCell[] = [];
  for (let ring = 1; ring < latRings; ring += 1) {
    const phi = (ring / latRings) * Math.PI;
    const sinPhi = Math.sin(phi);
    const lonCount = Math.max(8, Math.round(sinPhi * maxLon));
    for (let step = 0; step < lonCount; step += 1) {
      const theta = (step / lonCount) * Math.PI * 2;
      cells.push({ x: sinPhi * Math.cos(theta), y: -Math.cos(phi), z: sinPhi * Math.sin(theta) });
    }
  }
  return cells;
}

const CELLS = buildSphere(GLOBE.latRings, GLOBE.maxLon);

/**
 * Visible dots for a given spin, back to front. Dots on the far side or in the
 * shadow are omitted.
 */
export function globeDots(size: number, rotationY: number): GlobeDot[] {
  const cosY = Math.cos(rotationY);
  const sinY = Math.sin(rotationY);
  const cosX = Math.cos(GLOBE.tiltX);
  const sinX = Math.sin(GLOBE.tiltX);
  const center = size / 2;
  const radius = size * GLOBE.radiusFactor;

  const projected = CELLS.map((cell) => {
    const x1 = cell.x * cosY - cell.z * sinY;
    const z1 = cell.x * sinY + cell.z * cosY;
    const y2 = cell.y * cosX - z1 * sinX;
    const z2 = cell.y * sinX + z1 * cosX;
    const perspective = CAMERA / (CAMERA - z2 * 0.52);
    return {
      x: x1,
      y: y2,
      z: z2,
      perspective,
      light: Math.max(0, x1 * LIGHT.x + y2 * LIGHT.y + z2 * LIGHT.z),
    };
  }).sort((a, b) => a.z - b.z);

  const dots: GlobeDot[] = [];
  for (const p of projected) {
    if (p.z <= -0.02) continue;
    const halftone = smoothstep(0.04, 0.96, p.light);
    if (halftone < 0.03) continue;

    const base = (radius / GLOBE.maxLon) * (0.3 + halftone * 1.82) * p.perspective;
    const foreshorten = Math.max(0.28, Math.sqrt(Math.max(0.06, p.z)));
    dots.push({
      cx: center + p.x * radius * p.perspective,
      cy: center + p.y * radius * p.perspective,
      rx: base * foreshorten,
      ry: base,
      angle: Math.atan2(p.y, p.x),
      r: Math.round(46 - halftone * 46),
      g: Math.round(145 - halftone * 80),
      b: Math.round(255 - halftone * 42),
      alpha: 0.28 + halftone * 0.72,
    });
  }
  return dots;
}
