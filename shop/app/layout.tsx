import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { CartProvider } from "@/lib/cart";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Yashodanandan Poshak Bhandar | Dresses in Delhi",
    template: "%s | Yashodanandan Poshak Bhandar",
  },
  description:
    "Shop fresh dresses daily from Yashodanandan Poshak Bhandar, E/12-A Durgapuri Chowk, Delhi - 110032. Browse, add to cart, and order on WhatsApp in one tap.",
  applicationName: "Yashodanandan Poshak Bhandar",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    title: "Yashodanandan Poshak Bhandar | Dresses in Delhi",
    description:
      "Shop fresh dresses daily and order on WhatsApp in one tap. E/12-A Durgapuri Chowk, Delhi - 110032.",
    url: SITE_URL,
    siteName: "Yashodanandan Poshak Bhandar",
    images: [{ url: "/icons/og-image.png", width: 1200, height: 630 }],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yashodanandan Poshak Bhandar | Dresses in Delhi",
    description: "Shop fresh dresses daily and order on WhatsApp in one tap.",
    images: ["/icons/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#5B1F3A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-foreground">
        <CartProvider>{children}</CartProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
