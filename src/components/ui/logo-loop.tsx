"use client";

import { cn } from "@/lib/utils";

export interface LogoLoopProps {
  items: readonly string[];
  ariaLabel?: string;
  className?: string;
}

export function LogoLoop({ items, ariaLabel, className }: LogoLoopProps) {
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={cn("logo-loop", className)}
    >
      <div className="logo-loop__track">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 || undefined}
            className="logo-loop__group"
          >
            {items.map((item) => (
              <li key={`${copy}-${item}`} className="logo-loop__item">
                <span>{item}</span>
                <span className="h-3 w-px bg-[#d4d4d8]" aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
