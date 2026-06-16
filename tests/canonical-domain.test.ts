import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canonicalHostFor,
  canonicalUrlFor,
  CANONICAL_DOMAIN,
  LEGACY_DOMAIN,
  LEGACY_DOMAIN_EXPIRES_ON,
  PERMANENT_DOMAIN_REDIRECT_STATUS,
} from "../lib/canonical-domain";

test("maps the legacy apex domain to the canonical apex domain", () => {
  assert.equal(canonicalHostFor(LEGACY_DOMAIN), CANONICAL_DOMAIN);
});

test("preserves legacy subdomain labels on the canonical domain", () => {
  assert.equal(canonicalHostFor(`www.${LEGACY_DOMAIN}`), `www.${CANONICAL_DOMAIN}`);
  assert.equal(canonicalHostFor(`api.stage.${LEGACY_DOMAIN}`), `api.stage.${CANONICAL_DOMAIN}`);
});

test("does not redirect canonical or unrelated domains", () => {
  assert.equal(canonicalHostFor(CANONICAL_DOMAIN), null);
  assert.equal(canonicalHostFor("example.com"), null);
});

test("builds permanent HTTPS redirects that preserve path and query", () => {
  const redirectUrl = canonicalUrlFor(
    `http://api.${LEGACY_DOMAIN}:3000/.well-known/tokamak-private-state/channel-workspace/1/2/manifest.json?cache=skip`,
  );

  assert.equal(
    redirectUrl?.toString(),
    `https://api.${CANONICAL_DOMAIN}/.well-known/tokamak-private-state/channel-workspace/1/2/manifest.json?cache=skip`,
  );
  assert.equal(PERMANENT_DOMAIN_REDIRECT_STATUS, 308);
  assert.equal(LEGACY_DOMAIN_EXPIRES_ON, "2027-05-21");
});
