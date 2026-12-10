import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Surface } from "@/components/ui/surface";
import { ExternalLink } from "@/components/ui/external-link";

export interface MetaItem {
  label: string;
  value: ReactNode;
  /** Optional link: same-tab for tel:/mailto:/internal, new tab when `external`. */
  href?: string;
  external?: boolean;
}

function MetaValue({ item }: { item: MetaItem }) {
  if (!item.href) return item.value;
  if (item.external) {
    return (
      <ExternalLink href={item.href} arrow>
        {item.value}
      </ExternalLink>
    );
  }
  return (
    <a href={item.href} className="link-draw">
      {item.value}
    </a>
  );
}

interface MetaListProps {
  items: readonly MetaItem[];
  surface?: Surface;
  className?: string;
  itemClassName?: string;
  valueClassName?: string;
}

/** Label-over-value definition list used for facts and project metadata. */
export function MetaList({
  items,
  surface = "light",
  className,
  itemClassName,
  valueClassName = "mt-1.5 leading-relaxed",
}: MetaListProps) {
  const dark = surface === "dark";
  return (
    <dl className={className}>
      {items.map((item) => (
        <div key={item.label} className={itemClassName}>
          <dt className={cn("label", dark ? "text-paper/60" : "text-stone-dark")}>{item.label}</dt>
          <dd className={cn(valueClassName, dark && "text-paper/85")}>
            <MetaValue item={item} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
