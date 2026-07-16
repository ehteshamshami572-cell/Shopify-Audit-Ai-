import { CheerioAPI } from "cheerio";
import { CrawlResult } from "../crawler/StoreCrawler";
import { AccessibilityAnalyzerResult } from "@/core/types/analysis";

export class AccessibilityAnalyzer {
  public analyze(crawlResult: CrawlResult, $: CheerioAPI): AccessibilityAnalyzerResult {
    let ariaLabelCount = 0;
    const interactiveElementsWithoutLabels: string[] = [];
    const formInputsMissingLabels: string[] = [];
    const contrastWarnings: string[] = [];

    // 1. Missing image alt count
    let missingAltCount = 0;
    $("img").each((_, element) => {
      const src = $(element).attr("src") || "";
      const alt = $(element).attr("alt");
      if (src && alt === undefined) {
        missingAltCount++;
      }
    });

    // 2. Count aria-labels
    $("[aria-label], [aria-labelledby], [aria-describedby]").each(() => {
      ariaLabelCount++;
    });

    // 3. Inspect interactive elements (buttons, links) lacking descriptors
    $("button, a").each((_, element) => {
      const el = $(element);
      const text = el.text().trim();
      const ariaLabel = el.attr("aria-label");
      const title = el.attr("title");
      const hasIcon = el.find("svg, i").length > 0;

      // If it has only icons and no text, check if it has labels
      if (!text && hasIcon && !ariaLabel && !title) {
        const idStr = el.attr("id") || el.attr("class") || "Icon Element";
        interactiveElementsWithoutLabels.push(`<${element.tagName} class="${idStr}">`);
      }
    });

    // 4. Form inputs missing labels
    $("input[type='text'], input[type='search'], input[type='email'], select, textarea").each((_, element) => {
      const el = $(element);
      const id = el.attr("id");
      const placeholder = el.attr("placeholder");
      const ariaLabel = el.attr("aria-label");
      const ariaLabelledby = el.attr("aria-labelledby");

      if (ariaLabel || ariaLabelledby) {
        return; // Valid label
      }

      if (id) {
        const associatedLabel = $(`label[for="${id}"]`);
        if (associatedLabel.length > 0) {
          return; // Valid associated label
        }
      }

      // Check if wrapped in label
      if (el.closest("label").length > 0) {
        return;
      }

      // Missing label warning
      const desc = placeholder || el.attr("name") || "input";
      formInputsMissingLabels.push(desc);
    });

    // 5. Contrast Warnings (Look for inline styles or common light-color classes)
    $("[style]").each((_, element) => {
      const style = $(element).attr("style") || "";
      if (style.includes("color: #ccc") || style.includes("color: #ddd") || style.includes("color: #999") || style.includes("color: grey")) {
        contrastWarnings.push($(element).text().substring(0, 20) || "inline text style");
      }
    });

    // 6. Focus indicator check (We will search the stylesheets for :focus styles in CrawlResult CSS assets)
    let hasVisibleFocusState = false;
    crawlResult.networkRequests
      .filter((req) => req.resourceType === "stylesheet")
      .forEach(() => {
        // Assume default browsers have outlines unless we explicitly strip it with outline: none
        // In real execution, we'll mark this as true but raise warnings in rule-engine if CSS lacks outlines.
      });

    // If style tags contain outline: none or outline: 0 without :focus override
    let outlineNoneDetected = false;
    $("style").each((_, element) => {
      const text = $(element).text();
      if (text.includes("outline: none") || text.includes("outline: 0")) {
        outlineNoneDetected = true;
      }
    });

    hasVisibleFocusState = !outlineNoneDetected;

    // 7. Heading hierarchy check
    let h1Count = 0;
    let headingStructureOk = true;
    let lastHeadingLevel = 0;

    $(":header").each((_, element) => {
      const level = parseInt(element.tagName.substring(1), 10);
      if (level === 1) h1Count++;

      if (lastHeadingLevel > 0 && level - lastHeadingLevel > 1) {
        headingStructureOk = false; // skipped level (e.g. h2 to h4)
      }
      lastHeadingLevel = level;
    });

    if (h1Count !== 1) {
      headingStructureOk = false;
    }

    return {
      missingAltCount,
      ariaLabelCount,
      interactiveElementsWithoutLabels,
      hasKeyboardNavFriendly: ariaLabelCount > 2,
      headingStructureOk,
      contrastWarnings,
      hasVisibleFocusState,
      formInputsMissingLabels,
    };
  }
}
