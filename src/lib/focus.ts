/** Elements a keyboard user can reach with Tab. */
export const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keeps Tab / Shift+Tab inside `items`: from the last element it wraps to the
 * first and vice versa. Call from a keydown handler while a layer is open.
 */
export function wrapTabFocus(
  event: { key: string; shiftKey: boolean; preventDefault: () => void },
  items: readonly HTMLElement[],
): void {
  if (event.key !== "Tab") return;
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  const active = document.activeElement;
  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}
