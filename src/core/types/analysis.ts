export interface ImageAsset {
  src: string;
  alt: string | null;
  format: string;
  naturalWidth: number;
  naturalHeight: number;
  displayWidth: number;
  displayHeight: number;
  hasSrcset: boolean;
  isLazy: boolean;
  hasWidthHeight: boolean;
  isHero: boolean;
  isBroken: boolean;
}

export interface ScriptAsset {
  src: string;
  sizeBytes: number;
  isThirdParty: boolean;
  isAsync: boolean;
  isDefer: boolean;
  isBlocking: boolean;
  appName: string | null;
}

export interface CssAsset {
  src: string | null; // null for inline style blocks
  sizeBytes: number;
  isInline: boolean;
  isBlocking: boolean;
}

export interface FontAsset {
  family: string;
  format: string; // woff2, woff, ttf, etc.
  src: string;
  isGoogleFont: boolean;
  isPreloaded: boolean;
  hasDisplaySwap: boolean;
}

export interface ImageAnalyzerResult {
  images: ImageAsset[];
  totalImages: number;
  brokenImages: string[];
  duplicateImages: string[];
  missingAltCount: number;
  nonResponsiveCount: number; // missing srcset
  missingLazyCount: number;
  missingDimensionsCount: number; // missing width/height
}

export interface CssAnalyzerResult {
  stylesheets: CssAsset[];
  totalStylesheets: number;
  totalSize: number;
  inlineCssCount: number;
  blockingCssCount: number;
  duplicateSelectors: string[];
}

export interface JsAnalyzerResult {
  scripts: ScriptAsset[];
  totalScripts: number;
  totalSize: number;
  thirdPartyCount: number;
  blockingScriptsCount: number;
  missingAsyncOrDeferCount: number;
}

export interface FontAnalyzerResult {
  fonts: FontAsset[];
  uniqueFamilies: string[];
  totalFonts: number;
  missingPreloadCount: number;
  missingSwapCount: number;
}

export interface SeoAnalyzerResult {
  title: string | null;
  titleLength: number;
  metaDescription: string | null;
  metaDescriptionLength: number;
  canonicalUrl: string | null;
  hasOgTags: boolean;
  hasTwitterCards: boolean;
  hasSchemaMarkup: boolean;
  hasRobotsTxt: boolean;
  hasSitemapXml: boolean;
  headingStructure: {
    h1Count: number;
    h2Count: number;
    h3Count: number;
    headings: { tag: string; text: string }[];
  };
  brokenLinks: string[];
  imagesMissingAlt: string[];
}

export interface AccessibilityAnalyzerResult {
  missingAltCount: number;
  ariaLabelCount: number;
  interactiveElementsWithoutLabels: string[];
  hasKeyboardNavFriendly: boolean;
  headingStructureOk: boolean;
  contrastWarnings: string[];
  hasVisibleFocusState: boolean;
  formInputsMissingLabels: string[];
}

export interface PerformanceAnalyzerResult {
  pageSizeBytes: number;
  requestCount: number;
  ttfbMs: number;
  domInteractiveMs: number;
  loadEventMs: number;
  domElementCount: number;
}

export interface NavigationAnalyzerResult {
  hasMainMenu: boolean;
  menuItemCount: number;
  hasMegaMenu: boolean;
  hasFooter: boolean;
  footerLinkCount: number;
  brokenMenuLinks: string[];
}

export interface ShopifyAnalyzerResult {
  isShopifyStore: boolean;
  themeName: string | null;
  hasAnnouncementBar: boolean;
  hasHeader: boolean;
  hasProductGrid: boolean;
  hasCartDrawer: boolean;
  hasFooter: boolean;
  detectedApps: string[]; // ['Loox', 'Klaviyo', 'Shopify Inbox', etc.]
  hasReviewApp: boolean;
  hasWishlist: boolean;
  hasQuickView: boolean;
}

export interface CroAnalyzerResult {
  hasValueProposition: boolean;
  ctaButtonCount: number;
  hasNewsletterForm: boolean;
  hasProductReviews: boolean;
  hasTrustBadges: boolean;
  hasPromoBar: boolean;
  hasShippingReturnsBadges: boolean;
  hasVariantPicker: boolean;
  hasInventoryStatus: boolean;
  hasStickyAddToCart: boolean;
  hasQuickAdd: boolean;
  hasCartUpsells: boolean;
  hasFreeShippingProgress: boolean;
}

export interface StoreAuditData {
  url: string;
  scannedAt: string;
  imageAnalysis: ImageAnalyzerResult;
  cssAnalysis: CssAnalyzerResult;
  jsAnalysis: JsAnalyzerResult;
  fontAnalysis: FontAnalyzerResult;
  seoAnalysis: SeoAnalyzerResult;
  accessibilityAnalysis: AccessibilityAnalyzerResult;
  performanceAnalysis: PerformanceAnalyzerResult;
  navigationAnalysis: NavigationAnalyzerResult;
  shopifyAnalysis: ShopifyAnalyzerResult;
  croAnalysis: CroAnalyzerResult;
}
