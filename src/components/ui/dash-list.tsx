import { cn } from "@/lib/cn";

interface DashListProps {
  items: readonly string[];
  className?: string;
  /** Colour of the leading rule. */
  markerClassName?: string;
}

/** Bullet list with a short hairline marker instead of a dot. */
export function DashList({
  items,
  className,
  markerClassName = "bg-current opacity-40",
}: DashListProps) {
  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className={cn("mt-2 h-px w-3 shrink-0", markerClassName)} />
          {item}
        </li>
      ))}
    </ul>
  );
}
