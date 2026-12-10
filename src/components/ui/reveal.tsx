"use client";

import type { CSSProperties, ElementType, ReactNode } from "react";
import { useEnteredView } from "@/hooks/use-entered-view";
import { cn } from "@/lib/cn";

type RevealVariant = "rise" | "fade" | "mask";

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delayMs?: number;
  className?: string;
  as?: ElementType;
}

/** Fades/rises its children in once they enter the viewport. */
export function Reveal({
  children,
  variant = "rise",
  delayMs = 0,
  className,
  as: Tag = "div",
}: RevealProps) {
  const [ref, visible] = useEnteredView<HTMLElement>();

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
  id?: string;
  delayMs?: number;
  /** Index of a line set in the serif italic accent. */
  accentLine?: number;
}

/** Headline whose lines rise out of their own masks, staggered. */
export function SplitLines({
  lines,
  className,
  as: Tag = "h2",
  id,
  delayMs = 0,
  accentLine,
}: SplitLinesProps) {
  const [ref, visible] = useEnteredView<HTMLHeadingElement>();

  return (
    <Tag ref={ref} id={id} className={cn(visible && "is-visible", className)}>
      {lines.map((line, index) => (
        <span
          key={index}
          className="split-line"
          style={{ "--line": index, "--delay": `${delayMs}ms` } as CSSProperties}
        >
          <span
            className={cn(
              index === accentLine && "font-serif font-normal tracking-[-0.02em] italic",
            )}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
