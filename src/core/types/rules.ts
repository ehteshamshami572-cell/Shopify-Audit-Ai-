import { StoreAuditData } from "./analysis";

export type RuleCategory = "performance" | "seo" | "accessibility" | "cro" | "shopify";
export type Severity = "high" | "medium" | "low";
export type Impact = "high" | "medium" | "low";
export type Difficulty = "easy" | "medium" | "hard";

export interface AuditRule {
  id: string;
  category: RuleCategory;
  severity: Severity;
  impact: Impact;
  difficulty: Difficulty;
  estimatedGain: string;
  title: string;
  merchantDescription: string;
  developerDescription: string;
  condition: (data: StoreAuditData) => boolean;
}

export interface AuditIssue {
  id: string;
  ruleId: string;
  category: RuleCategory;
  severity: Severity;
  title: string;
  description: string;
  details: Record<string, unknown>;
}

export interface AuditRecommendation {
  id: string;
  ruleId: string;
  category: RuleCategory;
  severity: Severity;
  title: string;
  impact: Impact;
  difficulty: Difficulty;
  estimatedGain: string;
  merchantDescription: string;
  developerDescription: string;
  status: "open" | "in_progress" | "resolved";
}
