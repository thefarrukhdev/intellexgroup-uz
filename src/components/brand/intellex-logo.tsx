import { IntellexGlobe } from "@/components/brand/intellex-globe";
import { cn } from "@/lib/cn";
import type { Surface } from "@/components/ui/surface";

interface IntellexLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Background the logo sits on; picks the contrasting ink. */
  surface?: Surface;
}

const SIZE_MAP = {
  sm: { img: 34, wordmark: "text-lg" },
  md: { img: 40, wordmark: "text-xl" },
  lg: { img: 48, wordmark: "text-2xl" },
} as const;

export function IntellexLogo({ className, size = "md", surface = "light" }: IntellexLogoProps) {
  const dims = SIZE_MAP[size];
  const isLightText = surface === "dark";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span className="relative block shrink-0" style={{ width: dims.img, height: dims.img }}>
        <IntellexGlobe />
      </span>
      <span className="flex flex-col justify-center">
        <span
          className={cn(
            dims.wordmark,
            "leading-none font-semibold tracking-[0.15em]",
            isLightText ? "text-paper" : "text-ink",
          )}
        >
          INTELLE
          <span className={isLightText ? "text-lapis-bright" : "text-lapis"}>X</span>
        </span>
      </span>
    </span>
  );
}
