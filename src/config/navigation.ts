/** Home page anchors, in page order (drives the header and mobile menu). */
export const HOME_SECTIONS = ["work", "services", "process", "company", "team"] as const;

export type HomeSectionId = (typeof HOME_SECTIONS)[number];
