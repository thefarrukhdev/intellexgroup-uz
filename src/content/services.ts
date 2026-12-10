export const SERVICE_IDS = ["web", "mobile", "bot", "crm", "erp", "automation"] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

interface Service {
  id: ServiceId;
  /** Technology names: not translated. */
  stack: string;
}

export const SERVICES: readonly Service[] = [
  {
    id: "web",
    stack: "Next.js · TypeScript · PostgreSQL · Redis",
  },
  {
    id: "mobile",
    stack: "React Native · Expo · Maps · Push / FCM",
  },
  {
    id: "bot",
    stack: "Telegram Bot API · WebApp SDK · Payme / Click",
  },
  {
    id: "crm",
    stack: "NestJS · RBAC · Webhooks · Analytics",
  },
  {
    id: "erp",
    stack: "PostgreSQL Ledger · FastAPI · 1C Sync",
  },
  {
    id: "automation",
    stack: "REST / GraphQL · Soliq OFD · Bank APIs",
  },
];
