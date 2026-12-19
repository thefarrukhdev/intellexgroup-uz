/**
 * `/llms.txt` and `/llms-full.txt` (https://llmstxt.org): the site as plain Markdown for AI
 * assistants. Generated from the same catalogue and content the pages render, so it cannot
 * drift from them. English, with links to every language.
 */
import en from "@/messages/en.json";
import { COMPANY, SITE_URL } from "@/config/site";
import { PROCESS_STEP_IDS } from "@/content/process";
import { SERVICES } from "@/content/services";
import { TEAM } from "@/content/team";
import { VENTURES } from "@/content/ventures";
import { localizedUrl } from "@/lib/seo";

const url = (path = "") => localizedUrl("en", path);

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");

const header = () => `# ${COMPANY.brandName} (Intellex Group)

> ${en.Metadata.description}

${en.About.p1}`;

const facts = () =>
  list([
    `Legal name: ${COMPANY.legalName} (${COMPANY.legalShort})`,
    `Taxpayer ID (STIR): ${COMPANY.tin}`,
    `Founded: ${COMPANY.founded}, Samarkand, Uzbekistan`,
    `Website: ${SITE_URL} (languages: Uzbek /uz, Russian /ru, English /en)`,
    `Email: ${COMPANY.email.display}`,
    `Phone: ${COMPANY.phone.display}`,
    `Telegram: ${COMPANY.telegram.href}`,
    `Instagram: ${COMPANY.instagram.href}`,
  ]);

export function llmsIndex(): string {
  return `${header()}

## Key facts

${facts()}

## Services

${list(
  SERVICES.map(({ id }) => {
    const item = en.Services.items[id];
    return `${item.title}: ${item.desc} Typical timeline: ${item.timeline}.`;
  }),
)}

## Own products

${list(
  VENTURES.map(
    ({ id, name, url: live }) =>
      `[${name}](${live}): ${en.Work.items[id].tagline} [Case study](${url(`/work/${id}`)})`,
  ),
)}

## Team

${list(TEAM.map(({ id, name }) => `[${name}](${url(`/team/${id}`)}): ${en.Team.members[id].role}`))}

## More

${list([
  `[Full text of this site](${SITE_URL}/llms-full.txt)`,
  `[Frequently asked questions](${url("/faq")})`,
  `[Privacy policy](${url("/privacy")})`,
  `[Terms of use](${url("/terms")})`,
])}
`;
}

export function llmsFull(): string {
  const services = SERVICES.map(({ id, stack }) => {
    const item = en.Services.items[id];
    return `### ${item.title}

${item.desc}

- Typical timeline: ${item.timeline}
- Stack: ${stack}
${list(item.deliverables)}`;
  });

  const steps = PROCESS_STEP_IDS.map((id, index) => {
    const step = en.Process.steps[id];
    return `### ${index + 1}. ${step.title} (${step.duration})

${step.summary}

${list([...step.points, `Result: ${step.deliverable}`])}`;
  });

  const products = VENTURES.map(({ id, name, url: live, stack }) => {
    const item = en.Work.items[id];
    return `### ${name}: ${item.category}

${item.tagline}

- Live: ${live}
- Stack: ${stack}
- Scope: ${item.scope}
- Role: ${item.role}

Problem: ${item.challenge}

Approach: ${item.approach}

${list(item.features.map((feature) => `${feature.title}: ${feature.body}`))}`;
  });

  const people = TEAM.map(({ id, name, links }) => {
    const member = en.Team.members[id];
    return `### ${name}: ${member.role}

${member.bio}

${list([`Profile: ${url(`/team/${id}`)}`, ...links.map((link) => link.href)])}`;
  });

  return `${header()}

${en.About.p2}

## Key facts

${facts()}

## Services

${services.join("\n\n")}

## How a project runs

${steps.join("\n\n")}

## Own products

${products.join("\n\n")}

## Team

${people.join("\n\n")}

## Frequently asked questions

${en.LegalPages.faq.items.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n")}
`;
}
