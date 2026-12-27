export const TEAM_IDS = [
  "farrukh",
  "adhambek-olimjonov",
  "bekzod-idiyev",
  "umrzoq-yulchiyev",
  "farangiz-murodova",
  "ozodbek-salimov",
  "husan-saidazamov",
  "saidkarim-niyazov",
  "amirxon-abdumannonov",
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
    id: "adhambek-olimjonov",
    name: "Adhambek Olimjonov",
    photo: "/images/team/adhambek.jpg",
    links: [
      { kind: "linkedin", href: "https://www.linkedin.com/in/adhambek-olimjonov-8079b8389/" },
      { kind: "telegram", href: "https://t.me/Adhambek77" },
      { kind: "instagram", href: "https://www.instagram.com/adhambek_olimjonov/" },
    ],
  },
  {
    id: "bekzod-idiyev",
    name: "Bekzod Idiyev",
    photo: "/images/team/bekzod-idiyev.jpg",
    links: [
      { kind: "website", href: "https://bekzod-idiyev-portfolio.vercel.app" },
      { kind: "github", href: "https://github.com/bekzodidiye" },
      { kind: "linkedin", href: "https://www.linkedin.com/in/bekzod-idiyev" },
      { kind: "telegram", href: "https://t.me/toyneden" },
    ],
  },
  {
    id: "umrzoq-yulchiyev",
    name: "Umrzoq Yulchiyev",
    photo: "/images/team/umrzoq-yulchiyev.jpg",
    links: [
      { kind: "github", href: "https://github.com/Umrzoq-backend-ai" },
      { kind: "telegram", href: "https://t.me/Zoltanma" },
    ],
  },
  {
    id: "farangiz-murodova",
    name: "Farangiz Murodova",
    photo: "/images/team/farangiz-murodova.jpg",
    links: [],
  },
  {
    id: "ozodbek-salimov",
    name: "Ozodbek Salimov",
    photo: "/images/team/ozodbek-salimov.jpg",
    links: [
      { kind: "github", href: "https://github.com/Scarygun" },
      { kind: "linkedin", href: "https://www.linkedin.com/in/ozodbek-salimov-676814321/" },
      { kind: "telegram", href: "https://t.me/skddevops" },
    ],
  },
  {
    id: "husan-saidazamov",
    name: "Husan Saidazamov",
    photo: "/images/team/husan-saidazamov.jpg",
    links: [
      { kind: "github", href: "https://github.com/HusanSaidazamov" },
      { kind: "linkedin", href: "https://www.linkedin.com/in/husan-saida-zamov-88122a299/" },
      { kind: "telegram", href: "https://t.me/MIDDLE_004" },
    ],
  },
  {
    id: "saidkarim-niyazov",
    name: "Saidkarim Niyazov",
    photo: "/images/team/saidkarim.jpg",
    links: [
      { kind: "website", href: "https://saidkarimniyazov.vercel.app" },
      { kind: "github", href: "https://github.com/niyazovsaidkarim" },
      { kind: "telegram", href: "https://t.me/skniyazov" },
      { kind: "instagram", href: "https://www.instagram.com/saidkarim.niyazov/" },
      { kind: "youtube", href: "https://www.youtube.com/@saidkarim.niyazov" },
    ],
  },
  {
    id: "amirxon-abdumannonov",
    name: "Amirxon Abdumannonov",
    photo: "/images/team/amirxon.jpg",
    links: [
      { kind: "github", href: "https://github.com/Amirxonx7" },
      { kind: "telegram", href: "https://t.me/robettal" },
      { kind: "instagram", href: "https://www.instagram.com/amirxon__/" },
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
