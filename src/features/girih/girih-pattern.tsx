import { girihTile, GIRIH_INNER_CLASSIC } from "@/features/girih/geometry";
import { cn } from "@/lib/cn";

interface GirihPatternProps {
  /** Tile edge in CSS pixels. */
  cell?: number;
  inner?: number;
  className?: string;
  /** Stroke colour; defaults to currentColor so the parent text colour drives it. */
  stroke?: string;
  strokeOpacity?: number;
  interlaceOpacity?: number;
  showGrid?: boolean;
}

/**
 * Static girih lattice as an SVG pattern. Used as the no-WebGL fallback for
 * the hero and as a quiet texture on dark surfaces.
 */
export function GirihPattern({
  cell = 96,
  inner = GIRIH_INNER_CLASSIC,
  className,
  stroke = "currentColor",
  strokeOpacity = 0.16,
  interlaceOpacity = 0.07,
  showGrid = true,
}: GirihPatternProps) {
  // Deterministic id: identical parameters produce identical patterns, so a
  // collision between two instances is harmless (and this stays hook-free).
  const id = `${cell}-${Math.round(inner * 1000)}-${showGrid ? 1 : 0}-${Math.round(strokeOpacity * 100)}-${Math.round(interlaceOpacity * 100)}`;
  const tile = girihTile(cell, inner);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    >
      <defs>
        <pattern
          id={`girih-${id}`}
          width={tile.size}
          height={tile.size}
          patternUnits="userSpaceOnUse"
          x="50%"
          y="50%"
        >
          {showGrid ? (
            <path
              d={`M0 0H${tile.size}V${tile.size}`}
              fill="none"
              stroke={stroke}
              strokeOpacity={0.04}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ) : null}
          <path
            d={tile.interlace}
            fill="none"
            stroke={stroke}
            strokeOpacity={interlaceOpacity}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={tile.star}
            fill="none"
            stroke={stroke}
            strokeOpacity={strokeOpacity}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#girih-${id})`} />
    </svg>
  );
}
