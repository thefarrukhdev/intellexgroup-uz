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

export interface StatItem {
  id: "projects" | "clients" | "years" | "experts";
  value: number;
  suffix: string;
}

export const STATS: readonly StatItem[] = [
  { id: "projects", value: 10, suffix: "+" },
  { id: "clients", value: 5, suffix: "+" },
  { id: "years", value: 2, suffix: "+" },
  { id: "experts", value: 15, suffix: "+" },
] as const;

export interface ServiceItem {
  id: Exclude<ServiceTopic, "partnership">;
  iconName:
    | "Globe"
    | "Smartphone"
    | "Bot"
    | "Users"
    | "Briefcase"
    | "Workflow";
  tags: readonly string[];
}

export const SERVICES: readonly ServiceItem[] = [
  { id: "web", iconName: "Globe", tags: ["Next.js", "TypeScript", "SEO"] },
  {
    id: "mobile",
    iconName: "Smartphone",
    tags: ["iOS", "Android", "React Native"],
  },
  { id: "bot", iconName: "Bot", tags: ["Payments", "Mini Apps", "CRM"] },
  { id: "crm", iconName: "Users", tags: ["Sales", "Analytics", "Roles"] },
  { id: "erp", iconName: "Briefcase", tags: ["Finance", "Stock", "Audit"] },
  {
    id: "automation",
    iconName: "Workflow",
    tags: ["AI Agents", "APIs", "Webhooks"],
  },
] as const;

export interface VentureProduct {
  id: "safaar" | "baito";
  name: string;
  url: string;
  domainLabel: string;
  stack: readonly string[];
  accentColor: string;
  image?: string;
}

export const VENTURES: readonly VentureProduct[] = [
  {
    id: "safaar",
    name: "Safaar",
    url: "https://www.safaar.uz/",
    domainLabel: "safaar.uz",
    stack: ["Next.js 15", "NestJS", "PostgreSQL", "Uzum / Payme / Click"],
    accentColor: "#065bf8",
    image: "/images/safaar-main.jpg",
  },
  {
    id: "baito",
    name: "Baito",
    url: "https://baito.uz/",
    domainLabel: "baito.uz",
    stack: ["React", "TypeScript", "Geo-Map", "Gemini AI"],
    accentColor: "#4f39f6",
  },
] as const;

export const PROCESS_STEPS = [
  { id: "discovery", number: "01" },
  { id: "architecture", number: "02" },
  { id: "engineering", number: "03" },
  { id: "launch", number: "04" },
] as const;

export const ECOSYSTEM_PILLARS = [
  { id: "fintech", label: "Uzum · Payme · Click · Humo/Uzcard" },
  { id: "frontend", label: "Next.js 15 · React 19 · TypeScript" },
  { id: "backend", label: "NestJS · PostgreSQL · Node.js" },
  { id: "ai", label: "AI Workflows · Automation · Bots" },
] as const;
