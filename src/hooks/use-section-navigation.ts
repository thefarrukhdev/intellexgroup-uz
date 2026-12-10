"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { scrollToTarget } from "@/lib/scroll";
import type { HomeSectionId } from "@/config/navigation";

/** Offset that keeps a section heading clear of the fixed header. */
const HEADER_OFFSET = -64;

/** Scrolls to a home section in place, or navigates home first from other pages. */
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
      requestAnimationFrame(() => scrollToTarget(el, HEADER_OFFSET));
      history.replaceState(null, "", `#${id}`);
    },
    [pathname, router],
  );
}
