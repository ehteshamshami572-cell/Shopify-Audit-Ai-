import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { AuditReport } from "@/core/types/audit";

export class PdfGenerator {
  public static async generate(report: AuditReport): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Color definitions
    const primaryColor = rgb(139 / 255, 92 / 255, 246 / 255); // #8B5CF6 (Purple)
    const textColor = rgb(15 / 255, 23 / 255, 42 / 255); // #0F172A (Slate 900)
    const darkGray = rgb(71 / 255, 85 / 255, 105 / 255); // #475569 (Slate 600)
    const lightGray = rgb(241 / 255, 245 / 255, 249 / 255); // #F1F5F9 (Slate 100)
    const highColor = rgb(244 / 255, 63 / 255, 94 / 255); // #F43F5E (Rose 500)
    const medColor = rgb(245 / 255, 158 / 255, 11 / 255); // #F59E0B (Amber 500)
    const lowColor = rgb(6 / 255, 182 / 255, 212 / 255); // #06B6D4 (Cyan 500)

    // PAGE 1: COVER PAGE
    let page = pdfDoc.addPage([595.276, 841.89]); // A4 Size
    const { width, height } = page.getSize();

    // Background Gradient accent (Large top banner)
    page.drawRectangle({
      x: 0,
      y: height - 280,
      width,
      height: 280,
      color: rgb(17 / 255, 17 / 255, 27 / 255),
    });

    // Branding
    page.drawText("SHOPIFY AUDIT AI", {
      x: 50,
      y: height - 100,
      size: 32,
      font: fontBold,
      color: primaryColor,
    });

    page.drawText("Enterprise-Grade Storefront Audit Report", {
      x: 50,
      y: height - 135,
      size: 16,
      font,
      color: rgb(255 / 255, 255 / 255, 255 / 255),
    });

    // Store URL
    page.drawText(`Target Store: ${report.storeUrl}`, {
      x: 50,
      y: height - 220,
      size: 12,
      font: fontBold,
      color: rgb(6 / 255, 182 / 255, 212 / 255),
    });

    page.drawText(`Generated on: ${new Date(report.scannedAt).toLocaleDateString()}`, {
      x: 50,
      y: height - 240,
      size: 10,
      font,
      color: rgb(148 / 255, 163 / 255, 184 / 255),
    });

    // Overall Score Circle/Badge representation
    page.drawRectangle({
      x: 50,
      y: height - 420,
      width,
      height: 10,
      color: lightGray,
    });

    // Overall Score Box
    page.drawRectangle({
      x: 50,
      y: height - 460,
      width: 495,
      height: 120,
      color: lightGray,
    });

    page.drawText("OVERALL STORE HEALTH SCORE", {
      x: 80,
      y: height - 390,
      size: 12,
      font: fontBold,
      color: darkGray,
    });

    const scoreString = `${report.scores.overall}/100`;
    page.drawText(scoreString, {
      x: 80,
      y: height - 440,
      size: 40,
      font: fontBold,
      color: report.scores.overall >= 80 ? rgb(16 / 255, 185 / 255, 129 / 255) : report.scores.overall >= 50 ? medColor : highColor,
    });

    // Sub-metrics
    let yPos = height - 540;
    page.drawText("CATEGORY SCORES BREAKDOWN", {
      x: 50,
      y: yPos,
      size: 14,
      font: fontBold,
      color: textColor,
    });

    const categories = [
      { name: "Performance Score", val: report.scores.performance },
      { name: "Conversion Rate Optimization (CRO)", val: report.scores.cro },
      { name: "SEO Score", val: report.scores.seo },
      { name: "Accessibility Score", val: report.scores.accessibility },
      { name: "Shopify Best Practices", val: report.scores.shopify },
    ];

    categories.forEach((cat) => {
      yPos -= 35;

      // Draw Label
      page.drawText(cat.name, {
        x: 50,
        y: yPos,
        size: 10,
        font: fontBold,
        color: textColor,
      });

      page.drawText(`${cat.val}/100`, {
        x: 480,
        y: yPos,
        size: 10,
        font: fontBold,
        color: cat.val >= 80 ? rgb(16 / 255, 185 / 255, 129 / 255) : cat.val >= 50 ? medColor : highColor,
      });

      // Draw Progress Background
      page.drawRectangle({
        x: 50,
        y: yPos - 12,
        width: 495,
        height: 8,
        color: lightGray,
      });

      // Draw Progress Value
      page.drawRectangle({
        x: 50,
        y: yPos - 12,
        width: (495 * cat.val) / 100,
        height: 8,
        color: cat.val >= 80 ? rgb(16 / 255, 185 / 255, 129 / 255) : cat.val >= 50 ? medColor : highColor,
      });
    });

    // PAGE 2: DETAILED ISSUES & RECOMMENDATIONS
    page = pdfDoc.addPage([595.276, 841.89]);
    let pageHeight = page.getSize().height;
    let textY = pageHeight - 60;

    page.drawText("PRIORITY RECOMMENDATIONS", {
      x: 50,
      y: textY,
      size: 20,
      font: fontBold,
      color: primaryColor,
    });

    page.drawRectangle({
      x: 50,
      y: textY - 8,
      width: 495,
      height: 2,
      color: primaryColor,
    });

    textY -= 40;

    // Filter to top high/medium severity recommendations
    const items = [...report.recommendations].sort((a, b) => {
      const severityWeight = { high: 3, medium: 2, low: 1 };
      return severityWeight[b.severity] - severityWeight[a.severity];
    });

    if (items.length === 0) {
      page.drawText("No issues detected! Your store is fully optimized.", {
        x: 50,
        y: textY,
        size: 11,
        font,
        color: textColor,
      });
    } else {
      for (const item of items) {
        if (textY < 80) {
          // Add new page
          page = pdfDoc.addPage([595.276, 841.89]);
          pageHeight = page.getSize().height;
          textY = pageHeight - 60;
        }

        // Severity tag color
        const tagColor = item.severity === "high" ? highColor : item.severity === "medium" ? medColor : lowColor;

        // Draw Severity dot
        page.drawCircle({
          x: 55,
          y: textY + 4,
          size: 5,
          color: tagColor,
        });

        // Title
        page.drawText(item.title, {
          x: 70,
          y: textY,
          size: 11,
          font: fontBold,
          color: textColor,
        });

        // Category & Impact Line
        page.drawText(`Category: ${item.category.toUpperCase()}  |  Impact: ${item.impact.toUpperCase()}  |  Difficulty: ${item.difficulty.toUpperCase()}`, {
          x: 70,
          y: textY - 14,
          size: 8,
          font,
          color: darkGray,
        });

        // Merchant description
        page.drawText("Merchant Action:", {
          x: 70,
          y: textY - 28,
          size: 9,
          font: fontBold,
          color: textColor,
        });

        // Simple text wrap (rough logic for PDF printing)
        const wrappedMerchant = this.wrapText(item.merchantDescription, 85);
        let wrappedY = textY - 38;
        wrappedMerchant.forEach((line) => {
          page.drawText(line, {
            x: 70,
            y: wrappedY,
            size: 9,
            font,
            color: darkGray,
          });
          wrappedY -= 10;
        });

        // Developer description
        page.drawText("Developer Directive:", {
          x: 70,
          y: wrappedY - 6,
          size: 9,
          font: fontBold,
          color: textColor,
        });

        const wrappedDev = this.wrapText(item.developerDescription, 85);
        wrappedY -= 16;
        wrappedDev.forEach((line) => {
          page.drawText(line, {
            x: 70,
            y: wrappedY,
            size: 9,
            font,
            color: darkGray,
          });
          wrappedY -= 10;
        });

        textY = wrappedY - 20; // Move down for the next item
      }
    }

    return await pdfDoc.save();
  }

  private static wrapText(text: string, charsPerLine: number): string[] {
    const words = text.split(" ");
    const lines: string[] = [];
    let currentLine = "";

    words.forEach((word) => {
      if ((currentLine + " " + word).length <= charsPerLine) {
        currentLine += (currentLine === "" ? "" : " ") + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    });

    if (currentLine !== "") {
      lines.push(currentLine);
    }

    return lines;
  }
}
