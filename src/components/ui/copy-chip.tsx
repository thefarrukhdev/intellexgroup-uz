"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyChipProps {
  value: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
}

export function CopyChip({ value, label, ariaLabel, className }: CopyChipProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel ?? value}
      data-copied={copied || undefined}
      className={cn(
        "group inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 -mx-1.5 transition-colors hover:bg-[#f3f4f6] active:scale-[0.98]",
        className,
      )}
    >
      <span>{label ?? value}</span>
      <span className="relative inline-flex h-3.5 w-3.5 items-center justify-center">
        <Copy
          aria-hidden="true"
          className={cn(
            "h-3 w-3 text-[#a1a1aa] transition-all duration-150 group-hover:text-[#52525b]",
            copied ? "scale-75 opacity-0" : "scale-100 opacity-100",
          )}
        />
        <Check
          aria-hidden="true"
          className={cn(
            "absolute h-3 w-3 text-[#065bf8] transition-all duration-150",
            copied ? "scale-100 opacity-100" : "scale-75 opacity-0",
          )}
        />
      </span>
    </button>
  );
}
