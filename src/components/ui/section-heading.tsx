import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  indexLabel: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export function SectionHeading({
  indexLabel,
  title,
  subtitle,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#065bf8] dark:text-[#60a5fa]">
        {indexLabel}
      </p>

      <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--text)] sm:text-4xl lg:leading-[1.12]">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
