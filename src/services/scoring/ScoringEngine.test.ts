import { describe, it, expect } from "vitest";
import { ScoringEngine } from "./ScoringEngine";
import { AuditIssue } from "@/core/types/rules";

describe("ScoringEngine", () => {
  it("should calculate perfect scores (100) when there are no issues", () => {
    const engine = new ScoringEngine();
    const result = engine.calculate([]);

    expect(result.performance).toBe(100);
    expect(result.seo).toBe(100);
    expect(result.accessibility).toBe(100);
    expect(result.cro).toBe(100);
    expect(result.shopify).toBe(100);
    expect(result.overall).toBe(100);
  });

  it("should calculate correct deductions based on issue severity weights", () => {
    const engine = new ScoringEngine();
    const mockIssues: AuditIssue[] = [
      // Performance issues: 1 high (-15), 1 medium (-7), 1 low (-3) -> total deductions: 25 -> score: 75
      {
        id: "issue1",
        ruleId: "PERF_01",
        category: "performance",
        severity: "high",
        title: "Large JS Bundle",
        description: "",
        details: {},
      },
      {
        id: "issue2",
        ruleId: "PERF_04",
        category: "performance",
        severity: "medium",
        title: "Missing Dimensions",
        description: "",
        details: {},
      },
      {
        id: "issue3",
        ruleId: "PERF_07",
        category: "performance",
        severity: "low",
        title: "Fonts display swap",
        description: "",
        details: {},
      },
      // SEO issues: 1 medium (-7) -> score: 93
      {
        id: "issue4",
        ruleId: "SEO_02",
        category: "seo",
        severity: "medium",
        title: "Meta Description",
        description: "",
        details: {},
      },
    ];

    const result = engine.calculate(mockIssues);

    expect(result.performance).toBe(75);
    expect(result.seo).toBe(93);
    expect(result.accessibility).toBe(100);
    expect(result.cro).toBe(100);
    expect(result.shopify).toBe(100);

    // Weighted Overall Score Formula:
    // Performance: 75 * 0.25 = 18.75
    // CRO: 100 * 0.30 = 30.00
    // SEO: 93 * 0.20 = 18.6
    // Accessibility: 100 * 0.15 = 15.00
    // Shopify: 100 * 0.10 = 10.00
    // Sum = 92.35 -> round to 92
    expect(result.overall).toBe(92);
  });
});
