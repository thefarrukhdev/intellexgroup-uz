import { IntellexGlobe } from "@/components/brand/intellex-globe";
import { cn } from "@/lib/utils";

interface IntellexLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  tone?: "light" | "dark";
}

const SIZE_MAP = {
  sm: { img: 34, wordmark: "text-lg", sub: "text-[0.42rem]" },
  md: { img: 40, wordmark: "text-xl", sub: "text-[0.46rem]" },
  lg: { img: 48, wordmark: "text-2xl", sub: "text-[0.52rem]" },
} as const;

export function IntellexLogo({
  className,
  size = "md",
  tone = "dark",
}: IntellexLogoProps) {
  const dims = SIZE_MAP[size];
  const isLightText = tone === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className="relative block shrink-0"
        style={{ width: dims.img, height: dims.img }}
      >
        <IntellexGlobe variant="mark" />
      </span>
      <span className="flex flex-col justify-center">
        <span
          className={cn(
            dims.wordmark,
            "font-semibold tracking-[0.15em] leading-none mt-0.5",
            isLightText ? "text-paper" : "text-ink"
          )}
        >
          INTELLE
          <span className={isLightText ? "text-lapis-bright" : "text-lapis"}>
            X
          </span>
        </span>
        <span className="flex items-center gap-1.5 mt-1 opacity-90">
          <span
            className={cn(
              "h-[1.5px] flex-1",
              isLightText ? "bg-paper/80" : "bg-ink"
            )}
            aria-hidden="true"
          />
          <span
            className={cn(
              dims.sub,
              "font-medium tracking-[0.4em] leading-none",
              isLightText ? "text-paper/90" : "text-ink"
            )}
          >
            GROUP
          </span>
          <span
            className={cn(
              "h-[1.5px] flex-1",
              isLightText ? "bg-paper/80" : "bg-ink"
            )}
            aria-hidden="true"
          />
        </span>
      </span>
    </span>
  );
}
