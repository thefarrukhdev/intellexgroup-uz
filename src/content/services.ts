export const SERVICE_IDS = ["web", "mobile", "bot", "crm", "erp", "automation"] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

interface Service {
  id: ServiceId;
  /** Technology names: not translated. */
  stack: string;
  /** Illustrative request line shown in the expanded row. */
  endpoint: string;
}

export const SERVICES: readonly Service[] = [
  {
    id: "web",
    stack: "Next.js · TypeScript · PostgreSQL · Redis",
    endpoint: "GET /api/v1/platform/health · 200 OK · 18ms",
  },
  {
    id: "mobile",
    stack: "React Native · Expo · Maps · Push / FCM",
    endpoint: "POST /api/v1/mobile/session · JWT + Push OK",
  },
  {
    id: "bot",
    stack: "Telegram Bot API · WebApp SDK · Payme / Click",
    endpoint: "POST /bot/webapp/checkout · Invoice #9042",
  },
  {
    id: "crm",
    stack: "NestJS · RBAC · Webhooks · Analytics",
    endpoint: "PATCH /crm/pipeline/lead-418 · Assigned",
  },
  {
    id: "erp",
    stack: "PostgreSQL Ledger · FastAPI · 1C Sync",
    endpoint: "POST /erp/warehouse/transfer · 1C Synced",
  },
  {
    id: "automation",
    stack: "REST / GraphQL · Soliq OFD · Bank APIs",
    endpoint: "POST /ofd/fiscal/receipt · Verified #UZ4821",
  },
];
