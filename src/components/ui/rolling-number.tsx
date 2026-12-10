"use client";

import type { CSSProperties } from "react";
import { useEnteredView } from "@/hooks/use-entered-view";
import { cn } from "@/lib/cn";

/** Each column holds 0–9 twice, so the intro spins one full turn before settling. */
const STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface RollingNumberProps {
  /** Non-negative integer to display. */
  value: number;
  className?: string;
}

/**
 * Integer whose digits roll into place like a mechanical counter when it
 * enters the viewport (after React Bits' Counter, reduced to what we need).
 *
 * The final value is the resting state: without scripts, for screen readers
 * and with reduced motion it is shown as-is (see `.rolling` in globals.css).
 */
export function RollingNumber({ value, className }: RollingNumberProps) {
  const [ref, entered] = useEnteredView<HTMLSpanElement>();
  const digits = [...String(Math.max(0, Math.trunc(value)))].map(Number);

  return (
    <span ref={ref} className={cn("rolling", className)} data-rolled={entered || undefined}>
      <span className="sr-only">{digits.join("")}</span>
      <span aria-hidden="true">
        {digits.map((digit, column) => (
          <span
            key={column}
            className="rolling__column"
            style={{ "--to": 10 + digit, "--column": column } as CSSProperties}
          >
            <span className="rolling__sizer">{digit}</span>
            <span className="rolling__strip">
              {STRIP.map((n, index) => (
                <span key={index} className="rolling__digit">
                  {n}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
