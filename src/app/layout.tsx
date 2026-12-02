import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import "./kompound.css";
import { profile } from "@/lib/content";
import { themeInit } from "@/lib/theme";
import { GOOGLE_SITE_VERIFICATION, SITE_URL } from "@/lib/site";
import {
  jsonLdGraph,
  jsonLdScript,
  personSchema,
  websiteSchema,
} from "@/lib/seo";

/**
 * Two faces, self-hosted: Cormorant Garamond for the name, the statements and
 * the titles, and Manrope for body text and controls. The files live in
 * /public/fonts and are declared in fonts.css, the same files the static pages
 * (Home, Services, About, Playbook, Dispatch) use, so a visitor loads each one
 * once. Nothing is fetched from a font service, which keeps the privacy page's
 * "no third-party calls" true. The two files the first screen needs are
 * preloaded in the head below.
 */

/** The Night paper colour, so a phone's address bar matches the page. The theme
 *  switch updates it when the visitor chooses Day (see syncThemeColor). */
export const viewport: Viewport = {
  themeColor: "#0b100e",
};

/**
 * Root metadata deliberately sets NO `alternates`, `openGraph` or `twitter`.
 *
 * Those keys are inherited by every child route, and Next merges metadata
 * shallowly — so a single `alternates.canonical` here resolved to the
 * homepage on all seven pages and told Google to de-index the other six.
 * Each page now builds its own complete set via `buildMetadata()`.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${profile.tagline.replace(/\.$/, "")} — ${profile.name}`,
    template: `%s — ${profile.shortName} Kedarnath`,
  },
  description: profile.schemaDescription,
  authors: [{ name: profile.name, url: `${SITE_URL}/` }],
  creator: profile.name,
  publisher: profile.name,
  // The rights notice, and the text-and-data-mining reservation that the
  // /copyright page explains. The static pages carry the same tags.
  other: {
    copyright: `© 2026 ${profile.name}. All rights reserved.`,
    "tdm-reservation": "1",
  },
  // The Kompound HQ mark, as on the static pages: the SVG for browsers that
  // take one and the PNG for a phone's home screen. The .ico for the rest comes
  // from src/app/favicon.ico, which Next adds to the head by itself.
  icons: {
    icon: [{ url: "/brand/favicon.svg", type: "image/svg+xml" }],
    apple: "/brand/apple-touch-icon.png",
  },
  // Omitted entirely when the token is unset, so no empty meta tag ships.
  // Bing Webmaster Tools proves ownership with a meta tag named msvalidate.01.
  verification: {
    ...(GOOGLE_SITE_VERIFICATION ? { google: GOOGLE_SITE_VERIFICATION } : {}),
    other: { "msvalidate.01": "BE63E7A48BA043DECAA50540A8EB56F6" },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      // `data-theme` is set by the script below before the page paints.
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <link
          rel="preload"
          href="/fonts/manrope-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/cormorant-garamond-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="license" href={`${SITE_URL}/copyright/`} />
        {/* adds a credit line to long copied passages; see public/rights.js */}
        <script src="/rights.js" defer />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        {/*
          One @graph containing the Person and WebSite nodes, cross-referenced
          by @id so consumers resolve them as a single connected entity rather
          than duplicate look-alike nodes. Page-level scripts add their own
          nodes (BlogPosting, BreadcrumbList, FAQPage) that point back here.
        */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdScript(
            jsonLdGraph(personSchema(), websiteSchema())
          )}
        />
        {children}
      </body>
    </html>
  );
}
