import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  badge: string;
  title: string;
  titleHighlight?: string;
  titleEnd?: string;
  subtitle?: string;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeading({
  badge,
  title,
  titleHighlight,
  titleEnd,
  subtitle,
  align = "center",
  className,
}: SectionHeadingProps) {
  const isCenter = align === "center";

  return (
    <div
      className={cn(
        "max-w-3xl",
        isCenter ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-[#065bf8]/20 bg-[var(--brand-soft)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#065bf8] dark:text-[#60a5fa]",
          isCenter && "mx-auto"
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#065bf8] dark:bg-[#60a5fa] animate-pulse" />
        <span>{badge}</span>
      </div>

      <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
        {title}{" "}
        {titleHighlight && (
          <span className="bg-gradient-to-r from-[#065bf8] to-[#4f39f6] bg-clip-text text-transparent dark:from-[#60a5fa] dark:to-[#818cf8]">
            {titleHighlight}
          </span>
        )}
        {titleEnd ? ` ${titleEnd}` : null}
      </h2>

      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
