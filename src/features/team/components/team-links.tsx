import { getTranslations } from "next-intl/server";
import type { TeamLink, TeamLinkKind } from "@/content/team";
import { SocialIcon } from "@/components/ui/social-icon";

interface TeamLinksProps {
  links: readonly TeamLink[];
  /** The person's name, so each link reads "GitHub — Name" to assistive tech. */
  name: string;
}

/** Network names are brand names and stay untranslated; only "website" is localised. */
const BRAND_LABEL: Record<Exclude<TeamLinkKind, "website">, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  telegram: "Telegram",
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
};

/** Outbound profile links under a bio. Renders nothing for a person without any. */
export async function TeamLinks({ links, name }: TeamLinksProps) {
  if (links.length === 0) return null;
  const t = await getTranslations("Team");

  return (
    <ul className="mt-8 flex flex-wrap gap-3">
      {links.map((link) => {
        const label = link.kind === "website" ? t("website") : BRAND_LABEL[link.kind];
        return (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} — ${name} (${t("newTab")})`}
              className="group inline-flex h-10 items-center gap-2.5 rounded-full border border-paper/25 pr-5 pl-4 text-sm font-medium text-paper transition-colors duration-300 hover:border-paper hover:bg-paper/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              <SocialIcon
                kind={link.kind}
                className="h-4 w-4 shrink-0 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
              />
              {label}
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
