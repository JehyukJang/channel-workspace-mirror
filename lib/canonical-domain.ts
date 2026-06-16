const OLD_DOMAIN = "tonnel.io";
const NEW_DOMAIN = "tonigma.network";

export const CANONICAL_DOMAIN = NEW_DOMAIN;
export const LEGACY_DOMAIN = OLD_DOMAIN;
export const LEGACY_DOMAIN_EXPIRES_ON = "2027-05-21";
export const PERMANENT_DOMAIN_REDIRECT_STATUS = 308;

export function canonicalHostFor(hostname: string) {
  const normalized = hostname.toLowerCase();
  if (normalized === OLD_DOMAIN) {
    return NEW_DOMAIN;
  }
  if (normalized.endsWith(`.${OLD_DOMAIN}`)) {
    return `${normalized.slice(0, -OLD_DOMAIN.length)}${NEW_DOMAIN}`;
  }
  return null;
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
