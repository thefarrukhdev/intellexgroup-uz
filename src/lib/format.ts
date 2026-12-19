/**
 * `text` shortened to at most `max` characters, ending on a sentence if one fits, otherwise on
 * a word with an ellipsis. For summaries shown by search engines and link previews.
 */
export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const sentence = head.lastIndexOf(". ");
  // A very short first sentence would say too little: prefer cutting on a word then.
  if (sentence >= max / 2) return head.slice(0, sentence + 1);
  const word = head.slice(0, max - 1);
  return `${word
    .slice(0, word.lastIndexOf(" "))
    .replace(/[,;:—-]+$/, "")
    .trimEnd()}…`;
}

/** 1 → "01": zero-padded ordinal used by section and list numbering. */
export function formatIndex(value: number, width = 2): string {
  return String(value).padStart(width, "0");
}
