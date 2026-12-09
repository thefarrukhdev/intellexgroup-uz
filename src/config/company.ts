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
  foundedYear: 2024,
} as const;

export interface ServiceItem {
  id: Exclude<ServiceTopic, "partnership">;
  code: string;
  tags: readonly string[];
}

export const SERVICES: readonly ServiceItem[] = [
  {
    id: "web",
    code: "01",
    tags: ["Next.js", "React 19", "TypeScript", "SEO"],
  },
  {
    id: "mobile",
    code: "02",
    tags: ["iOS", "Android", "React Native", "Push / Maps"],
  },
  {
    id: "bot",
    code: "03",
    tags: ["Telegram Mini Apps", "Payme / Click / Uzum", "Webhooks"],
  },
  {
    id: "crm",
    code: "04",
    tags: ["Sales Pipeline", "Role Access", "Analytics"],
  },
  {
    id: "erp",
    code: "05",
    tags: ["Inventory", "Finance & Billing", "Audit Logs"],
  },
  {
    id: "automation",
    code: "06",
    tags: ["FastAPI / NestJS", "1C / Bank APIs", "AI Workflows"],
  },
] as const;

export interface VentureScreen {
  key: string;
  src: string;
}

export interface VentureProduct {
  id: "safaar" | "baito";
  code: string;
  name: string;
  url: string;
  domainLabel: string;
  stack: readonly string[];
  screens: readonly [VentureScreen, VentureScreen];
}

export const VENTURES: readonly VentureProduct[] = [
  {
    id: "safaar",
    code: "01",
    name: "Safaar",
    url: "https://www.safaar.uz/",
    domainLabel: "safaar.uz",
    stack: ["Next.js 15", "NestJS", "PostgreSQL", "Uzum · Payme · Click"],
    screens: [
      { key: "home", src: "/images/safaar-main.jpg" },
      { key: "catalog", src: "/images/safaar-hotels.jpg" },
    ],
  },
  {
    id: "baito",
    code: "02",
    name: "Baito",
    url: "https://baito.uz/",
    domainLabel: "baito.uz",
    stack: ["React 19", "FastAPI", "PostgreSQL", "Leaflet / OpenStreetMap"],
    screens: [
      { key: "home", src: "/images/baito-main.jpeg" },
      { key: "map", src: "/images/baito-map.jpeg" },
    ],
  },
] as const;

export const PROCESS_STEPS = [
  { id: "discovery", number: "01" },
  { id: "architecture", number: "02" },
  { id: "engineering", number: "03" },
  { id: "launch", number: "04" },
] as const;

export const INFRASTRUCTURE_STACK = [
  { label: "Payments & Fiscal", value: "Uzum Checkout · Payme · Click · Humo/Uzcard" },
  { label: "Frontend", value: "Next.js 15/16 · React 19 · TypeScript" },
  { label: "Backend & Data", value: "NestJS · Python FastAPI · PostgreSQL · Redis" },
  { label: "Maps & Ops", value: "Leaflet · OpenStreetMap · Docker · CI/CD" },
] as const;
