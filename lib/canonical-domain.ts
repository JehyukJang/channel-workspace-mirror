const LEGACY_APEX_DOMAIN = "tonnel.io";
const TONIGMA_APEX_DOMAIN = "tonigma.network";
const OBSERVER_CANONICAL_HOST = "observer.tonigma.network";

const REDIRECT_HOSTS = new Map<string, string>([
  [TONIGMA_APEX_DOMAIN, OBSERVER_CANONICAL_HOST],
  [`www.${TONIGMA_APEX_DOMAIN}`, OBSERVER_CANONICAL_HOST],
  [LEGACY_APEX_DOMAIN, OBSERVER_CANONICAL_HOST],
  [`www.${LEGACY_APEX_DOMAIN}`, OBSERVER_CANONICAL_HOST],
  [`observer.${LEGACY_APEX_DOMAIN}`, OBSERVER_CANONICAL_HOST],
]);

export const CANONICAL_DOMAIN = TONIGMA_APEX_DOMAIN;
export const CANONICAL_OBSERVER_HOST = OBSERVER_CANONICAL_HOST;
export const LEGACY_DOMAIN = LEGACY_APEX_DOMAIN;
export const LEGACY_DOMAIN_EXPIRES_ON = "2027-05-21";
export const PERMANENT_DOMAIN_REDIRECT_STATUS = 308;

export function canonicalHostFor(hostname: string) {
  const normalized = hostname.toLowerCase();
  return REDIRECT_HOSTS.get(normalized) ?? null;
}

export function canonicalUrlFor(requestUrl: string) {
  const url = new URL(requestUrl);
  const canonicalHost = canonicalHostFor(url.hostname);
  if (!canonicalHost) {
    return null;
  }
  url.protocol = "https:";
  url.hostname = canonicalHost;
  url.port = "";
  return url;
}
