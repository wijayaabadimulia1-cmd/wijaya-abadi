interface PromoSiteRecord<T> {
  host: string;
  promos: T[];
}

interface PromoDatabase<T> {
  promos?: T[];
  promoSites?: PromoSiteRecord<T>[];
}

function normalizeHost(hostname: string) {
  return String(hostname || '').trim().toLowerCase().replace(/:\d+$/, '').replace(/^www\./, '');
}

export function getSitePromos<T>(
  db: PromoDatabase<T>,
  hostname: string,
  canonicalHostname: string,
): T[] {
  const host = normalizeHost(hostname);
  const canonicalHost = normalizeHost(canonicalHostname);
  if (host && host !== canonicalHost) {
    const site = db.promoSites?.find((item) => normalizeHost(item.host) === host);
    if (site && Array.isArray(site.promos)) return site.promos;
  }
  return Array.isArray(db.promos) ? db.promos : [];
}

export function setSitePromos<T>(
  db: PromoDatabase<T>,
  hostname: string,
  canonicalHostname: string,
  promos: T[],
) {
  const host = normalizeHost(hostname);
  const canonicalHost = normalizeHost(canonicalHostname);
  if (!host || host === canonicalHost) {
    db.promos = promos;
    return;
  }

  const sites = Array.isArray(db.promoSites) ? db.promoSites : [];
  const index = sites.findIndex((item) => normalizeHost(item.host) === host);
  if (index < 0) sites.push({ host, promos });
  else sites[index] = { ...sites[index], host, promos };
  db.promoSites = sites;
}
