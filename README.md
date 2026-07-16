# Shopify Audit AI - Storefront Auditing SaaS

Shopify Audit AI is a premium, enterprise-grade storefront auditor that analyzes any public Shopify store URL on-the-fly. It measures Performance, SEO, Accessibility, CRO, and Shopify configurations without requiring API access keys.

---

## Key Features

- **Automated Crawler:** Utilizes **Playwright** with a resilient **Cheerio** scraper fallback.
- **10 Custom Analyzers:** Independent modules assessing Images, CSS, JS, Fonts, SEO, Accessibility, Performance, Navigation, Shopify structures, and CRO elements.
- **Configurable Rule Engine:** Rule conditions map directly to actionable merchant solutions and technical developer directives.
- **Weighted Scoring Engine:** Calculates health indexes (0-100) using custom-weighted categories.
- **Interactive Dashboard:** Beautiful Vercel/Linear-inspired interface featuring Recharts metrics and responsive overlays.
- **PDF Report Builder:** Dynamic report creation utilizing `pdf-lib` to structure and style PDFs.
- **Decoupled Worker:** Standalone worker script supporting Docker/background queue setups.

---

## Project Structure

```
shopify-audit-ai/
├── src/
│   ├── app/                      # Next.js App Router (pages & API endpoints)
│   ├── components/               # Premium landing, sidebar, and chart widgets
│   ├── core/                     # Interfaces, rule files, and configurations
│   ├── services/                 # Crawlers, analyzers, rule/scoring engines, PDF generator
│   ├── hooks/                    # useTheme and responsive triggers
│   └── lib/                      # Tailwind utilities
├── tailwind.config.ts            # Theme definitions, colors, and layout tokens
├── tsconfig.json                 # Strict TypeScript configuration
└── package.json                  # Dependencies manifest
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Dev Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the landing page and start auditing stores.

### 3. Run the Test Suites
```bash
npm run test
```
Executes the scoring and analyzer unit test cases inside **Vitest**.

### 4. Run Standalone Crawler Worker
You can execute the crawler and analyzers independently using Node/ts-node:
```bash
npx ts-node src/services/crawler/worker.ts https://bulletproof.myshopify.com
```

---

## Deployment (Vercel)

1. Connect your repository to Vercel.
2. Ensure Vercel uses the standard Next.js preset.
3. Configure your build command as `next build`.
4. Run the crawler synchronously or configure the worker as a background process on Render/Railway.
# Shopify-Audit-Ai-
