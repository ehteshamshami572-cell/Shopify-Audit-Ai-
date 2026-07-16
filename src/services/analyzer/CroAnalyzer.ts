import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { CroAnalyzerResult } from "@/core/types/analysis";

export class CroAnalyzer {
  public analyze(crawlResult: CrawlResult, $: CheerioAPI): CroAnalyzerResult {
    const htmlLower = crawlResult.html.toLowerCase();

    // 1. Value Proposition (Headline in Hero/Main banner)
    // Check if there is an h1 or h2 containing key marketing verbs or adjectives in the first 2000 characters of the body
    const bodyTextSnippet = $("body").text().substring(0, 2000).toLowerCase();
    const hasValueProposition =
      $("h1").length > 0 ||
      bodyTextSnippet.includes("premium") ||
      bodyTextSnippet.includes("collection") ||
      bodyTextSnippet.includes("shop the") ||
      bodyTextSnippet.includes("introducing") ||
      bodyTextSnippet.includes("welcome to");

    // 2. CTA Count
    let ctaButtonCount = 0;
    $("a, button").each((_, element) => {
      const el = $(element);
      const text = el.text().trim().toLowerCase();
      const href = el.attr("href") || "";

      // Count if matching standard CTA terms
      if (
        text.includes("shop now") ||
        text.includes("buy now") ||
        text.includes("add to cart") ||
        text.includes("add to bag") ||
        text.includes("get started") ||
        text.includes("checkout") ||
        (href.includes("/collections/") && el.hasClass("button"))
      ) {
        ctaButtonCount++;
      }
    });

    // 3. Newsletter check
    const hasNewsletterForm =
      $("form[action*='contact']").length > 0 ||
      $("form[id*='newsletter']").length > 0 ||
      $("[class*='newsletter']").length > 0 ||
      htmlLower.includes("subscribe to our newsletter");

    // 4. Product reviews presence
    const hasProductReviews =
      htmlLower.includes("jdgm-widget") ||
      htmlLower.includes("loox-rating") ||
      htmlLower.includes("spr-badge") ||
      htmlLower.includes("yotpo-widget") ||
      htmlLower.includes("star-rating") ||
      $("[class*='rating']").length > 0;

    // 5. Trust Badges
    const hasTrustBadges =
      htmlLower.includes("payment-icon") ||
      htmlLower.includes("secure-checkout") ||
      htmlLower.includes("satisfaction-guarantee") ||
      htmlLower.includes("trustbadge") ||
      $("[class*='trust']").length > 0 ||
      $("[class*='payment']").length > 0;

    // 6. Promo bar
    const hasPromoBar =
      htmlLower.includes("promo") ||
      htmlLower.includes("announcement-bar") ||
      $("[class*='promo']").length > 0;

    // 7. Shipping/Returns badge
    const hasShippingReturnsBadges =
      htmlLower.includes("free shipping") ||
      htmlLower.includes("free delivery") ||
      htmlLower.includes("easy return") ||
      htmlLower.includes("30-day return");

    // 8. Variant pickers
    const hasVariantPicker =
      htmlLower.includes("variant-select") ||
      htmlLower.includes("option-selector") ||
      $("select[name='id']").length > 0 ||
      $("[class*='variant']").length > 0;

    // 9. Inventory status
    const hasInventoryStatus =
      htmlLower.includes("in stock") ||
      htmlLower.includes("only left") ||
      htmlLower.includes("stock-level") ||
      $("[class*='inventory']").length > 0;

    // 10. Sticky Add to Cart
    const hasStickyAddToCart =
      htmlLower.includes("sticky-cart") ||
      htmlLower.includes("sticky-add") ||
      $("[class*='sticky-cart']").length > 0;

    // 11. Quick add
    const hasQuickAdd =
      htmlLower.includes("quick-add") ||
      htmlLower.includes("quick-buy") ||
      $("[class*='quick-add']").length > 0;

    // 12. Cart Drawer Upsells
    const hasCartUpsells =
      htmlLower.includes("upsell") ||
      htmlLower.includes("recommended-products") ||
      $("[class*='upsell']").length > 0;

    // 13. Free shipping progress bar
    const hasFreeShippingProgress =
      htmlLower.includes("free shipping threshold") ||
      htmlLower.includes("away from free shipping") ||
      $("[class*='progress-bar']").length > 0;

    return {
      hasValueProposition,
      ctaButtonCount,
      hasNewsletterForm,
      hasProductReviews,
      hasTrustBadges,
      hasPromoBar,
      hasShippingReturnsBadges,
      hasVariantPicker,
      hasInventoryStatus,
      hasStickyAddToCart,
      hasQuickAdd,
      hasCartUpsells,
      hasFreeShippingProgress,
    };
  }
}
