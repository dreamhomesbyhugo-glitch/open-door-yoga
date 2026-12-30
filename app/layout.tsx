import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Figtree, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Motion } from "@/components/Motion";
import { SITE } from "@/content/site";
import "./globals.css";

const heading = Sofia_Sans_Extra_Condensed({ variable: "--font-heading", subsets: ["latin"], weight: ["800"], display: "swap" });
const body = Figtree({ variable: "--font-body", subsets: ["latin"], display: "swap" });

const title = "Beginner yoga in Glasgow, first class free | Open Door Yoga";
const description =
  "Small, beginner-friendly yoga classes in Glasgow city centre for stiff backs and desk workers. 45-minute lunch classes, maximum 8 people per class. Your first class is free.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s | Open Door Yoga" },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: SITE.name, locale: "en_GB", type: "website", images: [{ url: "/images/share.jpg", width: 1200, height: 630, alt: "Open Door Yoga: undo your desk pain with yoga. First class free." }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0B3954" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={`${heading.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
        <Motion />
        <Analytics />
      </body>
    </html>
  );
}
