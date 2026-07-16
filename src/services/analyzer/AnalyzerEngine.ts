import * as cheerio from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { StoreAuditData } from "@/core/types/analysis";

// Import individual analyzers
import { ImageAnalyzer } from "./ImageAnalyzer";
import { CssAnalyzer } from "./CssAnalyzer";
import { JsAnalyzer } from "./JsAnalyzer";
import { FontAnalyzer } from "./FontAnalyzer";
import { SeoAnalyzer } from "./SeoAnalyzer";
import { AccessibilityAnalyzer } from "./AccessibilityAnalyzer";
import { PerformanceAnalyzer } from "./PerformanceAnalyzer";
import { NavigationAnalyzer } from "./NavigationAnalyzer";
import { ShopifyAnalyzer } from "./ShopifyAnalyzer";
import { CroAnalyzer } from "./CroAnalyzer";

export class AnalyzerEngine {
  private imageAnalyzer = new ImageAnalyzer();
  private cssAnalyzer = new CssAnalyzer();
  private jsAnalyzer = new JsAnalyzer();
  private fontAnalyzer = new FontAnalyzer();
  private seoAnalyzer = new SeoAnalyzer();
  private accessibilityAnalyzer = new AccessibilityAnalyzer();
  private performanceAnalyzer = new PerformanceAnalyzer();
  private navigationAnalyzer = new NavigationAnalyzer();
  private shopifyAnalyzer = new ShopifyAnalyzer();
  private croAnalyzer = new CroAnalyzer();

  public analyze(crawlResult: CrawlResult): StoreAuditData {
    // Load cheerio once for all analyzers
    const $ = cheerio.load(crawlResult.html);

    const imageAnalysis = this.imageAnalyzer.analyze(crawlResult, $);
    const cssAnalysis = this.cssAnalyzer.analyze(crawlResult, $);
    const jsAnalysis = this.jsAnalyzer.analyze(crawlResult, $);
    const fontAnalysis = this.fontAnalyzer.analyze(crawlResult, $);
    const seoAnalysis = this.seoAnalyzer.analyze(crawlResult, $);
    const accessibilityAnalysis = this.accessibilityAnalyzer.analyze(crawlResult, $);
    const performanceAnalysis = this.performanceAnalyzer.analyze(crawlResult, $);
    const navigationAnalysis = this.navigationAnalyzer.analyze(crawlResult, $);
    const shopifyAnalysis = this.shopifyAnalyzer.analyze(crawlResult, $);
    const croAnalysis = this.croAnalyzer.analyze(crawlResult, $);

    return {
      url: crawlResult.url,
      scannedAt: new Date().toISOString(),
      imageAnalysis,
      cssAnalysis,
      jsAnalysis,
      fontAnalysis,
      seoAnalysis,
      accessibilityAnalysis,
      performanceAnalysis,
      navigationAnalysis,
      shopifyAnalysis,
      croAnalysis,
    };
  }
}
