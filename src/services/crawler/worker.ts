import { StoreCrawler } from "./StoreCrawler";
import { AnalyzerEngine } from "../analyzer/AnalyzerEngine";

async function main() {
  const urlArg = process.argv[2];
  if (!urlArg) {
    console.error("Usage: npx ts-node worker.ts <shopify-store-url>");
    process.exit(1);
  }

  console.log(`[Worker] Initializing crawler for: ${urlArg}`);

  const crawler = new StoreCrawler();
  const analyzer = new AnalyzerEngine();

  try {
    const result = await crawler.crawl(urlArg);
    if (result.error) {
      console.error(`[Worker] Crawl failed: ${result.error}`);
      process.exit(1);
    }

    const data = analyzer.analyze(result);
    console.log(JSON.stringify(data, null, 2));
    console.log("[Worker] Crawl and analysis completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error("[Worker] Fatal execution error:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
