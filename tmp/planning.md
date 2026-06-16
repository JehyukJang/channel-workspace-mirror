# Tonigma SEO, AEO, and GEO Update Plan

## Audience

This plan is for maintainers and operators responsible for the Tonigma channel observer deployment,
Vercel domain configuration, and search/answer-engine indexing after the migration from `tonnel.io`
to `tonigma.network`.

## Context

- Canonical production domain: `https://tonigma.network`
- Observer subdomain: `https://observer.tonigma.network`
- Legacy domain expiration: `tonnel.io` expires on 2027-05-21.
- Current repository behavior: requests routed to this deployment from `tonnel.io` and
  `*.tonnel.io` are redirected with HTTP `308` to the matching `tonigma.network` host.
- Current risk: both `tonigma.network` and `observer.tonigma.network` serve the application, so
  canonical metadata and sitemap entries must clearly identify the preferred URLs.

## Goals

1. Consolidate indexing signals on Tonigma domains.
2. Preserve legacy URL equity through stable permanent redirects until at least 2027-05-21.
3. Improve answer-engine readability for direct answers about Tonigma's public observer.
4. Improve generative-engine context by exposing concise, machine-readable project and route
   descriptions.
5. Avoid changing protocol paths used by the private-state CLI.

## Decisions Required Before Implementation

1. Choose the canonical host policy:
   - Recommended: use `https://tonigma.network` as the canonical host for the root observer UI and
     public protocol URLs.
   - Alternative: use `https://observer.tonigma.network` as the canonical host for observer UI pages
     and keep `https://tonigma.network` as an alias.
2. Confirm whether `tonigma.network` should redirect to `observer.tonigma.network` or keep serving
   the same app.
3. Confirm whether the airdrop project will separately migrate `tonnel.io`, `www.tonnel.io`, and
   `airdrop.tonnel.io` to matching Tonigma hosts. This repository cannot redirect domains that
   Vercel routes to another project.

## Repository Work

### SEO

1. Add `metadataBase` to `app/layout.tsx` using the selected canonical host.
2. Add canonical URL metadata through `alternates.canonical` for the root route and observer routes.
3. Add Open Graph metadata:
   - `siteName: "Tonigma"`
   - `type: "website"`
   - canonical URL
   - concise title and description
4. Add Twitter/X card metadata with the same canonical title and description.
5. Add `app/sitemap.ts` with only canonical, indexable URLs:
   - `/`
   - `/observer/the-great-first-channel`
   - high-value observer section pages if they should be indexed
6. Update `app/robots.ts`:
   - keep API and verbose event pages disallowed
   - include `sitemap: "https://<canonical-host>/sitemap.xml"`
7. Add tests for sitemap URL host and robots sitemap output if the implementation stays in typed
   Next.js metadata route functions.
8. Verify that legacy URLs return `308` and canonical URLs return `200`.

### AEO

1. Add concise, answer-oriented copy to the root/observer overview where appropriate:
   - what Tonigma is
   - what the public observer verifies
   - what data is public and what is not deanonymized
2. Add `WebSite` JSON-LD with:
   - `name: "Tonigma"`
   - `url: "https://<canonical-host>"`
   - `description`
3. Add `SoftwareApplication` or `WebApplication` JSON-LD only if the product positioning is meant to
   be application-like rather than purely informational.
4. Avoid marketing claims that are not directly supported by the public observer data.

### GEO

1. Add `llms.txt` at the canonical host with:
   - project name
   - canonical domain
   - short purpose statement
   - important public routes
   - non-goals and privacy boundaries
2. Add a compact project facts section that AI systems can quote without interpreting UI tables:
   - Tonigma exposes public L1 channel activity.
   - Tonigma serves channel workspace mirror artifacts through stable well-known protocol paths.
   - The observer does not deanonymize private note transfers.
3. Keep generated-engine content aligned with README and UI language to avoid contradictory answers.
4. Revisit `llms.txt` after any product-positioning changes.

## External Work

1. Google Search Console:
   - add and verify `tonigma.network`
   - add and verify `observer.tonigma.network` if it remains separately served
   - keep `tonnel.io` and `observer.tonnel.io` verified during migration
   - use Change of Address for the relevant legacy property when Google supports the exact property
     relationship
   - submit the new sitemap
2. Bing Webmaster Tools:
   - add Tonigma properties
   - submit the sitemap
3. Vercel:
   - confirm domain aliases for the selected canonical host
   - confirm legacy aliases stay assigned until at least 2027-05-21
   - configure project-level redirects if a host should be redirected before reaching the app
4. External references:
   - update GitHub repository description and website link
   - update docs, dashboards, monitoring links, social profiles, and operator runbooks
   - coordinate the separate airdrop project migration for `tonnel.io`, `www.tonnel.io`, and
     `airdrop.tonnel.io`

## Verification Checklist

Run after implementation and deployment:

```bash
curl -I https://tonigma.network/
curl -I https://tonigma.network/api/health
curl -I https://tonigma.network/robots.txt
curl -I https://tonigma.network/sitemap.xml
curl -I https://observer.tonnel.io/api/health
curl -I https://observer.tonnel.io/.well-known/tokamak-private-state/channel-workspace/<chainId>/<channelId>/manifest.json
```

Expected results:

- Canonical URLs return `200`.
- Legacy URLs routed to this deployment return `308`.
- Legacy redirect `Location` headers preserve path and query string.
- `robots.txt` includes the canonical sitemap URL.
- `sitemap.xml` contains only canonical URLs.
- The build output still includes the proxy.

## Rollout Sequence

1. Decide canonical host policy.
2. Implement metadata, sitemap, robots, JSON-LD, and optional `llms.txt`.
3. Run `npm test`, `npm run lint`, and `npm run build`.
4. Deploy to Vercel production.
5. Verify HTTP responses and rendered metadata.
6. Submit sitemap and domain migration signals to search engines.
7. Monitor Search Console indexing, redirect errors, and page duplication reports for at least four
   weeks.
