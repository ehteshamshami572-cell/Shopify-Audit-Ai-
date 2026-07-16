import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { ShopifyAnalyzerResult } from "@/core/types/analysis";

export class ShopifyAnalyzer {
  public analyze(crawlResult: CrawlResult, $: CheerioAPI): ShopifyAnalyzerResult {
    const htmlLower = crawlResult.html.toLowerCase();

    // 1. Is Shopify Store?
    const isShopifyStore =
      htmlLower.includes("cdn.shopify.com") ||
      htmlLower.includes("shopify.theme") ||
      htmlLower.includes("shopify-section") ||
      crawlResult.networkRequests.some((req) => req.url.includes("cdn.shopify.com"));

    // 2. Extract theme name if possible
    let themeName: string | null = null;
    const themeRegex = /"theme":\s*{\s*"name":\s*"([^"]+)"/i;
    const match = crawlResult.html.match(themeRegex);
    if (match) {
      themeName = match[1];
    } else {
      // fallback check comments or common theme classes
      if (htmlLower.includes("dawn")) themeName = "Dawn";
      else if (htmlLower.includes("impulse")) themeName = "Impulse";
      else if (htmlLower.includes("prestige")) themeName = "Prestige";
      else if (htmlLower.includes("debutify")) themeName = "Debutify";
    }

    // 3. Elements checks
    const hasAnnouncementBar =
      $("[class*='announcement']").length > 0 ||
      $("[id*='announcement']").length > 0 ||
      htmlLower.includes("announcement-bar");

    const hasHeader = $("header").length > 0 || $("[id*='header']").length > 0;
    const hasFooter = $("footer").length > 0 || $("[id*='footer']").length > 0;

    const hasProductGrid =
      $("[class*='product-grid']").length > 0 ||
      $("[class*='grid__item']").length > 0 ||
      $("[class*='product-card']").length > 0 ||
      htmlLower.includes("product-grid");

    const hasCartDrawer =
      $("[class*='cart-drawer']").length > 0 ||
      $("[id*='cart-drawer']").length > 0 ||
      $("[class*='drawer__inner']").length > 0 ||
      htmlLower.includes("cart-drawer") ||
      htmlLower.includes("ajax-cart");

    // 4. Detect Apps
    const detectedApps: string[] = [];
    const appMap = [
      { name: "Klaviyo", match: "klaviyo" },
      { name: "Loox Reviews", match: "loox" },
      { name: "Judge.me Reviews", match: "judgeme" },
      { name: "Yotpo Reviews", match: "yotpo" },
      { name: "Gorgias Chat", match: "gorgias" },
      { name: "Shopify Inbox", match: "shopify-chat" },
      { name: "Lucky Orange", match: "luckyorange" },
      { name: "Recharge Subscriptions", match: "recharge" },
      { name: "Smile.io Loyalty", match: "smile.io" },
    ];

    appMap.forEach((app) => {
      if (htmlLower.includes(app.match)) {
        detectedApps.push(app.name);
      }
    });

    const hasReviewApp =
      detectedApps.some((app) => app.includes("Reviews")) ||
      htmlLower.includes("spr-review") ||
      htmlLower.includes("jdgm-widget");

    const hasWishlist = htmlLower.includes("wishlist") || $("[class*='wishlist']").length > 0;

    const hasQuickView = htmlLower.includes("quick-view") || htmlLower.includes("quickview") || $("[class*='quick-view']").length > 0;

    return {
      isShopifyStore,
      themeName,
      hasAnnouncementBar,
      hasHeader,
      hasProductGrid,
      hasCartDrawer,
      hasFooter,
      detectedApps,
      hasReviewApp,
      hasWishlist,
      hasQuickView,
    };
  }
}
