"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { scrollToTarget } from "@/lib/scroll";
import type { HomeSectionId } from "@/config/navigation";

/**
 * Scrolls to a home section in place, or navigates home first from other pages.
 * Sections land flush with the viewport top. One that needs a gap under the floating header
 * sets `scroll-margin-top` itself (see the work section), which the scroller, the plain
 * fallback and native hash scrolling all honour, so no offset is passed here.
 */
export function useSectionNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  return useCallback(
    (id: HomeSectionId) => {
      if (pathname !== "/") {
        router.push(`/#${id}`);
        return;
      }
      const el = document.getElementById(id);
      if (!el) return;
      // Next frame: lets an overlay release scroll locking before we move.
      requestAnimationFrame(() => scrollToTarget(el));
      history.replaceState(null, "", `#${id}`);
    },
    [pathname, router],
  );
}
