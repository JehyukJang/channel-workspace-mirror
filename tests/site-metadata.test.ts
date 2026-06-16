import assert from "node:assert/strict";
import { test } from "node:test";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import {
  CANONICAL_OBSERVER_ORIGIN,
  canonicalUrl,
  INDEXABLE_OBSERVER_SECTION_IDS,
  OBSERVER_CHANNEL_SLUG,
} from "../lib/site-metadata";

test("formats canonical observer URLs", () => {
  assert.equal(canonicalUrl("/"), `${CANONICAL_OBSERVER_ORIGIN}/`);
  assert.equal(
    canonicalUrl(`/observer/${OBSERVER_CHANNEL_SLUG}`),
    `${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}`,
  );
});

test("robots output includes the canonical sitemap URL", () => {
  const output = robots();
  assert.equal(output.sitemap, `${CANONICAL_OBSERVER_ORIGIN}/sitemap.xml`);
  assert.deepEqual(output.rules, {
    userAgent: "*",
    allow: [
      "/",
      "/.well-known/tokamak-private-state/channel-workspace/",
    ],
    disallow: [
      "/api/",
      "/observer/*/events",
    ],
  });
});

test("sitemap output includes only canonical observer URLs", () => {
  const urls = sitemap().map((entry) => entry.url);
  assert.equal(urls[0], `${CANONICAL_OBSERVER_ORIGIN}/`);
  assert.ok(urls.includes(`${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}`));
  for (const section of INDEXABLE_OBSERVER_SECTION_IDS) {
    assert.ok(urls.includes(`${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}/${section}`));
  }
  assert.equal(urls.some((url) => url.includes("tonnel.io")), false);
  assert.equal(urls.some((url) => url.includes("tonigma.network") && !url.startsWith(CANONICAL_OBSERVER_ORIGIN)), false);
});
