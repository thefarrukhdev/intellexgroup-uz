import { describe, expect, it } from "vitest";
import { COMPANY, SITE_URL } from "@/config/site";
import { TEAM } from "@/content/team";
import { faqJsonLd, productJsonLd, profileJsonLd, siteJsonLd } from "./structured-data";

const [organization, website] = siteJsonLd({ locale: "ru", description: "d", team: TEAM })[
  "@graph"
];
const member = TEAM[0]!;

describe("siteJsonLd", () => {
  it("describes the company at the canonical origin", () => {
    expect(organization).toMatchObject({
      "@type": "Organization",
      url: SITE_URL,
      legalName: COMPANY.legalName,
      taxID: "312932219",
    });
    expect(website).toMatchObject({
      "@type": "WebSite",
      publisher: { "@id": organization!["@id"] },
    });
  });

  it("links every team member to their profile in the page's language", () => {
    expect(organization).toHaveProperty("employee.length", TEAM.length);
    expect(organization).toHaveProperty("employee.0.url", `${SITE_URL}/ru/team/${member.id}`);
  });
});

describe("profileJsonLd", () => {
  const [page, crumbs] = profileJsonLd({
    locale: "en",
    member,
    role: "r",
    bio: "b",
    teamLabel: "Team",
  })["@graph"];

  it("ties the person to the company and their own profiles", () => {
    expect(page).toHaveProperty("mainEntity.worksFor.@id", organization!["@id"]);
    expect(page).toHaveProperty(
      "mainEntity.sameAs",
      member.links.map((link) => link.href),
    );
    expect(page).toHaveProperty("mainEntity.image", `${SITE_URL}${member.photo}`);
  });

  it("ends the breadcrumb on the page itself", () => {
    expect(crumbs).toHaveProperty("itemListElement.2.item", `${SITE_URL}/en/team/${member.id}`);
  });
});

describe("productJsonLd", () => {
  it("points at the live product and claims no rating or price", () => {
    const [product] = productJsonLd({
      locale: "uz",
      id: "safaar",
      name: "Safaar",
      productUrl: "https://www.safaar.uz/",
      category: "TravelApplication",
      description: "d",
      features: ["f"],
      screenshots: ["/images/a.jpg"],
      workLabel: "Ishlar",
    })["@graph"];
    expect(product).toMatchObject({
      url: "https://www.safaar.uz/",
      screenshot: [`${SITE_URL}/images/a.jpg`],
    });
    expect(product).not.toHaveProperty("aggregateRating");
    expect(product).not.toHaveProperty("offers");
  });
});

describe("faqJsonLd", () => {
  it("lists each question with its answer", () => {
    const data = faqJsonLd("uz", [{ q: "Q?", a: "A." }]);
    expect(data.mainEntity).toEqual([
      { "@type": "Question", name: "Q?", acceptedAnswer: { "@type": "Answer", text: "A." } },
    ]);
  });
});
