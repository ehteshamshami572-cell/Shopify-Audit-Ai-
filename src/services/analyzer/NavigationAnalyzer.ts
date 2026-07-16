import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { NavigationAnalyzerResult } from "@/core/types/analysis";

export class NavigationAnalyzer {
  public analyze(_crawlResult: CrawlResult, $: CheerioAPI): NavigationAnalyzerResult {
    // 1. Detect Main Menu
    const navElement = $("nav, [id*='menu'], [class*='menu'], [class*='nav']").first();
    const hasMainMenu = navElement.length > 0;

    // 2. Count menu items
    let menuItemCount = 0;
    if (hasMainMenu) {
      menuItemCount = navElement.find("a, li").length;
    }

    // 3. Mega menu detection (nested menus)
    const hasMegaMenu =
      $("nav [class*='mega']").length > 0 ||
      $("nav ul ul").length > 0 ||
      $("[class*='dropdown'] [class*='nested']").length > 0;

    // 4. Footer detection
    const footerElement = $("footer, [id*='footer'], [class*='footer']").first();
    const hasFooter = footerElement.length > 0;

    let footerLinkCount = 0;
    if (hasFooter) {
      footerLinkCount = footerElement.find("a").length;
    }

    // 5. Broken navigation links
    const brokenMenuLinks: string[] = [];
    if (hasMainMenu) {
      navElement.find("a").each((_, element) => {
        const href = $(element).attr("href") || "";
        if (!href || href === "#" || href.startsWith("javascript:")) {
          const text = $(element).text().trim() || "Empty Link";
          brokenMenuLinks.push(`${text} (${href})`);
        }
      });
    }

    return {
      hasMainMenu,
      menuItemCount,
      hasMegaMenu,
      hasFooter,
      footerLinkCount,
      brokenMenuLinks,
    };
  }
}
