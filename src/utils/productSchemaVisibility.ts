const PRODUCT_SCHEMA_EXCLUDED_HOSTS = new Set(['solusikreditmotor.cloud']);

export function shouldIncludeProductSchema(hostname: string) {
  const host = hostname.toLocaleLowerCase('en-US').replace(/:\d+$/, '').replace(/^www\./, '');
  return !PRODUCT_SCHEMA_EXCLUDED_HOSTS.has(host);
}
