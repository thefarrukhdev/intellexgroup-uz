"use client";

import type { AriaAttributes, MouseEvent, ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import type { HomeSectionId } from "@/config/navigation";
import { useSectionNavigation } from "@/hooks/use-section-navigation";

interface SectionLinkProps {
  section: HomeSectionId;
  children: ReactNode;
  className?: string;
  "aria-current"?: AriaAttributes["aria-current"];
  /** A plain click was taken (not "open in a new tab"): close whatever holds the link. */
  onSelect?: () => void;
}

/** Modified clicks belong to the browser: new tab, new window, download. */
function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * A real link to a home section, so it can be crawled, copied and opened in a new tab.
 * On the home page a plain click scrolls in place instead of navigating.
 */
export function SectionLink({ section, onSelect, children, ...props }: SectionLinkProps) {
  const pathname = usePathname();
  const navigateToSection = useSectionNavigation();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    onSelect?.();
    if (pathname !== "/") return;
    event.preventDefault();
    // The inertial scroller also listens for hash links on `window`; one handler is enough.
    event.stopPropagation();
    navigateToSection(section);
  };

  return (
    <Link {...props} href={`/#${section}`} onClick={handleClick}>
      {children}
    </Link>
  );
}
