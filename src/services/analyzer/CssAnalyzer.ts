import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { CssAnalyzerResult, CssAsset } from "@/core/types/analysis";

export class CssAnalyzer {
  public analyze(crawlResult: CrawlResult, $: CheerioAPI): CssAnalyzerResult {
    const stylesheets: CssAsset[] = [];
    let inlineCssCount = 0;
    let totalSize = 0;

    // 1. Analyze external stylesheets in markup
    $('link[rel="stylesheet"]').each((_, element) => {
      const el = $(element);
      const src = el.attr("href") || "";
      const isBlocking = !el.attr("media") || el.attr("media") === "all";

      // Match with sizes captured by crawler if available
      const networkMatch = crawlResult.networkRequests.find(
        (req) => req.resourceType === "stylesheet" && req.url.includes(src.split("?")[0])
      );
      const sizeBytes = networkMatch ? networkMatch.sizeBytes : 25000; // 25KB default fallback

      totalSize += sizeBytes;
      stylesheets.push({
        src,
        sizeBytes,
        isInline: false,
        isBlocking,
      });
    });

    // 2. Count inline style tags
    $("style").each((_, element) => {
      inlineCssCount++;
      const cssContent = $(element).text();
      const sizeBytes = Buffer.byteLength(cssContent, "utf8");
      totalSize += sizeBytes;
      stylesheets.push({
        src: null,
        sizeBytes,
        isInline: true,
        isBlocking: false,
      });
    });

    const totalStylesheets = stylesheets.length;
    const blockingCssCount = stylesheets.filter((sheet) => sheet.isBlocking).length;

    // Check for duplicate stylesheet imports
    const seenUrls = new Set<string>();
    const duplicateSelectors: string[] = [];
    stylesheets.forEach((sheet) => {
      if (sheet.src) {
        if (seenUrls.has(sheet.src)) {
          duplicateSelectors.push(sheet.src);
        } else {
          seenUrls.add(sheet.src);
        }
      }
    });

    return {
      stylesheets,
      totalStylesheets,
      totalSize,
      inlineCssCount,
      blockingCssCount,
      duplicateSelectors,
    };
  }
}
