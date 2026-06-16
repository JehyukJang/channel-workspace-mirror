import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedObserverCostConfig, getCachedObserverDashboard } from "@/lib/observer/cached-queries";
import { overviewDashboardOptions } from "@/lib/observer/request-options";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site-metadata";
import { ObserverOverview } from "./observer/[slug]/observer-view";

const OBSERVER_CHANNEL_SLUG = "the-great-first-channel";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
};

export default async function Home() {
  const costConfig = await getCachedObserverCostConfig(OBSERVER_CHANNEL_SLUG);
  const dashboard = await getCachedObserverDashboard(
    OBSERVER_CHANNEL_SLUG,
    overviewDashboardOptions(costConfig),
    costConfig,
    "page",
  );
  if (!dashboard) {
    notFound();
  }

  return <ObserverOverview dashboard={dashboard} />;
}
