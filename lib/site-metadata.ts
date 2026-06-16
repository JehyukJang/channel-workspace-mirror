export const SITE_NAME = "Tonigma";
export const CANONICAL_OBSERVER_ORIGIN = "https://observer.tonigma.network";
export const OBSERVER_CHANNEL_SLUG = "the-great-first-channel";
export const SITE_TITLE = "Tonigma Channel Observer";
export const SITE_DESCRIPTION =
  "Public Tonigma channel observer for L1 channel activity, mirror artifacts, and operational notices.";

export const INDEXABLE_OBSERVER_SECTION_IDS = [
  "channel",
  "bridge",
  "participants",
  "upgrades",
  "notices",
] as const;

export function canonicalUrl(path: string) {
  return new URL(path, CANONICAL_OBSERVER_ORIGIN).toString();
}
