import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  kicker: string;
  titleBefore?: string;
  titleEmphasis?: string;
  titleAfter?: string;
  title?: string;
  subtitle?: string;
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeader({
  kicker,
  titleBefore,
  titleEmphasis,
  titleAfter,
  title,
  subtitle,
  tone = "light",
  className,
}: SectionHeaderProps) {
  const isDark = tone === "dark";

  return (
    <Reveal variant="blur" className={className}>
      <p
        className={cn(
          "font-mono text-[11px] font-semibold uppercase tracking-[0.14em]",
          isDark ? "text-[#60a5fa]" : "text-[#065bf8]",
        )}
      >
        {kicker}
      </p>

      <h2
        className={cn(
          "mt-2 font-bold tracking-[-0.03em]",
          isDark
            ? "text-3xl text-white sm:text-4xl"
            : "text-2xl text-[#111111] sm:text-3xl",
        )}
      >
        {titleEmphasis !== undefined ? (
          <>
            {titleBefore}
            <span
              className={cn(
                "font-semibold",
                isDark ? "text-[#60a5fa]" : "text-[#065bf8]",
              )}
            >
              {titleEmphasis}
            </span>
            {titleAfter}
          </>
        ) : (
          title
        )}
      </h2>

      {subtitle && (
        <p
          className={cn(
            "mt-2.5 max-w-2xl text-base",
            isDark ? "text-zinc-400" : "text-[#555555]",
          )}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
