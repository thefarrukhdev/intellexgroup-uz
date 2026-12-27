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
/** Where the "lamp" sits when there is no picture, echoing the hero: right of centre. */
const DEFAULT_LAMP = { x: 880, y: 300 } as const;
const LAMP_RADIUS = 300;

const PAD_X = 72;
const PAD_Y = 64;
/** Border + padding of the picture frame, matching the cards on the site (`p-2`, 1px line). */
const FRAME_INSET = 9;
/** Free space between the copy and the picture. */
const VISUAL_GAP = 56;
const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };

/** Same recipe as the team cards on the site. */
const GREY_FILTER = "grayscale(1) contrast(1.06) brightness(0.94)";

const dataUris = new Map<string, Promise<string>>();

/** Reads a file from `public/` as a data URI, once per build process. */
function publicDataUri(src: string): Promise<string> {
  let cached = dataUris.get(src);
  if (!cached) {
    const extension = src.split(".").pop()?.toLowerCase() ?? "";
    const mime = MIME[extension];
    if (!mime) throw new Error(`OG picture must be a JPEG or PNG: ${src}`);
    cached = readFile(join(process.cwd(), "public", src)).then(
      (bytes) => `data:${mime};base64,${bytes.toString("base64")}`,
    );
    dataUris.set(src, cached);
  }
  return cached;
}

interface Star {
  key: string;
  d: string;
  /** 0..1 closeness to the lamp. */
  light: number;
}

function lattice(lamp: { x: number; y: number }): Star[] {
  const stars: Star[] = [];
  const outer = GIRIH_OUTER * CELL;
  const inner = GIRIH_INNER_CLASSIC * CELL;
  for (let row = 0; row * CELL < OG_SIZE.height + CELL; row += 1) {
    for (let col = 0; col * CELL < OG_SIZE.width + CELL; col += 1) {
      const cx = col * CELL + CELL / 2;
      const cy = row * CELL + CELL / 2 - 18;
      const distance = Math.hypot(cx - lamp.x, cy - lamp.y);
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
  /** A picture on the right, from `public/` (JPEG or PNG). The lamp moves behind it. */
  visual?: OgVisual;
}

export interface OgVisual {
  /** Path under `public/`, e.g. "/images/team/farrukh-jumayev.jpg". */
  src: string;
  /** Inner picture size in px; the frame adds `FRAME_INSET` on every side. */
  width: number;
  height: number;
  /** Team portraits are greyscale like the site; product screens keep their colour. */
  grayscale?: boolean;
}

/**
 * Title size that keeps the longest line inside `maxWidth`. Onest 600 with -2px tracking averages
 * roughly 0.6em per character with a safety margin, which holds for Latin names and Cyrillic headlines alike.
 */
function fitTitleSize(lines: readonly string[], maxWidth: number, max: number): number {
  const longest = Math.max(...lines.map((line) => line.length), 1);
  return Math.max(52, Math.min(max, Math.floor(maxWidth / (longest * 0.6))));
}

/** Framed picture, pinned to the right edge and centred vertically. */
function Visual({ src, visual }: { src: string; visual: OgVisual }) {
  const outerWidth = visual.width + FRAME_INSET * 2;
  const outerHeight = visual.height + FRAME_INSET * 2;
  return (
    <div
      style={{
        position: "absolute",
        top: (OG_SIZE.height - outerHeight) / 2,
        right: PAD_X,
        display: "flex",
        width: outerWidth,
        height: outerHeight,
        padding: FRAME_INSET - 1,
        background: "#121419",
        border: "1px solid rgba(244,241,234,0.18)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- rendered by satori, not the browser */}
      <img
        src={src}
        alt=""
        width={visual.width}
        height={visual.height}
        style={{
          width: visual.width,
          height: visual.height,
          objectFit: "cover",
          objectPosition: "50% 0%",
          // Satori calls `.trim()` on a `filter` key even when it is undefined, so only add it when set.
          ...(visual.grayscale ? { filter: GREY_FILTER } : {}),
        }}
      />
    </div>
  );
}

/** Renders the shared 1200×630 Open Graph card: ink ground, girih lattice, lit near a lamp. */
export async function renderOgImage({ kicker, title, subtitle, domain, visual }: OgImageInput) {
  const [[regular, semiBold], visualSrc] = await Promise.all([
    FONTS,
    visual ? publicDataUri(visual.src) : Promise.resolve(null),
  ]);

  const frameWidth = visual ? visual.width + FRAME_INSET * 2 : 0;
  const lamp = visual
    ? { x: OG_SIZE.width - PAD_X - frameWidth / 2, y: OG_SIZE.height / 2 }
    : DEFAULT_LAMP;
  const stars = lattice(lamp);
  // With a picture the copy gets the left column only.
  const copyWidth = visual
    ? OG_SIZE.width - PAD_X * 2 - frameWidth - VISUAL_GAP
    : OG_SIZE.width - PAD_X * 2;
  const titleSize = fitTitleSize(title, copyWidth, 88);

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
          padding: `${PAD_Y}px ${PAD_X}px`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 600, letterSpacing: 8 }}>
            <span>INTELLE</span>
            <span style={{ color: LAPIS }}>X</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", width: copyWidth }}>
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
                maxWidth: Math.min(copyWidth, 640),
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

      {visual && visualSrc ? <Visual src={visualSrc} visual={visual} /> : null}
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
