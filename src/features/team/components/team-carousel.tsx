"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

/**
 * Team carousel built on the React Bits ChromaGrid effect (MIT + Commons Clause, © David Haz).
 * Kept: the spotlight that follows the pointer across the whole grid and reveals the
 * colour photos under it, the soft falloff and the accent glow. Dropped: the other reveal
 * mode, themes, external links, the frame and the default demo data. Every portrait is
 * drawn twice (grey base, colour on top, masked by the spotlight) and the pointer is
 * written to CSS variables, so a move never re-renders React.
 *
 * Layout is one horizontal CSS scroll-snap row at every size (no library, no autoplay): cards
 * are sized by how many are visible (`--n`, with the next one peeking in), the far edges fade
 * out while there is more to scroll, and previous/next buttons page by whole cards.
 *
 * It also advances by itself, one card at a time, and wraps back to the start. It holds while
 * the pointer is over it, while a keyboard user is focused inside it, while the tab or the
 * section is off screen and for a while after any manual input. With `prefers-reduced-motion`
 * it never moves on its own; otherwise a pause button lets anyone stop it (WCAG 2.2.2).
 *
 * A card is also never wider than the screen's height allows (portrait 4:5 plus its caption),
 * so a landscape phone always shows a whole person.
 *
 * On portrait phones the cards are the faces of a cube: one card per screen, and the row's scroll
 * position drives a 3D turn of each face (swipe, snap and autoplay stay native scrolling).
 * The transform goes on a wrapper inside each `li`, never on the `li` itself, because scroll
 * snap measures the transformed box and would collapse every snap position into one.
 */

export interface TeamCarouselMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  href: string;
}

export interface TeamCarouselLabels {
  /** Accessible name of the carousel region. */
  group: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
}

interface TeamCarouselProps {
  members: readonly TeamCarouselMember[];
  labels: TeamCarouselLabels;
  className?: string;
}

/** Fade at a scrollable edge; the stops collapse to nothing at 0 (phones bleed instead). */
const EDGE_MASK =
  "linear-gradient(to right, transparent 0, #000 calc(var(--fade) * var(--fl, 0)), #000 calc(100% - var(--fade) * var(--fr, 0)), transparent 100%)";

/** Time a card stays before the carousel moves on, and the longer wait after manual input. */
const AUTOPLAY_MS = 4500;
const RESUME_MS = 9000;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(notify: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** Server and first client render assume "reduced", so no autoplay UI flashes in before hydration. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
}

/** Portrait phones only: sideways, several cards fit the row and a one-card cube would not. */
const PHONE = "(max-width: 639.98px) and (orientation: portrait)";
/** Cube depth cue: larger is flatter. */
const CUBE_PERSPECTIVE = 1800;

/** Distance from one card's left edge to the next (card width + gap). */
function cardStep(root: HTMLElement): number {
  const first = root.children[0];
  const second = root.children[1];
  if (!(first instanceof HTMLElement)) return 0;
  return second instanceof HTMLElement ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
}

/** A card counts as "in view" once this share of it is inside the row. */
const IN_VIEW_SHARE = 0.6;

interface ScrollInfo {
  /** False until the first measurement; the controls stay invisible (not absent) until then. */
  ready: boolean;
  canPrev: boolean;
  canNext: boolean;
  first: number;
  last: number;
  thumbLeft: number;
  thumbWidth: number;
}

const INITIAL_SCROLL: ScrollInfo = {
  ready: false,
  canPrev: false,
  canNext: false,
  first: 0,
  last: 0,
  thumbLeft: 0,
  thumbWidth: 1,
};

const pad = (value: number) => String(value).padStart(2, "0");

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

const ROOT_STYLE = {
  "--chroma-r": `${RADIUS_PX}px`,
  "--chroma-stops": falloffStops(SOFTNESS),
  "--chroma-accent": ACCENT,
} as CSSProperties;

function ArrowButton({
  direction,
  label,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-paper/25 text-paper transition-colors duration-300 hover:border-paper hover:bg-paper/5 disabled:cursor-default disabled:opacity-30 disabled:hover:border-paper/25 disabled:hover:bg-transparent"
    >
      <span aria-hidden="true">{direction === "prev" ? "←" : "→"}</span>
    </button>
  );
}

function PlayPauseButton({
  playing,
  label,
  onClick,
}: {
  playing: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-paper/25 text-paper transition-colors duration-300 hover:border-paper hover:bg-paper/5"
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3 fill-current">
        {playing ? (
          <>
            <rect x="2" y="1" width="3" height="10" />
            <rect x="7" y="1" width="3" height="10" />
          </>
        ) : (
          <path d="M3 1l8 5-8 5z" />
        )}
      </svg>
    </button>
  );
}

export function TeamCarousel({ members, labels, className }: TeamCarouselProps) {
  const rootRef = useRef<HTMLUListElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useReducedMotion();
  const autoplay = playing && !reducedMotion;
  const [scroll, setScroll] = useState<ScrollInfo>(INITIAL_SCROLL);
  const rootStyle = {
    ...ROOT_STYLE,
    "--fl": scroll.canPrev ? 1 : 0,
    "--fr": scroll.canNext ? 1 : 0,
    WebkitMaskImage: EDGE_MASK,
    maskImage: EDGE_MASK,
  } as CSSProperties;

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

    // The row scrolls, so every portrait's offset inside it changes: refresh them once per frame.
    let placeRaf = 0;
    const onScroll = () => {
      if (placeRaf) return;
      placeRaf = requestAnimationFrame(() => {
        placeRaf = 0;
        place();
      });
    };

    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(root);
    root.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointercancel", onLeave);
    place();

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(placeRaf);
      resizeObserver.disconnect();
      root.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointercancel", onLeave);
    };
  }, []);

  // Scroll state for the edge fades, the "01–04 / 07" counter, the progress thumb and the
  // buttons. Coalesced to one read per frame; state only changes when a value does.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const max = root.scrollWidth - root.clientWidth;
      let first = -1;
      let last = -1;
      let best = 0;
      let bestVisible = -1;
      Array.from(root.children).forEach((child, index) => {
        if (!(child instanceof HTMLElement)) return;
        // Layout offsets, not getBoundingClientRect: the cube transform would distort the latter.
        const left = child.offsetLeft - root.scrollLeft;
        const visible = Math.min(left + child.offsetWidth, root.clientWidth) - Math.max(left, 0);
        if (visible >= child.offsetWidth * IN_VIEW_SHARE) {
          if (first < 0) first = index;
          last = index;
        }
        // Mid-swipe nothing may qualify: fall back to the most visible card.
        if (visible >= bestVisible) {
          bestVisible = visible;
          best = index;
        }
      });
      if (first < 0) {
        first = best;
        last = best;
      }
      const thumbWidth = root.scrollWidth > 0 ? root.clientWidth / root.scrollWidth : 1;
      const next: ScrollInfo = {
        ready: true,
        canPrev: root.scrollLeft > 1,
        canNext: root.scrollLeft < max - 1,
        first,
        last,
        thumbLeft: max > 0 ? (root.scrollLeft / max) * (1 - thumbWidth) : 0,
        thumbWidth,
      };
      setScroll((prev) =>
        prev.ready === next.ready &&
        prev.canPrev === next.canPrev &&
        prev.canNext === next.canNext &&
        prev.first === next.first &&
        prev.last === next.last &&
        Math.abs(prev.thumbLeft - next.thumbLeft) < 0.001 &&
        Math.abs(prev.thumbWidth - next.thumbWidth) < 0.001
          ? prev
          : next,
      );
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(root);
    root.addEventListener("scroll", schedule, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      root.removeEventListener("scroll", schedule);
    };
  }, []);

  // Phone cube: turn each face by how far its card is from the snapped position. Written
  // straight to the DOM once per scroll frame, so React never re-renders while swiping.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const phone = window.matchMedia(PHONE);
    let raf = 0;
    let applied = false;

    const faceOf = (li: Element): HTMLElement | null => {
      const face = li.firstElementChild;
      return face instanceof HTMLElement ? face : null;
    };

    const reset = () => {
      Array.from(root.children).forEach((li) => {
        const face = faceOf(li);
        if (!face) return;
        face.style.transform = "";
        face.style.visibility = "";
      });
    };

    const apply = () => {
      raf = 0;
      if (reducedMotion || !phone.matches) {
        if (applied) reset();
        applied = false;
        return;
      }
      const step = cardStep(root);
      if (step <= 0) return;
      const inset = parseFloat(getComputedStyle(root).paddingLeft) || 0;
      Array.from(root.children).forEach((li) => {
        const face = faceOf(li);
        if (!face || !(li instanceof HTMLElement)) return;
        // 0 = the card sitting at the snap position, ±1 = one card to the right / left.
        const progress = (li.offsetLeft - root.scrollLeft - inset) / step;
        const distance = Math.abs(progress);
        if (distance > 1.02) {
          face.style.visibility = "hidden";
          face.style.transform = "";
        } else if (distance < 0.002) {
          face.style.visibility = "";
          face.style.transform = "";
        } else {
          const half = li.offsetWidth / 2;
          const angle = Math.max(-1, Math.min(1, progress)) * 90;
          face.style.visibility = "";
          // Pile every face on the snapped card's spot, then hang it on a cube whose centre
          // is half a card behind the screen: right-to-left = translate, push out, turn, push back.
          face.style.transform = `perspective(${CUBE_PERSPECTIVE}px) translateZ(${-half}px) rotateY(${angle}deg) translateZ(${half}px) translateX(${-progress * step}px)`;
        }
      });
      applied = true;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    root.addEventListener("scroll", schedule, { passive: true });
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(root);
    phone.addEventListener("change", schedule);
    apply();

    return () => {
      cancelAnimationFrame(raf);
      root.removeEventListener("scroll", schedule);
      resizeObserver.disconnect();
      phone.removeEventListener("change", schedule);
      reset();
    };
  }, [reducedMotion]);

  // Autoplay: one timer, re-armed after every move. Anything that should keep the row still
  // (pointer over it, keyboard focus inside, tab hidden, section off screen) clears it, and
  // leaving that state arms it again. Manual input restarts it with a longer wait.
  useEffect(() => {
    const root = rootRef.current;
    const group = groupRef.current;
    if (!autoplay || !root || !group) return undefined;

    let timer = 0;
    const active = document.activeElement;
    const hold = {
      pointer: false,
      focus: active !== null && group.contains(active) && active.matches(":focus-visible"),
      offscreen: true,
      hidden: document.hidden,
    };
    const held = () => hold.pointer || hold.focus || hold.offscreen || hold.hidden;

    const arm = (delay: number) => {
      window.clearTimeout(timer);
      if (!held()) timer = window.setTimeout(tick, delay);
    };

    const tick = () => {
      const step = cardStep(root);
      const max = root.scrollWidth - root.clientWidth;
      if (step > 0 && max > 1) {
        const atEnd = root.scrollLeft >= max - 1;
        root.scrollTo({ left: atEnd ? 0 : root.scrollLeft + step, behavior: "smooth" });
      }
      arm(AUTOPLAY_MS);
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hold.pointer = true;
      arm(AUTOPLAY_MS);
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hold.pointer = false;
      arm(AUTOPLAY_MS);
    };
    const onFocusIn = (event: FocusEvent) => {
      // Mouse clicks on the arrows are not "focus-visible"; only keyboard focus holds the row.
      hold.focus = event.target instanceof Element && event.target.matches(":focus-visible");
      arm(AUTOPLAY_MS);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && group.contains(event.relatedTarget)) return;
      hold.focus = false;
      arm(AUTOPLAY_MS);
    };
    const onInput = () => arm(RESUME_MS);
    const onVisibility = () => {
      hold.hidden = document.hidden;
      arm(AUTOPLAY_MS);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        hold.offscreen = !entry?.isIntersecting;
        arm(AUTOPLAY_MS);
      },
      { threshold: 0.4 },
    );
    observer.observe(group);

    group.addEventListener("pointerenter", onEnter);
    group.addEventListener("pointerleave", onLeave);
    group.addEventListener("focusin", onFocusIn);
    group.addEventListener("focusout", onFocusOut);
    group.addEventListener("pointerdown", onInput, { passive: true });
    group.addEventListener("touchstart", onInput, { passive: true });
    group.addEventListener("wheel", onInput, { passive: true });
    group.addEventListener("keydown", onInput);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      group.removeEventListener("pointerenter", onEnter);
      group.removeEventListener("pointerleave", onLeave);
      group.removeEventListener("focusin", onFocusIn);
      group.removeEventListener("focusout", onFocusOut);
      group.removeEventListener("pointerdown", onInput);
      group.removeEventListener("touchstart", onInput);
      group.removeEventListener("wheel", onInput);
      group.removeEventListener("keydown", onInput);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [autoplay]);

  /** Moves by as many whole cards as fit, so the snap lands on a card edge. */
  const page = (direction: -1 | 1) => {
    const root = rootRef.current;
    const step = root ? cardStep(root) : 0;
    if (!root || step <= 0) return;
    const cards = Math.max(1, Math.floor(root.clientWidth / step));
    root.scrollBy({
      left: direction * cards * step,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const scrollable = scroll.canPrev || scroll.canNext;
  const range =
    scroll.first === scroll.last
      ? pad(scroll.first + 1)
      : `${pad(scroll.first + 1)}–${pad(scroll.last + 1)}`;

  return (
    <div ref={groupRef} role="group" aria-roledescription="carousel" aria-label={labels.group}>
      <ul
        ref={rootRef}
        style={rootStyle}
        // One row at every size. Phones bleed to the screen edge; from `sm` up the row stays in
        // the shell and fades out where there is more to scroll. Vertical/side padding is room
        // for the card shadow and focus ring, which the scroll container would clip.
        className={`relative -mx-[var(--gutter)] -my-3 flex snap-x snap-mandatory scroll-px-[var(--gutter)] [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain px-[var(--gutter)] py-3 [--fade:0px] [--n:1] max-sm:-mb-7 max-sm:overflow-y-hidden max-sm:py-7 sm:-mx-2 sm:scroll-px-2 sm:px-2 sm:[--fade:2.5rem] sm:[--n:2.3] lg:[--n:3.3] xl:[--n:4.3] [&::-webkit-scrollbar]:hidden ${className ?? ""}`.trim()}
      >
        {members.map((member, index) => (
          <li
            key={member.id}
            className="w-[min(calc((100%_-_(var(--n)_-_1)_*_0.75rem)_/_var(--n)),max(11rem,calc((100svh_-_9rem)_*_0.8)))] shrink-0 snap-start"
          >
            <div className="h-full [backface-visibility:hidden] max-sm:will-change-transform">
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
                    sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 42vw, 80vw"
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
                    sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 42vw, 80vw"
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
                  <span aria-hidden="true" className="shrink-0 label text-stone-dark tabular-nums">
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
            </div>
          </li>
        ))}
      </ul>
      {/* Always rendered with a fixed height (the 44px buttons): the row used to appear after the
          first measurement, which pushed everything below it down by ~84px. */}
      <div
        className={cn(
          "mt-8 flex min-h-11 items-center gap-4 sm:mt-10",
          !(scroll.ready && scrollable) && "invisible",
        )}
      >
        <span aria-hidden="true" className="label text-stone tabular-nums">
          {range} / {pad(members.length)}
        </span>
        <span aria-hidden="true" className="relative h-px flex-1 bg-paper/15">
          <span
            className="absolute inset-y-0 bg-paper transition-[left,width] duration-300"
            style={{ left: `${scroll.thumbLeft * 100}%`, width: `${scroll.thumbWidth * 100}%` }}
          />
        </span>
        {reducedMotion ? null : (
          <PlayPauseButton
            playing={playing}
            label={playing ? labels.pause : labels.play}
            onClick={() => setPlaying((value) => !value)}
          />
        )}
        <div className="hidden gap-2 sm:flex">
          <ArrowButton
            direction="prev"
            label={labels.previous}
            disabled={!scroll.canPrev}
            onClick={() => page(-1)}
          />
          <ArrowButton
            direction="next"
            label={labels.next}
            disabled={!scroll.canNext}
            onClick={() => page(1)}
          />
        </div>
      </div>
    </div>
  );
}
