export interface SectionBox<Id extends string> {
  id: Id;
  /** Viewport coordinates, as `getBoundingClientRect` reports them. */
  top: number;
  bottom: number;
}

/**
 * The section being read: the last one, in page order, whose top has passed `line`.
 * None above the first section, and none once the last one has scrolled past.
 */
export function pickActiveSection<Id extends string>(
  boxes: readonly SectionBox<Id>[],
  line: number,
): Id | null {
  const last = boxes.at(-1);
  if (!last || last.bottom <= line) return null;
  return boxes.findLast((box) => box.top <= line)?.id ?? null;
}
