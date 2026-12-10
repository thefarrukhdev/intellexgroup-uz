"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type RefObject,
} from "react";
import { prefersReducedMotion } from "@/lib/canvas";
import { cn } from "@/lib/utils";

export type RevealVariant = "rise" | "fade" | "mask";

/** True once the element has entered the viewport (never resets). */
function useEnteredView<T extends HTMLElement>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const show = () => requestAnimationFrame(() => setVisible(true));

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      const id = show();
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0)) {
          show();
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delayMs?: number;
  className?: string;
  as?: ElementType;
}

export function Reveal({
  children,
  variant = "rise",
  delayMs = 0,
  className,
  as: Tag = "div",
}: RevealProps) {
  const [ref, visible] = useEnteredView<HTMLDivElement>();

  return (
    <Tag
      ref={ref}
      data-variant={variant}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={cn("reveal-item", visible && "is-visible", className)}
    >
      {children}
    </Tag>
  );
}

interface SplitLinesProps {
  lines: readonly ReactNode[];
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  delayMs?: number;
  /** Index of a line rendered in the serif italic accent. */
  accentLine?: number;
}

/** Headline whose lines rise out of their own masks, staggered. */
export function SplitLines({
  lines,
  className,
  as: Tag = "h2",
  delayMs = 0,
  accentLine,
}: SplitLinesProps) {
  const [ref, visible] = useEnteredView<HTMLHeadingElement>();

  return (
    <Tag ref={ref} className={cn(visible && "is-visible", className)}>
      {lines.map((line, index) => (
        <span
          key={index}
          className="split-line"
          style={{ "--line": index, "--delay": `${delayMs}ms` } as CSSProperties}
        >
          <span
            className={cn(
              index === accentLine && "font-serif font-normal italic tracking-[-0.02em]",
            )}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
