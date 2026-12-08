import Image from "next/image";
import { cn } from "@/lib/utils";

interface IntellexLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: { img: 36, wordmark: "text-lg", sub: "text-[0.42rem]" },
  md: { img: 46, wordmark: "text-xl", sub: "text-[0.46rem]" },
  lg: { img: 54, wordmark: "text-2xl", sub: "text-[0.52rem]" },
} as const;

export function IntellexLogo({ className, size = "md" }: IntellexLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <Image
        src="/images/logo-intellex.png"
        alt="INTELLEX Group"
        width={dims.img}
        height={dims.img}
        priority
        className="object-contain shrink-0 dark:brightness-125 dark:drop-shadow-[0_0_10px_rgba(96,165,250,0.45)]"
      />
      <span className="flex flex-col justify-center">
        <span
          className={cn(
            dims.wordmark,
            "font-extrabold tracking-[0.15em] text-[var(--text)] leading-none mt-0.5"
          )}
        >
          INTELLE<span className="text-[#065bf8] dark:text-[#3b82f6]">X</span>
        </span>
        <span className="flex items-center gap-1.5 mt-1 opacity-90">
          <span className="h-[1.5px] flex-1 bg-[var(--text)]" aria-hidden="true" />
          <span
            className={cn(
              dims.sub,
              "font-bold tracking-[0.4em] text-[var(--text)] leading-none"
            )}
          >
            GROUP
          </span>
          <span className="h-[1.5px] flex-1 bg-[var(--text)]" aria-hidden="true" />
        </span>
      </span>
    </span>
  );
}
