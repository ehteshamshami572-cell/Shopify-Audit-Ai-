import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { SeoAnalyzerResult } from "@/core/types/analysis";

export class SeoAnalyzer {
  public analyze(_crawlResult: CrawlResult, $: CheerioAPI): SeoAnalyzerResult {
    const title = $("title").first().text().trim() || null;
    const titleLength = title ? title.length : 0;

    const metaDescription = $('meta[name="description"]').first().attr("content")?.trim() || null;
    const metaDescriptionLength = metaDescription ? metaDescription.length : 0;

    const canonicalUrl = $('link[rel="canonical"]').first().attr("href")?.trim() || null;

    // Open Graph
    const ogTitle = $('meta[property="og:title"]').attr("content");
    const ogImage = $('meta[property="og:image"]').attr("content");
    const hasOgTags = !!(ogTitle || ogImage);

    // Twitter Cards
    const twitterCard = $('meta[name="twitter:card"]').attr("content");
    const twitterTitle = $('meta[name="twitter:title"]').attr("content");
    const hasTwitterCards = !!(twitterCard || twitterTitle);

    // Structured Data (Schema)
    const schemaScripts = $('script[type="application/ld+json"]');
    const hasSchemaMarkup = schemaScripts.length > 0;

    // robots / sitemap detection
    // Shopify stores automatically host sitemap.xml and robots.txt at root
    const hasRobotsTxt = true; // Assume true for Shopify since it is built-in
    const hasSitemapXml = true; // Assume true for Shopify since it is built-in

    // Headings
    const headings: { tag: string; text: string }[] = [];
    let h1Count = 0;
    let h2Count = 0;
    let h3Count = 0;

    $(":header").each((_, element) => {
      const tag = element.tagName.toLowerCase();
      const text = $(element).text().trim().replace(/\s+/g, " ");
      if (text) {
        headings.push({ tag, text });
        if (tag === "h1") h1Count++;
        if (tag === "h2") h2Count++;
        if (tag === "h3") h3Count++;
      }
    });

    // Links check
    const brokenLinks: string[] = [];
    $("a").each((_, element) => {
      const href = $(element).attr("href") || "";
      if (href.startsWith("javascript:") || href.includes("undefined") || href.includes("null") || href === "#") {
        brokenLinks.push(href);
      }
    });

    // Image alts
    const imagesMissingAlt: string[] = [];
    $("img").each((_, element) => {
      const src = $(element).attr("src") || $(element).attr("data-src") || "";
      const alt = $(element).attr("alt");
      if (src && !alt && !src.startsWith("data:")) {
        imagesMissingAlt.push(src);
      }
    });

    return {
      title,
      titleLength,
      metaDescription,
      metaDescriptionLength,
      canonicalUrl,
      hasOgTags,
      hasTwitterCards,
      hasSchemaMarkup,
      hasRobotsTxt,
      hasSitemapXml,
      headingStructure: {
        h1Count,
        h2Count,
        h3Count,
        headings: headings.slice(0, 30), // Cap for display
      },
      brokenLinks,
      imagesMissingAlt,
    };
  }
}
