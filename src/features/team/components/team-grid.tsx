"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

/**
 * Team grid adapted from React Bits ChromaGrid (MIT + Commons Clause, © David Haz).
 * Kept: the spotlight that follows the pointer across the whole grid and reveals the
 * colour photos under it, the soft falloff and the accent glow. Dropped: the other reveal
 * mode, themes, external links, the frame and the default demo data. Every portrait is
 * drawn twice (grey base, colour on top, masked by the spotlight) and the pointer is
 * written to CSS variables, so a move never re-renders React.
 */

export interface TeamGridMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  href: string;
}

interface TeamGridProps {
  members: readonly TeamGridMember[];
  className?: string;
}

const RADIUS_PX = 300;
const SOFTNESS = 0.6;
const DAMPING = 0.45;
const FADE_OUT_S = 0.6;
const ACCENT = "#2347d8";

const MASK =
  "radial-gradient(circle var(--chroma-r) at calc(var(--chroma-x, -9999px) - var(--chroma-ox, 0px)) calc(var(--chroma-y, -9999px) - var(--chroma-oy, 0px)), var(--chroma-stops))";
const WASH = "radial-gradient(130% 70% at 50% 100%, var(--chroma-accent), transparent 72%)";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Smootherstep falloff as gradient stops: opaque in the core, transparent at the edge. */
function falloffStops(softness: number): string {
  const core = clamp(1 - softness, 0, 0.95);
  const stops: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const u = clamp((t - core) / Math.max(0.0001, 1 - core), 0, 1);
    const alpha = 1 - u * u * u * (u * (u * 6 - 15) + 10);
    stops.push(`rgba(0, 0, 0, ${alpha.toFixed(3)}) ${(t * 100).toFixed(1)}%`);
  }
  return stops.join(", ");
}

/**
 * Columns on wide screens. Up to four people share one row; beyond that pick 3 or 4 so the
 * last row is as full as possible (5 -> 3 + 2, 6 -> 3 + 3, 7 -> 4 + 3, 8 -> 4 + 4). Rows are
 * centred, so a short last row still sits under the others instead of hugging the left edge.
 */
function columnsFor(count: number): number {
  if (count <= 4) return Math.max(1, count);
  const lastRow = (cols: number) => count % cols || cols;
  return lastRow(4) > lastRow(3) ? 4 : 3;
}

const ROOT_STYLE = {
  "--chroma-r": `${RADIUS_PX}px`,
  "--chroma-stops": falloffStops(SOFTNESS),
  "--chroma-accent": ACCENT,
} as CSSProperties;

export function TeamGrid({ members, className }: TeamGridProps) {
  const rootStyle = { ...ROOT_STYLE, "--tg-cols": columnsFor(members.length) } as CSSProperties;
  const rootRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { x: 0, y: 0, tx: 0, ty: 0, power: 0, target: 0, primed: false };
    let raf = 0;
    let last = 0;

    // Each portrait needs its own offset inside the grid to read the shared pointer.
    const place = () => {
      const box = root.getBoundingClientRect();
      root.querySelectorAll<HTMLElement>("[data-chroma-area]").forEach((node) => {
        const rect = node.getBoundingClientRect();
        node.style.setProperty("--chroma-ox", `${rect.left - box.left}px`);
        node.style.setProperty("--chroma-oy", `${rect.top - box.top}px`);
      });
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const follow = reduce ? 1 : 1 - Math.exp(-dt / (DAMPING * 0.32));
      state.x += (state.tx - state.x) * follow;
      state.y += (state.ty - state.y) * follow;
      const span = state.target > state.power ? 0.1 : FADE_OUT_S * 0.35;
      state.power += (state.target - state.power) * (reduce ? 1 : 1 - Math.exp(-dt / span));
      root.style.setProperty("--chroma-x", `${state.x.toFixed(2)}px`);
      root.style.setProperty("--chroma-y", `${state.y.toFixed(2)}px`);
      root.style.setProperty("--chroma-power", state.power.toFixed(4));
      const settled =
        Math.abs(state.tx - state.x) < 0.1 &&
        Math.abs(state.ty - state.y) < 0.1 &&
        Math.abs(state.target - state.power) < 0.002;
      if (settled) {
        state.power = state.target;
        root.style.setProperty("--chroma-power", state.power.toFixed(4));
        last = 0;
      } else {
        raf = requestAnimationFrame(frame);
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      state.tx = event.clientX - box.left;
      state.ty = event.clientY - box.top;
      if (!state.primed || state.power < 0.02) {
        state.x = state.tx;
        state.y = state.ty;
        state.primed = true;
      }
      state.target = 1;
      wake();
    };

    const onLeave = () => {
      state.target = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(root);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointercancel", onLeave);
    place();

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointercancel", onLeave);
    };
  }, []);

  // Phone carousel: track the card that is most visible, for the "02 / 05" counter.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const box = root.getBoundingClientRect();
      let best = 0;
      let bestVisible = -1;
      Array.from(root.children).forEach((child, index) => {
        const rect = child.getBoundingClientRect();
        const visible = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
        // On ties the later card wins, so the last one can be reached at the scroll end.
        if (visible >= bestVisible) {
          bestVisible = visible;
          best = index;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <ul
        ref={rootRef}
        style={rootStyle}
        // Phones: one swipeable row with the next card peeking in (CSS scroll-snap, no library).
        // From `sm` up it is the wrapping grid with a centred last row.
        className={`relative flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain max-sm:-mx-5 max-sm:-mb-4 max-sm:scroll-px-5 max-sm:px-5 max-sm:pt-1 max-sm:pb-5 sm:snap-none sm:flex-wrap sm:justify-center sm:overflow-visible [&::-webkit-scrollbar]:hidden ${className ?? ""}`.trim()}
      >
        {members.map((member, index) => (
          <li
            key={member.id}
            className="w-[80%] shrink-0 snap-start sm:w-[calc((100%_-_0.75rem)_/_2)] sm:shrink lg:w-[calc((100%_-_(var(--tg-cols)_-_1)_*_0.75rem)_/_var(--tg-cols))]"
          >
            <Link
              href={member.href}
              className="group relative isolate flex h-full flex-col gap-3 overflow-hidden rounded-[22px] bg-paper p-2 text-ink shadow-[0_6px_18px_-10px_rgba(10,11,14,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background: WASH,
                  opacity: "calc(0.25 * var(--chroma-power, 0))",
                  WebkitMaskImage: MASK,
                  maskImage: MASK,
                }}
              />
              <div
                data-chroma-area=""
                className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-ink/[0.06]"
              >
                <Image
                  src={member.photo}
                  alt={`${member.name} — ${member.role}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, 46vw"
                  className="object-cover"
                  style={{ filter: "grayscale(1)" }}
                />
                {/* Colour layer: shown only through the pointer spotlight and while the card has
                  keyboard focus. Touch screens stay greyscale. */}
                <Image
                  src={member.photo}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(min-width: 1024px) 30vw, 46vw"
                  className="object-cover group-focus-visible:[mask-image:none]! group-focus-visible:opacity-100!"
                  style={{
                    opacity: "var(--chroma-power, 0)",
                    WebkitMaskImage: MASK,
                    maskImage: MASK,
                  }}
                />
              </div>
              <div className="flex items-baseline justify-between gap-4 px-1.5 pb-1">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-base font-semibold tracking-[-0.01em]">
                    {member.name}
                  </p>
                  <p className="line-clamp-2 text-sm text-stone-dark">{member.role}</p>
                </div>
                <span aria-hidden="true" className="shrink-0 label text-stone tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit]"
                style={{
                  boxShadow:
                    "inset 0 0 0 1px var(--chroma-accent), inset 0 0 16px -8px var(--chroma-accent)",
                  opacity: "var(--chroma-power, 0)",
                  WebkitMaskImage: MASK,
                  maskImage: MASK,
                }}
              />
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mt-8 flex items-center gap-4 sm:hidden">
        <span className="label text-stone tabular-nums">
          {String(active + 1).padStart(2, "0")} / {String(members.length).padStart(2, "0")}
        </span>
        <span className="relative h-px flex-1 bg-paper/15">
          <span
            className="absolute inset-y-0 left-0 bg-paper transition-[width] duration-300"
            style={{ width: `${((active + 1) / members.length) * 100}%` }}
          />
        </span>
      </div>
    </>
  );
}
