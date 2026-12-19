/**
 * schema.org descriptions of what each page is about, for search engines and AI assistants.
 * Entities are linked through stable `@id`s, so a product or a person on one page resolves to
 * the same organisation as everywhere else. State only what the site itself shows: no
 * ratings, prices or counts that are not published.
 */
import { routing, type AppLocale } from "@/i18n/routing";
import { COMPANY, SITE_URL } from "@/config/site";
import type { TeamMember } from "@/content/team";
import { localizedUrl } from "@/lib/seo";

const CONTEXT = "https://schema.org";
const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const LOGO_PATH = "/images/logo-intellex.png";

const organizationRef = { "@id": ORGANIZATION_ID } as const;

/** Stable identity of a person across locales. */
const personId = (id: string) => `${SITE_URL}/#person-${id}`;

const absolute = (path: string) => `${SITE_URL}${path}`;

interface SiteGraphInput {
  locale: AppLocale;
  description: string;
  team: readonly TeamMember[];
}

/** The company and its website; rendered on every page. */
export function siteJsonLd({ locale, description, team }: SiteGraphInput) {
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: COMPANY.brandName,
        alternateName: ["Intellex Group", COMPANY.legalShort],
        legalName: COMPANY.legalName,
        description,
        url: SITE_URL,
        logo: absolute(LOGO_PATH),
        email: COMPANY.email.display,
        telephone: COMPANY.phone.display,
        taxID: COMPANY.tin.replace(/\s+/g, ""),
        foundingDate: String(COMPANY.founded),
        address: {
          "@type": "PostalAddress",
          addressRegion: "Samarkand",
          addressLocality: "Samarkand",
          addressCountry: "UZ",
        },
        areaServed: { "@type": "Country", name: "Uzbekistan" },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          email: COMPANY.email.display,
          telephone: COMPANY.phone.display,
          availableLanguage: [...routing.locales],
        },
        employee: team.map((member) => ({
          "@type": "Person",
          "@id": personId(member.id),
          name: member.name,
          url: localizedUrl(locale, `/team/${member.id}`),
        })),
        sameAs: [COMPANY.telegram.href, COMPANY.instagram.href],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: COMPANY.brandName,
        inLanguage: [...routing.locales],
        publisher: organizationRef,
      },
    ],
  };
}

interface ServiceInput {
  name: string;
  description: string;
}

export function servicesJsonLd(services: readonly ServiceInput[]) {
  return {
    "@context": CONTEXT,
    "@graph": services.map(({ name, description }) => ({
      "@type": "Service",
      name,
      description,
      provider: organizationRef,
      areaServed: { "@type": "Country", name: "Uzbekistan" },
    })),
  };
}

interface Crumb {
  name: string;
  url: string;
}

function breadcrumbs(crumbs: readonly Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ name, url }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: url,
    })),
  };
}

interface ProfileInput {
  locale: AppLocale;
  member: TeamMember;
  role: string;
  bio: string;
  /** Translated name of the team section, for the breadcrumb. */
  teamLabel: string;
}

export function profileJsonLd({ locale, member, role, bio, teamLabel }: ProfileInput) {
  const url = localizedUrl(locale, `/team/${member.id}`);
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "ProfilePage",
        url,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: {
          "@type": "Person",
          "@id": personId(member.id),
          name: member.name,
          jobTitle: role,
          description: bio,
          image: absolute(member.photo),
          url,
          worksFor: organizationRef,
          sameAs: member.links.map((link) => link.href),
        },
      },
      breadcrumbs([
        { name: COMPANY.brandName, url: localizedUrl(locale) },
        { name: teamLabel, url: `${localizedUrl(locale)}#team` },
        { name: member.name, url },
      ]),
    ],
  };
}

interface ProductInput {
  locale: AppLocale;
  id: string;
  name: string;
  /** The live product, not the case study. */
  productUrl: string;
  category: "TravelApplication" | "BusinessApplication";
  description: string;
  features: readonly string[];
  screenshots: readonly string[];
  /** Translated name of the work section, for the breadcrumb. */
  workLabel: string;
}

export function productJsonLd(input: ProductInput) {
  const { locale, id, name, productUrl, category, description, features } = input;
  const url = localizedUrl(locale, `/work/${id}`);
  return {
    "@context": CONTEXT,
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#product-${id}`,
        name,
        url: productUrl,
        description,
        applicationCategory: category,
        operatingSystem: "Web",
        featureList: [...features],
        screenshot: input.screenshots.map(absolute),
        creator: organizationRef,
        mainEntityOfPage: url,
      },
      breadcrumbs([
        { name: COMPANY.brandName, url: localizedUrl(locale) },
        { name: input.workLabel, url: `${localizedUrl(locale)}#work` },
        { name, url },
      ]),
    ],
  };
}

interface Question {
  q: string;
  a: string;
}

export function faqJsonLd(locale: AppLocale, questions: readonly Question[]) {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    url: localizedUrl(locale, "/faq"),
    inLanguage: locale,
    mainEntity: questions.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
