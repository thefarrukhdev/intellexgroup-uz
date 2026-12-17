export const TEAM_IDS = [
  "farrukh",
  "ozodbek-salimov",
  "amirxon-abdumannonov",
  "adhambek-olimjonov",
  "saidkarim-niyazov",
] as const;

export type TeamId = (typeof TEAM_IDS)[number];

export type TeamLinkKind =
  "website" | "github" | "linkedin" | "telegram" | "instagram" | "x" | "youtube";

export interface TeamLink {
  kind: TeamLinkKind;
  /** Absolute https URL, the person's own profile. */
  href: string;
}

export interface TeamMember {
  id: TeamId;
  /** Personal names are not translated. */
  name: string;
  photo: string;
  /** Social and personal links shown on the profile page; empty until the person shares them. */
  links: readonly TeamLink[];
}

// Portraits are 4:5 crops in public/images/team. Role and bio live in messages/*.json
// under Team.members.<id>; a new person needs an entry in TEAM_IDS, TEAM and all locales.
export const TEAM: readonly TeamMember[] = [
  {
    id: "farrukh",
    name: "Farrukh Jumayev",
    photo: "/images/team/farrukh-jumayev.jpg",
    links: [
      { kind: "website", href: "https://thefarrukhdev.vercel.app" },
      { kind: "github", href: "https://github.com/thefarrukhdev" },
      { kind: "linkedin", href: "https://www.linkedin.com/in/farrukhdjumayev" },
      { kind: "telegram", href: "https://t.me/Farrukh_Djumayev" },
    ],
  },
  {
    id: "ozodbek-salimov",
    name: "Ozodbek Salimov",
    photo: "/images/team/ozodbek-salimov.jpg",
    links: [],
  },
  {
    id: "amirxon-abdumannonov",
    name: "Amirxon Abdumannonov",
    photo: "/images/team/amirxon.jpg",
    links: [],
  },
  {
    id: "adhambek-olimjonov",
    name: "Adhambek Olimjonov",
    photo: "/images/team/adhambek.jpg",
    links: [],
  },
  {
    id: "saidkarim-niyazov",
    name: "Saidkarim Niyazov",
    photo: "/images/team/saidkarim.jpg",
    links: [
      { kind: "website", href: "https://saidkarimniyazov.vercel.app" },
      { kind: "github", href: "https://github.com/niyazovsaidkarim" },
      { kind: "telegram", href: "https://t.me/saidkarimniyazov_blog" },
      { kind: "instagram", href: "https://www.instagram.com/saidkarim.niyazov/" },
      { kind: "youtube", href: "https://www.youtube.com/@saidkarim.niyazov" },
    ],
  },
];

export function isTeamId(value: string): value is TeamId {
  return (TEAM_IDS as readonly string[]).includes(value);
}

/** The member and the one after them (wrapping), for "next person" links. */
export function getMemberWithNext(id: TeamId): { member: TeamMember; next: TeamMember } {
  const index = TEAM.findIndex((item) => item.id === id);
  const member = TEAM[index];
  const next = TEAM[(index + 1) % TEAM.length];
  if (!member || !next) {
    throw new Error(`Unknown team member: ${id}`);
  }
  return { member, next };
}
