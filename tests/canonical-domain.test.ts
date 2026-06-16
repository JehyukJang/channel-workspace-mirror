import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canonicalHostFor,
  canonicalUrlFor,
  CANONICAL_DOMAIN,
  CANONICAL_OBSERVER_HOST,
  LEGACY_DOMAIN,
  LEGACY_DOMAIN_EXPIRES_ON,
  PERMANENT_DOMAIN_REDIRECT_STATUS,
} from "../lib/canonical-domain";

test("uses the observer subdomain as the canonical observer host", () => {
  assert.equal(CANONICAL_DOMAIN, "tonigma.network");
  assert.equal(CANONICAL_OBSERVER_HOST, "observer.tonigma.network");
  assert.equal(canonicalHostFor(CANONICAL_OBSERVER_HOST), null);
});

test("temporarily redirects Tonigma root hosts to the canonical observer host", () => {
  assert.equal(canonicalHostFor(CANONICAL_DOMAIN), CANONICAL_OBSERVER_HOST);
  assert.equal(canonicalHostFor(`www.${CANONICAL_DOMAIN}`), CANONICAL_OBSERVER_HOST);
});

test("redirects only the selected legacy hosts to the canonical observer host", () => {
  assert.equal(canonicalHostFor(LEGACY_DOMAIN), CANONICAL_OBSERVER_HOST);
  assert.equal(canonicalHostFor(`www.${LEGACY_DOMAIN}`), CANONICAL_OBSERVER_HOST);
  assert.equal(canonicalHostFor(`observer.${LEGACY_DOMAIN}`), CANONICAL_OBSERVER_HOST);
});

test("does not redirect unrelated legacy subdomains or unrelated domains", () => {
  assert.equal(canonicalHostFor(`airdrop.${LEGACY_DOMAIN}`), null);
  assert.equal(canonicalHostFor(`api.stage.${LEGACY_DOMAIN}`), null);
  assert.equal(canonicalHostFor("example.com"), null);
});

test("builds permanent HTTPS redirects that preserve path and query", () => {
  const redirectUrl = canonicalUrlFor(
    `http://observer.${LEGACY_DOMAIN}:3000/.well-known/tokamak-private-state/channel-workspace/1/2/manifest.json?cache=skip`,
  );

  assert.equal(
    redirectUrl?.toString(),
    `https://${CANONICAL_OBSERVER_HOST}/.well-known/tokamak-private-state/channel-workspace/1/2/manifest.json?cache=skip`,
  );
  assert.equal(PERMANENT_DOMAIN_REDIRECT_STATUS, 308);
  assert.equal(LEGACY_DOMAIN_EXPIRES_ON, "2027-05-21");
});
