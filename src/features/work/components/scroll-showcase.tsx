"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/lib/canvas";
import { BrowserWindow } from "@/features/work/components/browser-frame";

/** The browser window's viewport is 16:10, i.e. its height is 0.625 × its width. */
const FRAME_RATIO = 0.625;
/** Offset of the pinned frame from the viewport top, in px (clears the fixed header). */
const PIN_TOP = 80;

interface ScrollShowcaseProps {
  src: string;
  alt: string;
  domain: string;
  /** Intrinsic pixel size of the full-length capture. */
  width: number;
  height: number;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * A full-length page capture inside a browser window that stays pinned while
 * the visitor scrolls, panning the capture as if they were scrolling the real
 * product. Scroll progress is written to `--p` on the root; the pan itself is
 * a CSS transform (see `.showcase` in globals.css).
 *
 * Without scripts or with reduced motion it is an ordinary static frame that
 * shows the top of the capture.
 */
export function ScrollShowcase({ src, alt, domain, width, height }: ScrollShowcaseProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  // Image height relative to the frame, and the share of the image that has to
  // slide out of view to reach its bottom.
  const imageRatio = height / width;
  const hidden = Math.max(0, 1 - FRAME_RATIO / imageRatio);
  const overflow = Math.max(0, imageRatio / FRAME_RATIO - 1);

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin || prefersReducedMotion()) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const travel = root.offsetHeight - pin.offsetHeight;
      if (travel <= 0) return;
      const progress = clamp01((PIN_TOP - root.getBoundingClientRect().top) / travel);
      root.style.setProperty("--p", progress.toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="showcase"
      style={{ "--pan": hidden.toFixed(4), "--overflow": overflow.toFixed(4) } as CSSProperties}
    >
      <div ref={pinRef} className="showcase__pin">
        <BrowserWindow domain={domain}>
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="(min-width: 1408px) 1312px, 100vw"
            className="showcase__image block h-auto w-full max-w-none"
          />
          <span aria-hidden="true" className="showcase__progress" />
        </BrowserWindow>
      </div>
      <div aria-hidden="true" className="showcase__spacer" />
    </div>
  );
}
