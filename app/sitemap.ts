import type { MetadataRoute } from "next";
import {
  canonicalUrl,
  INDEXABLE_OBSERVER_SECTION_IDS,
  OBSERVER_CHANNEL_SLUG,
} from "@/lib/site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: canonicalUrl("/"),
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: canonicalUrl(`/observer/${OBSERVER_CHANNEL_SLUG}`),
      changeFrequency: "hourly",
      priority: 0.9,
    },
    ...INDEXABLE_OBSERVER_SECTION_IDS.map((section) => ({
      url: canonicalUrl(`/observer/${OBSERVER_CHANNEL_SLUG}/${section}`),
      changeFrequency: "hourly" as const,
      priority: 0.7,
    })),
  ];
}
