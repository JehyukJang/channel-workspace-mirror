import {
  CANONICAL_OBSERVER_ORIGIN,
  OBSERVER_CHANNEL_SLUG,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/site-metadata";

const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

Canonical observer domain: ${CANONICAL_OBSERVER_ORIGIN}

Important routes:
- ${CANONICAL_OBSERVER_ORIGIN}/
- ${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}
- ${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}/channel
- ${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}/bridge
- ${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}/participants
- ${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}/upgrades
- ${CANONICAL_OBSERVER_ORIGIN}/observer/${OBSERVER_CHANNEL_SLUG}/notices
- ${CANONICAL_OBSERVER_ORIGIN}/.well-known/tokamak-private-state/channel-workspace/<chainId>/<channelId>/manifest.json

Facts:
- Tonigma exposes public L1 channel activity for observer and review workflows.
- Tonigma serves channel workspace mirror artifacts through stable well-known protocol paths.
- The observer does not deanonymize private note transfers.
- API and verbose event pagination routes are not primary citation targets.
`;

export function GET() {
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
