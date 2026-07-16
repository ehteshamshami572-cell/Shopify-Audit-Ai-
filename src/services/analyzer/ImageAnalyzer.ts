import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { ImageAnalyzerResult, ImageAsset } from "@/core/types/analysis";

export class ImageAnalyzer {
  public analyze(_crawlResult: CrawlResult, $: CheerioAPI): ImageAnalyzerResult {
    const images: ImageAsset[] = [];
    const srcMap = new Map<string, number>();
    const duplicateImages: string[] = [];
    const brokenImages: string[] = [];

    // Find all images
    $("img").each((index, element) => {
      const el = $(element);
      const src = el.attr("src") || el.attr("data-src") || "";
      const alt = el.attr("alt") ?? null;
      const srcset = el.attr("srcset") || el.attr("data-srcset") || "";
      const loading = el.attr("loading") || "";
      const widthAttr = el.attr("width");
      const heightAttr = el.attr("height");
      const className = el.attr("class") || "";
      const id = el.attr("id") || "";

      if (!src) {
        brokenImages.push(`Image #${index} (no source)`);
        return;
      }

      // Track duplicates
      const occurrences = srcMap.get(src) || 0;
      srcMap.set(src, occurrences + 1);
      if (occurrences === 1) {
        duplicateImages.push(src);
      }

      // Check format
      let format = "unknown";
      const extMatch = src.split(/[#?]/)[0].match(/\.([a-zA-Z0-9]+)$/);
      if (extMatch) {
        format = extMatch[1].toLowerCase();
      } else if (src.includes("cdn.shopify.com")) {
        format = "webp"; // Shopify CDN defaults or auto-converts to WebP/AVIF
      }

      // Check broken format
      const isBroken = src.startsWith("javascript:") || src.includes("undefined") || src.includes("null");
      if (isBroken) {
        brokenImages.push(src);
      }

      // Detect Hero image
      const isHero =
        index === 0 ||
        className.toLowerCase().includes("hero") ||
        className.toLowerCase().includes("banner") ||
        id.toLowerCase().includes("hero") ||
        src.toLowerCase().includes("hero") ||
        src.toLowerCase().includes("banner");

      const naturalWidth = parseInt(widthAttr || "800", 10);
      const naturalHeight = parseInt(heightAttr || "600", 10);

      images.push({
        src,
        alt,
        format,
        naturalWidth,
        naturalHeight,
        displayWidth: naturalWidth, // Estimated display dimensions
        displayHeight: naturalHeight,
        hasSrcset: !!srcset,
        isLazy: loading === "lazy" || className.includes("lazyload") || !!el.attr("data-lazy"),
        hasWidthHeight: !!(widthAttr && heightAttr),
        isHero,
        isBroken,
      });
    });

    const totalImages = images.length;
    const missingAltCount = images.filter((img) => !img.alt && !img.isBroken).length;
    const nonResponsiveCount = images.filter((img) => !img.hasSrcset && !img.isHero && !img.isBroken).length;
    const missingLazyCount = images.filter((img) => !img.isLazy && !img.isHero && !img.isBroken).length;
    const missingDimensionsCount = images.filter((img) => !img.hasWidthHeight && !img.isBroken).length;

    return {
      images,
      totalImages,
      brokenImages,
      duplicateImages,
      missingAltCount,
      nonResponsiveCount,
      missingLazyCount,
      missingDimensionsCount,
    };
  }
}
