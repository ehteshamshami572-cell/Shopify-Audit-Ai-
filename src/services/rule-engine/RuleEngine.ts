import { StoreAuditData } from "@/core/types/analysis";
import { AuditRule, AuditIssue, AuditRecommendation } from "@/core/types/rules";

// Import rule configurations
import { performanceRules } from "@/core/rules/performance.rules";
import { seoRules } from "@/core/rules/seo.rules";
import { accessibilityRules } from "@/core/rules/accessibility.rules";
import { croRules } from "@/core/rules/cro.rules";
import { shopifyRules } from "@/core/rules/shopify.rules";

export class RuleEngine {
  private allRules: AuditRule[] = [];

  constructor() {
    this.allRules = [
      ...performanceRules,
      ...seoRules,
      ...accessibilityRules,
      ...croRules,
      ...shopifyRules,
    ];
  }

  public evaluate(data: StoreAuditData): {
    issues: AuditIssue[];
    recommendations: AuditRecommendation[];
  } {
    const issues: AuditIssue[] = [];
    const recommendations: AuditRecommendation[] = [];

    this.allRules.forEach((rule) => {
      try {
        const isTriggered = rule.condition(data);

        if (isTriggered) {
          const issueId = `issue_${rule.id}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
          const recommendationId = `rec_${rule.id}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

          // 1. Create Detailed Issue
          issues.push({
            id: issueId,
            ruleId: rule.id,
            category: rule.category,
            severity: rule.severity,
            title: rule.title,
            description: rule.merchantDescription,
            details: this.extractIssueDetails(rule.id, data),
          });

          // 2. Create Actionable Recommendation
          recommendations.push({
            id: recommendationId,
            ruleId: rule.id,
            category: rule.category,
            severity: rule.severity,
            title: rule.title,
            impact: rule.impact,
            difficulty: rule.difficulty,
            estimatedGain: rule.estimatedGain,
            merchantDescription: rule.merchantDescription,
            developerDescription: rule.developerDescription,
            status: "open",
          });
        }
      } catch (err) {
        console.error(`Error evaluating rule ${rule.id}:`, err);
      }
    });

    return { issues, recommendations };
  }

  private extractIssueDetails(ruleId: string, data: StoreAuditData): Record<string, unknown> {
    // Return structured details for displaying in technical views
    switch (ruleId) {
      case "PERF_01":
        return {
          totalSizeKb: Math.round(data.jsAnalysis.totalSize / 1024),
          totalScriptsCount: data.jsAnalysis.totalScripts,
          thirdPartyCount: data.jsAnalysis.thirdPartyCount,
        };
      case "PERF_02":
        return {
          blockingCssCount: data.cssAnalysis.blockingCssCount,
          totalStylesheets: data.cssAnalysis.totalStylesheets,
        };
      case "PERF_03":
        return {
          pageSizeKb: Math.round(data.performanceAnalysis.pageSizeBytes / 1024),
          requestCount: data.performanceAnalysis.requestCount,
        };
      case "PERF_04":
        return {
          imagesMissingDimensionsCount: data.imageAnalysis.missingDimensionsCount,
        };
      case "PERF_05":
        return {
          imagesMissingSrcsetCount: data.imageAnalysis.nonResponsiveCount,
        };
      case "PERF_06":
        return {
          imagesMissingLazyCount: data.imageAnalysis.missingLazyCount,
        };
      case "SEO_01":
        return {
          title: data.seoAnalysis.title,
          length: data.seoAnalysis.titleLength,
        };
      case "SEO_02":
        return {
          description: data.seoAnalysis.metaDescription,
          length: data.seoAnalysis.metaDescriptionLength,
        };
      case "SEO_08":
        return {
          h1Count: data.seoAnalysis.headingStructure.h1Count,
        };
      case "SEO_09":
        return {
          missingAltCount: data.seoAnalysis.imagesMissingAlt.length,
          sampleUrls: data.seoAnalysis.imagesMissingAlt.slice(0, 5),
        };
      case "A11Y_01":
        return {
          missingAltCount: data.accessibilityAnalysis.missingAltCount,
        };
      case "A11Y_02":
        return {
          unlabeledInteractiveCount: data.accessibilityAnalysis.interactiveElementsWithoutLabels.length,
          samples: data.accessibilityAnalysis.interactiveElementsWithoutLabels.slice(0, 5),
        };
      default:
        return {};
    }
  }
}
