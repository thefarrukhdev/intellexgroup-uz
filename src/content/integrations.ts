export type IntegrationGroupId = "platform" | "payments" | "fiscal" | "enterprise" | "channels";

interface IntegrationGroup {
  id: IntegrationGroupId;
  items: readonly string[];
}

export const INTEGRATION_GROUPS: readonly IntegrationGroup[] = [
  { id: "platform", items: ["Next.js", "NestJS", "FastAPI", "PostgreSQL"] },
  { id: "payments", items: ["Payme", "Click", "Uzum Bank"] },
  { id: "fiscal", items: ["Soliq OFD"] },
  { id: "enterprise", items: ["1C Enterprise"] },
  { id: "channels", items: ["Telegram Mini Apps"] },
];
