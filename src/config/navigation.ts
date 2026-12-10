/**
 * Home page anchors, in page order. The order also drives the "01 —" section
 * numbering, so reordering here renumbers every kicker consistently.
 */
export const HOME_SECTIONS = ["work", "services", "process", "company"] as const;

export type HomeSectionId = (typeof HOME_SECTIONS)[number];

/** Numbered sections plus the closing call to action, which follows them. */
const NUMBERED = [...HOME_SECTIONS, "closing"] as const;

export type NumberedSectionId = (typeof NUMBERED)[number];

export function sectionNumber(id: NumberedSectionId): number {
  return NUMBERED.indexOf(id) + 1;
}
