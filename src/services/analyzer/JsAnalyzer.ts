import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { JsAnalyzerResult, ScriptAsset } from "@/core/types/analysis";

export class JsAnalyzer {
  private static THIRD_PARTY_PATTERNS = [
    { name: "Klaviyo", pattern: /klaviyo/i },
    { name: "Google Tag Manager", pattern: /googletagmanager|gtm/i },
    { name: "Google Analytics", pattern: /google-analytics|analytics\.js|gtag/i },
    { name: "Facebook Pixel", pattern: /connect\.facebook\.net/i },
    { name: "TikTok Pixel", pattern: /tiktok\.com\/sdk/i },
    { name: "Shopify Inbox", pattern: /shopify-chat|inbox\.shopify/i },
    { name: "Yotpo", pattern: /yotpo/i },
    { name: "Loox", pattern: /loox/i },
    { name: "Judge.me", pattern: /judgeme/i },
    { name: "Lucky Orange", pattern: /luckyorange/i },
    { name: "Hotjar", pattern: /hotjar/i },
  ];

  public analyze(crawlResult: CrawlResult, $: CheerioAPI): JsAnalyzerResult {
    const scripts: ScriptAsset[] = [];
    let totalSize = 0;

    $("script").each((_, element) => {
      const el = $(element);
      const src = el.attr("src") || "";
      const isAsync = el.attr("async") !== undefined;
      const isDefer = el.attr("defer") !== undefined;
      const isInline = !src;

      if (isInline) {
        const content = el.text();
        const sizeBytes = Buffer.byteLength(content, "utf8");
        totalSize += sizeBytes;

        scripts.push({
          src: "Inline Script",
          sizeBytes,
          isThirdParty: false,
          isAsync: false,
          isDefer: false,
          isBlocking: false,
          appName: null,
        });
        return;
      }

      // Check if third-party
      let isThirdParty = !src.includes(crawlResult.url.replace(/^https?:\/\//, "").split("/")[0]);
      if (src.includes("cdn.shopify.com/s/files") || src.includes("cdn.shopify.com/shopifycloud")) {
        isThirdParty = false; // Shopify assets are considered first-party here
      }

      let appName: string | null = null;
      for (const item of JsAnalyzer.THIRD_PARTY_PATTERNS) {
        if (item.pattern.test(src)) {
          appName = item.name;
          isThirdParty = true;
          break;
        }
      }

      // Match size from crawler
      const networkMatch = crawlResult.networkRequests.find(
        (req) => req.resourceType === "script" && req.url.includes(src.split("?")[0])
      );
      const sizeBytes = networkMatch ? networkMatch.sizeBytes : 45000; // 45KB default fallback

      totalSize += sizeBytes;

      const isBlocking = !isAsync && !isDefer;

      scripts.push({
        src,
        sizeBytes,
        isThirdParty,
        isAsync,
        isDefer,
        isBlocking,
        appName,
      });
    });

    const totalScripts = scripts.length;
    const thirdPartyCount = scripts.filter((s) => s.isThirdParty).length;
    const blockingScriptsCount = scripts.filter((s) => s.isBlocking).length;
    const missingAsyncOrDeferCount = scripts.filter((s) => s.src !== "Inline Script" && !s.isAsync && !s.isDefer).length;

    return {
      scripts,
      totalScripts,
      totalSize,
      thirdPartyCount,
      blockingScriptsCount,
      missingAsyncOrDeferCount,
    };
  }
}
