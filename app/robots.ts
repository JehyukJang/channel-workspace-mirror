import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/site-metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: [
        "/",
        "/.well-known/tokamak-private-state/channel-workspace/",
      ],
      disallow: [
        "/api/",
        "/observer/*/events",
      ],
    },
    sitemap: canonicalUrl("/sitemap.xml"),
  };
}
