import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type ExternalLinkProps = Omit<ComponentProps<"a">, "target" | "rel"> & {
  /** Append the ↗ glyph after the label. */
  arrow?: boolean;
};

/** Link to another origin: new tab, no opener, no referrer leak. */
export function ExternalLink({ arrow = false, className, children, ...rest }: ExternalLinkProps) {
  return (
    <a target="_blank" rel="noopener noreferrer" className={cn("link-draw", className)} {...rest}>
      {children}
      {arrow ? " ↗" : null}
    </a>
  );
}
