import { chromium } from "playwright";
import * as cheerio from "cheerio";

export interface CrawlResult {
  url: string;
  html: string;
  loadTimeMs: number;
  ttfbMs: number;
  domElementCount: number;
  networkRequests: {
    url: string;
    resourceType: string;
    sizeBytes: number;
    headers: Record<string, string>;
  }[];
  screenshotBase64?: string;
  error?: string;
}

export class StoreCrawler {
  public static normalizeUrl(inputUrl: string): string {
    let clean = inputUrl.trim();
    if (!/^https?:\/\//i.test(clean)) {
      clean = "https://" + clean;
    }
    try {
      const parsed = new URL(clean);
      return `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
    } catch {
      return clean;
    }
  }

  public async crawl(targetUrl: string): Promise<CrawlResult> {
    const normalized = StoreCrawler.normalizeUrl(targetUrl);
    console.log(`Starting crawl for URL: ${normalized}`);

    try {
      // Attempt Playwright Crawl
      return await this.crawlWithPlaywright(normalized);
    } catch (pwError) {
      console.warn("Playwright crawl failed or is unavailable. Falling back to HTTP Cheerio crawl...", pwError);
      return await this.crawlWithCheerio(normalized);
    }
  }

  private async crawlWithPlaywright(url: string): Promise<CrawlResult> {
    const startTime = Date.now();
    const networkRequests: CrawlResult["networkRequests"] = [];

    // Launch headless chromium
    const browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    try {
      const context = await browser.newContext({
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 ShopifyAuditAI/1.0",
        viewport: { width: 1440, height: 900 },
      });

      const page = await context.newPage();

      // Intercept network requests to capture size and type
      page.on("requestfinished", async (request) => {
        try {
          const response = await request.response();
          if (response) {
            const resUrl = response.url();
            const resourceType = request.resourceType();
            const headers = response.headers();
            let sizeBytes = 0;

            const contentLength = headers["content-length"];
            if (contentLength) {
              sizeBytes = parseInt(contentLength, 10);
            } else {
              // fallback: get body size if content-length is missing
              try {
                const body = await response.body();
                sizeBytes = body.length;
              } catch {
                sizeBytes = 0;
              }
            }

            networkRequests.push({
              url: resUrl,
              resourceType,
              sizeBytes,
              headers,
            });
          }
        } catch {
          // ignore failed requests
        }
      });

      const navigationStart = Date.now();
      await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 15000,
      });

      const ttfbMs = Date.now() - navigationStart;

      // Wait a bit for lazy assets
      await page.waitForTimeout(1000);

      const html = await page.content();
      const loadTimeMs = Date.now() - startTime;

      // Extract DOM element count
      const domElementCount = await page.evaluate(() => document.getElementsByTagName("*").length);

      // Take homepage screenshot (base64)
      let screenshotBase64 = "";
      try {
        const screenshotBuffer = await page.screenshot({ type: "jpeg", quality: 60 });
        screenshotBase64 = screenshotBuffer.toString("base64");
      } catch (err) {
        console.error("Failed to capture screenshot:", err);
      }

      await browser.close();

      return {
        url,
        html,
        loadTimeMs,
        ttfbMs,
        domElementCount,
        networkRequests,
        screenshotBase64,
      };
    } catch (err) {
      await browser.close();
      throw err;
    }
  }

  private async crawlWithCheerio(url: string): Promise<CrawlResult> {
    const startTime = Date.now();
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 ShopifyAuditAI/1.0",
      },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch store: ${res.statusText} (${res.status})`);
    }

    const ttfbMs = Date.now() - startTime;
    const html = await res.text();
    const loadTimeMs = Date.now() - startTime;

    const $ = cheerio.load(html);
    const domElementCount = $("*").length;

    // Simulate network requests from HTML tags for fallback
    const networkRequests: CrawlResult["networkRequests"] = [];

    // CSS
    $('link[rel="stylesheet"]').each((_, el) => {
      const href = $(el).attr("href");
      if (href) {
        networkRequests.push({
          url: this.resolveAbsoluteUrl(url, href),
          resourceType: "stylesheet",
          sizeBytes: 25000, // Estimated average stylesheet size
          headers: {},
        });
      }
    });

    // JS
    $("script").each((_, el) => {
      const src = $(el).attr("src");
      if (src) {
        networkRequests.push({
          url: this.resolveAbsoluteUrl(url, src),
          resourceType: "script",
          sizeBytes: 45000, // Estimated average script size
          headers: {},
        });
      }
    });

    // Images
    $("img").each((_, el) => {
      const src = $(el).attr("src") || $(el).attr("data-src");
      if (src) {
        networkRequests.push({
          url: this.resolveAbsoluteUrl(url, src),
          resourceType: "image",
          sizeBytes: 75000, // Estimated average image size
          headers: {},
        });
      }
    });

    return {
      url,
      html,
      loadTimeMs,
      ttfbMs,
      domElementCount,
      networkRequests,
    };
  }

  private resolveAbsoluteUrl(base: string, relative: string): string {
    try {
      return new URL(relative, base).href;
    } catch {
      return relative;
    }
  }
}
