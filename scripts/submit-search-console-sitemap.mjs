import crypto from 'node:crypto';

const secret = process.env.GSC_SERVICE_ACCOUNT_JSON;
const siteUrl = process.env.GSC_SITE_URL;
const sitemapUrl = process.env.GSC_SITEMAP_URL;

if (!secret) throw new Error('Missing GSC_SERVICE_ACCOUNT_JSON secret.');
if (!siteUrl) throw new Error('Missing GSC_SITE_URL.');
if (!sitemapUrl) throw new Error('Missing GSC_SITEMAP_URL.');

const account = JSON.parse(secret);
const now = Math.floor(Date.now() / 1000);
const b64 = (value) => Buffer.from(value).toString('base64url');
const unsigned = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({
  iss: account.client_email,
  scope: 'https://www.googleapis.com/auth/webmasters',
  aud: 'https://oauth2.googleapis.com/token',
  iat: now,
  exp: now + 3600,
}))}`;
const signer = crypto.createSign('RSA-SHA256');
signer.update(unsigned);
signer.end();
const assertion = `${unsigned}.${signer.sign(account.private_key, 'base64url')}`;
const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
});
const tokenBody = await tokenResponse.json();
if (!tokenResponse.ok) throw new Error(`OAuth failed: ${JSON.stringify(tokenBody)}`);

const sitemapApiUrl = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
const headers = { Authorization: `Bearer ${tokenBody.access_token}` };
const submitResponse = await fetch(sitemapApiUrl, { method: 'PUT', headers });
if (!submitResponse.ok) {
  const errorBody = await submitResponse.text();
  throw new Error(`Sitemap submission failed for ${sitemapUrl}: HTTP ${submitResponse.status} ${errorBody}`);
}

console.log(`Submitted sitemap ${sitemapUrl} to Search Console property ${siteUrl}.`);
const statusResponse = await fetch(sitemapApiUrl, { headers });
if (!statusResponse.ok) {
  const errorBody = await statusResponse.text();
  throw new Error(`Sitemap was submitted, but status verification failed: HTTP ${statusResponse.status} ${errorBody}`);
}

const status = await statusResponse.json();
console.log(JSON.stringify({
  siteUrl,
  path: status.path,
  lastSubmitted: status.lastSubmitted,
  isPending: status.isPending,
  errors: status.errors,
  warnings: status.warnings,
}, null, 2));
