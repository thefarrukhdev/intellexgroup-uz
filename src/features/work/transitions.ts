import type { VentureId } from "@/content/ventures";

/**
 * Shared `<ViewTransition name>` for a venture's cover image. The home card
 * and the case-study hero must agree on it for the morph to pair up.
 */
export function coverTransitionName(id: VentureId): string {
  return `cover-${id}`;
}
