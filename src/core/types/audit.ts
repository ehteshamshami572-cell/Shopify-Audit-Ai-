import { StoreAuditData } from "./analysis";
import { AuditIssue, AuditRecommendation } from "./rules";

export type AuditStatus = "pending" | "crawling" | "analyzing" | "scoring" | "completed" | "failed";

export interface PageData {
  url: string;
  pageType: "homepage" | "product" | "collection" | "cart" | "blog" | "contact" | "policy" | "other";
  title: string | null;
  loadTimeMs: number;
  pageSizeBytes: number;
}

export interface AuditReport {
  id: string;
  storeUrl: string;
  status: AuditStatus;
  scannedAt: string;
  scores: {
    overall: number;
    performance: number;
    seo: number;
    accessibility: number;
    cro: number;
    shopify: number;
  };
  issues: AuditIssue[];
  recommendations: AuditRecommendation[];
  pages: PageData[];
  rawAnalysis: StoreAuditData;
  errorMessage?: string;
}
