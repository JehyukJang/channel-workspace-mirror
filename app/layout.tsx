import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import {
  CANONICAL_OBSERVER_ORIGIN,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
} from "@/lib/site-metadata";
import "./styles.css";

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_OBSERVER_ORIGIN),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: CANONICAL_OBSERVER_ORIGIN,
  description: SITE_DESCRIPTION,
};

const enableVercelAnalytics =
  process.env.ENABLE_VERCEL_ANALYTICS === "true"
  || process.env.NEXT_PUBLIC_ENABLE_VERCEL_ANALYTICS === "true";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        {enableVercelAnalytics ? <Analytics /> : null}
      </body>
    </html>
  );
}
