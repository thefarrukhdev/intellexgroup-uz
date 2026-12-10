import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/cn";

/** Surface tones. `data-tone` is read by the header to pick its contrast. */
export type SectionTone = "dark" | "light" | "sand";

const TONE_CLASS: Record<SectionTone, string> = {
  dark: "bg-ink text-paper",
  light: "bg-paper text-ink",
  sand: "bg-paper-2 text-ink",
};

type SectionProps<T extends ElementType> = {
  as?: T;
  tone: SectionTone;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

export function Section<T extends ElementType = "section">({
  as,
  tone,
  className,
  ...rest
}: SectionProps<T>) {
  const Tag: ElementType = as ?? "section";
  return (
    <Tag
      data-tone={tone === "dark" ? "dark" : "light"}
      className={cn(TONE_CLASS[tone], className)}
      {...rest}
    />
  );
}
