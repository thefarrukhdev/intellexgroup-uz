import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { Surface } from "@/components/ui/surface";

type Variant = "solid" | "outline";
type Size = "sm" | "md" | "lg";

interface PillStyle {
  surface: Surface;
  variant?: Variant;
  size?: Size;
  /** Trailing arrow in a contrasting disc. */
  arrow?: boolean;
}

const SIZE: Record<Size, { base: string; arrowPad: string; disc: string }> = {
  sm: { base: "min-h-10 px-5 py-1.5 text-sm", arrowPad: "pl-4 pr-1.5", disc: "h-6 w-6" },
  md: { base: "min-h-12 px-6 py-2 text-sm", arrowPad: "pl-6 pr-2", disc: "h-8 w-8" },
  lg: { base: "min-h-14 px-7 py-2 text-base", arrowPad: "pl-7 pr-2", disc: "h-10 w-10" },
};

const SKIN: Record<Surface, Record<Variant, string>> = {
  dark: {
    solid: "bg-paper text-ink hover:bg-lapis-bright hover:text-paper",
    outline: "border border-paper/25 text-paper hover:border-paper hover:bg-paper/5",
  },
  light: {
    solid: "bg-ink text-paper hover:bg-lapis",
    outline: "border border-ink/20 text-ink hover:border-ink hover:bg-ink/5",
  },
};

const DISC: Record<Surface, string> = {
  dark: "bg-ink text-paper group-hover:bg-paper group-hover:text-ink",
  light: "bg-paper text-ink",
};

/* Heights are minimums and the label may wrap: with a narrow screen or enlarged text a
   fixed, unwrappable pill is wider than its column and gets cut off. */
function pillClassName({ surface, variant = "solid", size = "md", arrow }: PillStyle) {
  const s = SIZE[size];
  return cn(
    "group inline-flex max-w-full cursor-pointer items-center justify-center gap-3 rounded-full text-center font-medium [overflow-wrap:anywhere]",
    "transition-colors duration-300",
    arrow ? cn(s.base, s.arrowPad) : s.base,
    SKIN[surface][variant],
  );
}

function PillContent({ children, style }: { children: ReactNode; style: PillStyle }) {
  if (!style.arrow) return <>{children}</>;
  return (
    <>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-500 ease-out-quint group-hover:translate-x-0.5",
          SIZE[style.size ?? "md"].disc,
          DISC[style.surface],
        )}
      >
        →
      </span>
    </>
  );
}

type PillButtonProps = PillStyle & ComponentProps<"button">;

export function PillButton({
  surface,
  variant,
  size,
  arrow,
  className,
  children,
  ...rest
}: PillButtonProps) {
  const style = { surface, variant, size, arrow };
  return (
    <button type="button" className={cn(pillClassName(style), className)} {...rest}>
      <PillContent style={style}>{children}</PillContent>
    </button>
  );
}

type PillLinkProps = PillStyle & ComponentProps<typeof Link>;

export function PillLink({
  surface,
  variant,
  size,
  arrow,
  className,
  children,
  ...rest
}: PillLinkProps) {
  const style = { surface, variant, size, arrow };
  return (
    <Link className={cn(pillClassName(style), className)} {...rest}>
      <PillContent style={style}>{children}</PillContent>
    </Link>
  );
}
