import type { ServiceTopic } from "@/lib/contact-schema";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://www.intellexgroup.uz";

export const COMPANY = {
  brandName: "INTELLEX",
  brandSub: "GROUP",
  legalName: '"INTELLEX GROUP" MAS\'ULIYATI CHEKLANGAN JAMIYATI',
  legalShort: "INTELLEX GROUP MChJ",
  tin: "312 932 219",
  legalAddress:
    "Samarqand viloyati, Samarqand tumani, Pulimugob MFY, Umar Hayyom ko'chasi, 412-uy",
  city: "Samarqand, O'zbekiston",
  phoneDisplay: "+998 90 449 08 93",
  phoneHref: "tel:+998904490893",
  email: "info@intellexgroup.uz",
  emailHref: "mailto:info@intellexgroup.uz",
  socials: {
    telegram: "https://t.me/intellex_group",
    instagram: "https://www.instagram.com/intellexgroup.uz/",
  },
} as const;

export interface ServiceItem {
  id: Exclude<ServiceTopic, "partnership">;
}

export const SERVICES: readonly ServiceItem[] = [
  { id: "web" },
  { id: "mobile" },
  { id: "bot" },
  { id: "crm" },
  { id: "erp" },
  { id: "automation" },
] as const;

export interface VentureScreen {
  key: string;
  src: string;
}

export interface VentureProduct {
  id: "safaar" | "baito";
  name: string;
  url: string;
  domainLabel: string;
  screens: readonly [VentureScreen, VentureScreen];
}

export const VENTURES: readonly VentureProduct[] = [
  {
    id: "safaar",
    name: "Safaar",
    url: "https://www.safaar.uz/",
    domainLabel: "safaar.uz",
    screens: [
      { key: "home", src: "/images/safaar-main.jpg" },
      { key: "catalog", src: "/images/safaar-hotels.jpg" },
    ],
  },
  {
    id: "baito",
    name: "Baito",
    url: "https://baito.uz/",
    domainLabel: "baito.uz",
    screens: [
      { key: "home", src: "/images/baito-main.jpeg" },
      { key: "map", src: "/images/baito-map.jpeg" },
    ],
  },
] as const;
