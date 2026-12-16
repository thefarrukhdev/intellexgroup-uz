export const TEAM_IDS = ["farrukh", "member-2", "member-3", "member-4", "member-5"] as const;

export type TeamId = (typeof TEAM_IDS)[number];

export interface TeamMember {
  id: TeamId;
  /** Personal names are not translated. */
  name: string;
  photo: string;
}

// TODO: placeholder roster. Every member reuses one photo until real portraits
// and names exist; replace `name` and `photo`, and the role/bio in messages/*.json.
const PLACEHOLDER_PHOTO = "/images/team/farrukh.jpg";

export const TEAM: readonly TeamMember[] = [
  { id: "farrukh", name: "Farrukh Jumayev", photo: PLACEHOLDER_PHOTO },
  { id: "member-2", name: "Team Member 02", photo: PLACEHOLDER_PHOTO },
  { id: "member-3", name: "Team Member 03", photo: PLACEHOLDER_PHOTO },
  { id: "member-4", name: "Team Member 04", photo: PLACEHOLDER_PHOTO },
  { id: "member-5", name: "Team Member 05", photo: PLACEHOLDER_PHOTO },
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
