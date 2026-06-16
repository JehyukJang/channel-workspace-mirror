import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedObserverCostConfig, getCachedObserverDashboard } from "@/lib/observer/cached-queries";
import { overviewDashboardOptions } from "@/lib/observer/request-options";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site-metadata";
import { ObserverOverview } from "./observer-view";

export const revalidate = 3600;

export function generateStaticParams() {
  return [{ slug: "the-great-first-channel" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const path = `/observer/${slug}`;
  return {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: path,
    },
  };
}

export default async function ObserverChannelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const costConfig = await getCachedObserverCostConfig(slug);
  const dashboard = await getCachedObserverDashboard(slug, overviewDashboardOptions(costConfig), costConfig, "page");
  if (!dashboard) {
    notFound();
  }

  return <ObserverOverview dashboard={dashboard} />;
}
