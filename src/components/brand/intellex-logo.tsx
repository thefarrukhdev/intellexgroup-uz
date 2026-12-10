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
        className={cn(
          "relative block shrink-0",
          isLightText && "brightness-125 drop-shadow-[0_0_10px_rgba(96,165,250,0.4)]",
        )}
        style={{ width: dims.img, height: dims.img }}
      >
        <IntellexGlobe variant="mark" />
      </span>
      <span className="flex flex-col justify-center">
        <span
          className={cn(
            dims.wordmark,
            "font-extrabold tracking-[0.15em] leading-none mt-0.5",
            isLightText ? "text-white" : "text-[#0d0f14]"
          )}
        >
          INTELLE
          <span className={isLightText ? "text-[#3b82f6]" : "text-[#065bf8]"}>
            X
          </span>
        </span>
        <span className="flex items-center gap-1.5 mt-1 opacity-90">
          <span
            className={cn(
              "h-[1.5px] flex-1",
              isLightText ? "bg-white/80" : "bg-[#0d0f14]"
            )}
            aria-hidden="true"
          />
          <span
            className={cn(
              dims.sub,
              "font-bold tracking-[0.4em] leading-none",
              isLightText ? "text-white/90" : "text-[#0d0f14]"
            )}
          >
            GROUP
          </span>
          <span
            className={cn(
              "h-[1.5px] flex-1",
              isLightText ? "bg-white/80" : "bg-[#0d0f14]"
            )}
            aria-hidden="true"
          />
        </span>
      </span>
    </span>
  );
}
