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
  founded: 2024,
  phoneDisplay: "+998 90 449 08 93",
  phoneHref: "tel:+998904490893",
  email: "info@intellexgroup.uz",
  emailHref: "mailto:info@intellexgroup.uz",
  socials: {
    telegram: "https://t.me/intellex_group",
    instagram: "https://www.instagram.com/intellexgroup.uz/",
  },
} as const;

export const INTEGRATIONS = [
  "Next.js",
  "NestJS",
  "FastAPI",
  "PostgreSQL",
  "Uzum Bank",
  "Payme",
  "Click",
  "Soliq OFD",
  "1C Enterprise",
  "Telegram Mini Apps",
] as const;

export type IntegrationGroupId =
  | "platform"
  | "payments"
  | "fiscal"
  | "enterprise"
  | "channels";

export const INTEGRATION_GROUPS: readonly {
  id: IntegrationGroupId;
  items: readonly string[];
}[] = [
  { id: "platform", items: ["Next.js", "NestJS", "FastAPI", "PostgreSQL"] },
  { id: "payments", items: ["Payme", "Click", "Uzum Bank"] },
  { id: "fiscal", items: ["Soliq OFD"] },
  { id: "enterprise", items: ["1C Enterprise"] },
  { id: "channels", items: ["Telegram Mini Apps"] },
] as const;

export const PROCESS_STEPS = [
  { id: "discovery", code: "01" },
  { id: "design", code: "02" },
  { id: "engineering", code: "03" },
  { id: "launch", code: "04" },
] as const;

export type ProcessStepId = (typeof PROCESS_STEPS)[number]["id"];

export interface CompanyMetric {
  id: "platforms" | "payments" | "regions" | "contract";
  value: number;
  suffix: string;
}

export const COMPANY_METRICS: readonly CompanyMetric[] = [
  { id: "platforms", value: 2, suffix: "" },
  { id: "payments", value: 4, suffix: "+" },
  { id: "regions", value: 13, suffix: "" },
  { id: "contract", value: 100, suffix: "%" },
] as const;

export interface ServiceItem {
  id: Exclude<ServiceTopic, "partnership">;
  code: string;
  stack: string;
  endpoint: string;
}

export const SERVICES = [
  {
    id: "web",
    code: "01",
    stack: "Next.js · TypeScript · PostgreSQL · Redis",
    endpoint: "GET /api/v1/platform/health  · 200 OK · 18ms",
  },
  {
    id: "mobile",
    code: "02",
    stack: "React Native · Expo · Maps · Push / FCM",
    endpoint: "POST /api/v1/mobile/session  · JWT + Push OK",
  },
  {
    id: "bot",
    code: "03",
    stack: "Telegram Bot API · WebApp SDK · Payme / Click",
    endpoint: "POST /bot/webapp/checkout  · Invoice #9042",
  },
  {
    id: "crm",
    code: "04",
    stack: "NestJS · RBAC · Webhooks · Analytics",
    endpoint: "PATCH /crm/pipeline/lead-418  · Assigned",
  },
  {
    id: "erp",
    code: "05",
    stack: "PostgreSQL Ledger · FastAPI · 1C Sync",
    endpoint: "POST /erp/warehouse/transfer  · 1C Synced",
  },
  {
    id: "automation",
    code: "06",
    stack: "REST / GraphQL · Soliq OFD · Bank APIs",
    endpoint: "POST /ofd/fiscal/receipt  · Verified #UZ4821",
  },
] as const satisfies readonly ServiceItem[];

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

export const VENTURE_IDS = ["safaar", "baito"] as const;

export function isVentureId(value: string): value is VentureProduct["id"] {
  return (VENTURE_IDS as readonly string[]).includes(value);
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
