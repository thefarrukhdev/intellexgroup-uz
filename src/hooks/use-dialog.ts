"use client";

import { useCallback, useEffect, useRef, type KeyboardEvent, type RefObject } from "react";

import { FOCUSABLE_SELECTOR, wrapTabFocus } from "@/lib/focus";

interface UseDialogOptions {
  open: boolean;
  onClose: () => void;
  /** Element id to focus when the dialog opens. */
  initialFocusId?: string;
}

interface UseDialogResult {
  panelRef: RefObject<HTMLDivElement | null>;
  /** Attach to the dialog root to keep Tab inside it. */
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

/**
 * Modal-dialog behaviour: Escape closes, page scroll is locked, focus moves in
 * on open, stays inside while open (Tab / Shift+Tab) and returns to the trigger
 * on close.
 */
export function useDialog({ open, onClose, initialFocusId }: UseDialogOptions): UseDialogResult {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      if (initialFocusId) document.getElementById(initialFocusId)?.focus();
    }, 10);

    const onEscape = (event: globalThis.KeyboardEvent) => {
      // A child (e.g. an open select) may have used the key already.
      if (event.key === "Escape" && !event.defaultPrevented) onCloseRef.current();
    };
    window.addEventListener("keydown", onEscape);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onEscape);
      trigger?.focus();
    };
  }, [open, initialFocusId]);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (!panelRef.current) return;
    wrapTabFocus(
      event,
      Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)),
    );
  }, []);

  return { panelRef, onKeyDown };
}
