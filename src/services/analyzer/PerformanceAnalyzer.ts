import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { PerformanceAnalyzerResult } from "@/core/types/analysis";

export class PerformanceAnalyzer {
  public analyze(crawlResult: CrawlResult, _$: CheerioAPI): PerformanceAnalyzerResult {
    // 1. Calculate page size bytes by summing all intercepted requests size
    const totalPayloadBytes = crawlResult.networkRequests.reduce((acc, req) => acc + req.sizeBytes, 0);

    // If payload is empty (e.g. fallback Cheerio with failed sizes), estimate base sizes
    const baseHtmlSize = Buffer.byteLength(crawlResult.html, "utf8");
    const pageSizeBytes = totalPayloadBytes > 0 ? totalPayloadBytes : baseHtmlSize + 250000; // fallback default 250KB

    const requestCount = crawlResult.networkRequests.length > 0 ? crawlResult.networkRequests.length : 15; // default fallback request estimate

    return {
      pageSizeBytes,
      requestCount,
      ttfbMs: crawlResult.ttfbMs,
      domInteractiveMs: Math.max(Math.round(crawlResult.loadTimeMs * 0.7), 200), // Estimate interactive as 70% of load
      loadEventMs: crawlResult.loadTimeMs,
      domElementCount: crawlResult.domElementCount,
    };
  }
}
