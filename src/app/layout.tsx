import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { HideOnAdmin } from "@/components/layout/hide-on-admin";
import { CartProvider } from "@/components/cart/cart-provider";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { publicEnv } from "@/lib/env";

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Natural Intentions Soap",
  url: publicEnv.siteUrl,
  email: publicEnv.businessEmail,
  foundingDate: "2009",
  areaServed: "AU",
  description:
    "Handmade natural soaps and personal-care products, created with purpose and made with care in Australia since 2009.",
};

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: {
    default: "Natural Intentions Soap — Handmade Natural Soaps",
    template: "%s · Natural Intentions Soap",
  },
  description:
    "Handmade natural soaps and personal-care products, created with purpose and made with care in Australia since 2009.",
  openGraph: {
    title: "Natural Intentions Soap",
    description:
      "Handmade natural soaps and personal-care products, crafted with care since 2009.",
    url: publicEnv.siteUrl,
    siteName: "Natural Intentions Soap",
    locale: "en_AU",
    type: "website",
  },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${nunitoSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <JsonLd data={orgJsonLd} />
        <CartProvider>
          <WishlistProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <HideOnAdmin>
              <SiteFooter />
            </HideOnAdmin>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
