import { AuditIssue, RuleCategory } from "@/core/types/rules";

export interface CategoryScores {
  performance: number;
  seo: number;
  accessibility: number;
  cro: number;
  shopify: number;
  overall: number;
}

export class ScoringEngine {
  private static WEIGHTS: Record<Exclude<RuleCategory, "overall">, number> = {
    performance: 0.25,
    cro: 0.30,
    seo: 0.20,
    accessibility: 0.15,
    shopify: 0.10,
  };

  private static DEDUCTIONS = {
    high: 15,
    medium: 7,
    low: 3,
  };

  public calculate(issues: AuditIssue[]): CategoryScores {
    const categories: Exclude<RuleCategory, "overall">[] = [
      "performance",
      "seo",
      "accessibility",
      "cro",
      "shopify",
    ];

    // Initialize all scores to 100
    const scores: CategoryScores = {
      performance: 100,
      seo: 100,
      accessibility: 100,
      cro: 100,
      shopify: 100,
      overall: 100,
    };

    // Deduct points for each category
    categories.forEach((cat) => {
      const catIssues = issues.filter((issue) => issue.category === cat);
      let deductionTotal = 0;

      catIssues.forEach((issue) => {
        deductionTotal += ScoringEngine.DEDUCTIONS[issue.severity] || 0;
      });

      scores[cat] = Math.max(0, 100 - deductionTotal);
    });

    // Calculate weighted overall score
    let weightedSum = 0;
    let weightSum = 0;

    categories.forEach((cat) => {
      const weight = ScoringEngine.WEIGHTS[cat];
      weightedSum += scores[cat] * weight;
      weightSum += weight;
    });

    scores.overall = Math.round(weightedSum / weightSum);

    return scores;
  }
}
