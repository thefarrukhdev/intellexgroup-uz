import type { ReactNode } from "react";
import { SplitLines } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";
import type { Surface } from "@/components/ui/surface";

interface SectionHeaderProps {
  kicker: string;
  title: string;
  subtitle?: ReactNode;
  /** Extra content under the headline, in the same column. */
  children?: ReactNode;
  surface?: Surface;
  className?: string;
}

/** Kicker on the left three columns, headline and lede on the right nine. */
export function SectionHeader({
  kicker,
  title,
  subtitle,
  children,
  surface = "light",
  className,
}: SectionHeaderProps) {
  const dark = surface === "dark";
  return (
    <header className={cn("grid gap-6 md:grid-cols-12", className)}>
      <p className={cn("label md:col-span-3", dark ? "text-stone" : "text-stone-dark")}>{kicker}</p>
      <div className="md:col-span-9">
        <SplitLines
          lines={[title]}
          // The floor follows the width too, so enlarged text cannot outgrow a narrow phone.
          className="max-w-[18ch] text-[clamp(min(2.25rem,10vw),5vw,4.5rem)] display"
        />
        {subtitle ? (
          <p className={cn("mt-5 max-w-xl text-base", dark ? "text-paper/60" : "text-stone-dark")}>
            {subtitle}
          </p>
        ) : null}
        {children}
      </div>
    </header>
  );
}
