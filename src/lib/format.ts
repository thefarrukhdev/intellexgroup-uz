/** 1 → "01": zero-padded ordinal used by section and list numbering. */
export function formatIndex(value: number, width = 2): string {
  return String(value).padStart(width, "0");
}
