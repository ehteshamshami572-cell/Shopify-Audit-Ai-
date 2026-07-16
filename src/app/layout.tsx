import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Shopify Audit AI | Premium Automated Store Audit Service",
  description:
    "Analyze any public Shopify store URL instantly. Get action-ready reports on Performance, SEO, Accessibility, CRO, and Shopify configurations without API keys.",
  keywords: ["shopify", "audit", "crawler", "performance", "cro", "seo", "accessibility"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-background-dark text-foreground-dark dark:bg-background-dark dark:text-foreground-dark transition-colors duration-200`}>
        {children}
      </body>
    </html>
  );
}
