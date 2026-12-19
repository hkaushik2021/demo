// Falls back to localhost in dev; set NEXT_PUBLIC_SITE_URL to the real
// domain before deploying so absolute URLs (OG image, sitemap) are correct.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
