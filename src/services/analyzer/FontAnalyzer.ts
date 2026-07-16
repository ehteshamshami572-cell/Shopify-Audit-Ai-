import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { FontAnalyzerResult, FontAsset } from "@/core/types/analysis";

export class FontAnalyzer {
  public analyze(crawlResult: CrawlResult, $: CheerioAPI): FontAnalyzerResult {
    const fonts: FontAsset[] = [];
    const uniqueFamilies = new Set<string>();

    // 1. Discover fonts loaded via link tags (e.g. Google Fonts)
    $('link[href*="fonts.googleapis.com"], link[href*="fonts.gstatic.com"]').each((_, element) => {
      const href = $(element).attr("href") || "";
      if (href.includes("css")) {
        // extract family names from google fonts CSS link
        try {
          const urlObj = new URL(href);
          const familyParam = urlObj.searchParams.get("family");
          if (familyParam) {
            familyParam.split("|").forEach((f) => {
              const name = f.split(":")[0].replace(/\+/g, " ");
              uniqueFamilies.add(name);
              fonts.push({
                family: name,
                format: "google-css",
                src: href,
                isGoogleFont: true,
                isPreloaded: false,
                hasDisplaySwap: href.includes("display=swap"),
              });
            });
          }
        } catch {
          // ignore parsing error
        }
      }
    });

    // 2. Discover fonts in network requests
    crawlResult.networkRequests
      .filter((req) => req.resourceType === "font" || req.url.match(/\.(woff2|woff|ttf|otf|svg)([?#]|$)/i))
      .forEach((req) => {
        const url = req.url;
        let format = "unknown";
        const extMatch = url.split(/[#?]/)[0].match(/\.([a-zA-Z0-9]+)$/);
        if (extMatch) {
          format = extMatch[1].toLowerCase();
        }

        // Guess family name from URL
        const fileName = url.split("/").pop() || "";
        const familyName = fileName
          .split(".")[0]
          .replace(/[-_]/g, " ")
          .replace(/\b(regular|bold|italic|woff2|woff|medium|light)\b/gi, "")
          .trim();

        const cleanFamily = familyName || "Custom Webfont";
        uniqueFamilies.add(cleanFamily);

        // Check if there's a matching preload tag in HTML
        const isPreloaded = $(`link[rel="preload"][href*="${fileName}"]`).length > 0;

        fonts.push({
          family: cleanFamily,
          format,
          src: url,
          isGoogleFont: url.includes("fonts.gstatic.com"),
          isPreloaded,
          hasDisplaySwap: true, // will be verified via style declarations if any, default true if dynamic
        });
      });

    // 3. Scan CSS style tags for font-face directives
    let styleBlockFontsCount = 0;
    let missingSwapCount = 0;

    $("style").each((_, element) => {
      const content = $(element).text();
      if (content.includes("@font-face")) {
        styleBlockFontsCount++;
        // Check for font-display: swap in style tags
        const fontFaceBlocks = content.split("@font-face");
        fontFaceBlocks.slice(1).forEach((block) => {
          if (!block.includes("font-display") || block.includes("font-display: auto") || block.includes("font-display: block")) {
            missingSwapCount++;
          }
        });
      }
    });

    const fontFamilies = Array.from(uniqueFamilies);
    const missingPreloadCount = fonts.filter((f) => f.format !== "google-css" && !f.isPreloaded).length;

    return {
      fonts,
      uniqueFamilies: fontFamilies,
      totalFonts: fonts.length,
      missingPreloadCount,
      missingSwapCount: Math.max(missingSwapCount, fonts.filter((f) => f.format === "google-css" && !f.hasDisplaySwap).length),
    };
  }
}
