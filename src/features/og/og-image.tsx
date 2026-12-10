import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { octagramPath, GIRIH_INNER_CLASSIC, GIRIH_OUTER } from "@/features/girih/geometry";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

const INK = "#0a0b0e";
const PAPER = "#f4f1ea";
const LAPIS = "#4c6dff";

const FONT_DIR = join(process.cwd(), "src/features/og/fonts");
const FONTS = Promise.all([
  readFile(join(FONT_DIR, "onest-400.ttf")),
  readFile(join(FONT_DIR, "onest-600.ttf")),
]);

const CELL = 96;
/** Where the "lamp" sits, echoing the hero: right of centre. */
const LAMP = { x: 880, y: 300 } as const;
const LAMP_RADIUS = 300;

interface Star {
  key: string;
  d: string;
  /** 0..1 closeness to the lamp. */
  light: number;
}

function lattice(): Star[] {
  const stars: Star[] = [];
  const outer = GIRIH_OUTER * CELL;
  const inner = GIRIH_INNER_CLASSIC * CELL;
  for (let row = 0; row * CELL < OG_SIZE.height + CELL; row += 1) {
    for (let col = 0; col * CELL < OG_SIZE.width + CELL; col += 1) {
      const cx = col * CELL + CELL / 2;
      const cy = row * CELL + CELL / 2 - 18;
      const distance = Math.hypot(cx - LAMP.x, cy - LAMP.y);
      const light = Math.exp(-(distance * distance) / (2 * LAMP_RADIUS * LAMP_RADIUS));
      stars.push({ key: `${row}-${col}`, d: octagramPath(cx, cy, outer, inner), light });
    }
  }
  return stars;
}

export interface OgImageInput {
  /** Small uppercase line above the title. */
  kicker: string;
  /** Title lines; the last line is set in the accent colour. */
  title: readonly string[];
  /** Optional supporting sentence. */
  subtitle?: string;
  /** Shown bottom-left, e.g. "intellexgroup.uz". */
  domain: string;
}

/** Renders the shared 1200×630 Open Graph card: ink ground, girih lattice, lit near a lamp. */
export async function renderOgImage({ kicker, title, subtitle, domain }: OgImageInput) {
  const [regular, semiBold] = await FONTS;
  const stars = lattice();
  const titleSize = title.some((line) => line.length > 22) ? 72 : 88;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: INK,
        color: PAPER,
        fontFamily: "Onest",
      }}
    >
      <svg
        width={OG_SIZE.width}
        height={OG_SIZE.height}
        viewBox={`0 0 ${OG_SIZE.width} ${OG_SIZE.height}`}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        {stars.map((star) => (
          <path
            key={star.key}
            d={star.d}
            fill="none"
            stroke={star.light > 0.25 ? LAPIS : PAPER}
            strokeOpacity={0.07 + star.light * 0.9}
            strokeWidth={1.4}
          />
        ))}
      </svg>

      {/* Readability: fade the lattice toward the copy on the left. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          background: `linear-gradient(90deg, ${INK} 28%, rgba(10,11,14,0.55) 62%, rgba(10,11,14,0) 100%)`,
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 600, letterSpacing: 8 }}>
            <span>INTELLE</span>
            <span style={{ color: LAPIS }}>X</span>
            <span
              style={{
                marginLeft: 14,
                fontSize: 18,
                letterSpacing: 6,
                opacity: 0.6,
                alignSelf: "flex-end",
                paddingBottom: 4,
              }}
            >
              GROUP
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: LAPIS,
              marginBottom: 28,
            }}
          >
            {kicker}
          </div>
          {title.map((line, index) => (
            <div
              key={line}
              style={{
                display: "flex",
                fontSize: titleSize,
                fontWeight: 600,
                lineHeight: 1.04,
                letterSpacing: -2,
                color: index === title.length - 1 && title.length > 1 ? LAPIS : PAPER,
              }}
            >
              {line}
            </div>
          ))}
          {subtitle ? (
            <div
              style={{
                display: "flex",
                marginTop: 28,
                maxWidth: 640,
                fontSize: 28,
                lineHeight: 1.35,
                opacity: 0.68,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", fontSize: 24, letterSpacing: 2, opacity: 0.6 }}>
          {domain}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Onest", data: regular, weight: 400, style: "normal" },
        { name: "Onest", data: semiBold, weight: 600, style: "normal" },
      ],
    },
  );
}
