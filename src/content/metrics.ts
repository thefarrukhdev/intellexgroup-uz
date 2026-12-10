export type CompanyMetricId = "platforms" | "payments" | "regions" | "contract";

interface CompanyMetric {
  id: CompanyMetricId;
  value: number;
  suffix: string;
}

export const COMPANY_METRICS: readonly CompanyMetric[] = [
  { id: "platforms", value: 2, suffix: "" },
  { id: "payments", value: 4, suffix: "+" },
  { id: "regions", value: 13, suffix: "" },
  { id: "contract", value: 100, suffix: "%" },
];
