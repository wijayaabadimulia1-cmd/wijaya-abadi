import crypto from 'node:crypto';
import { appendFile } from 'node:fs/promises';
import { fetchJsonWithRetry } from './search-console-http.mjs';

const secret = process.env.GSC_SERVICE_ACCOUNT_JSON;
const siteUrl = process.env.GSC_SITE_URL || 'sc-domain:kreditmotorhonda.tech';
const sitemapUrl = process.env.GSC_SITEMAP_URL || 'https://kreditmotorhonda.tech/sitemap.xml';
if (!secret) throw new Error('Missing GSC_SERVICE_ACCOUNT_JSON secret.');

const account = JSON.parse(secret);
const now = Math.floor(Date.now() / 1000);
const b64 = (value) => Buffer.from(value).toString('base64url');
const unsigned = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({
  iss: account.client_email,
  scope: 'https://www.googleapis.com/auth/webmasters.readonly',
  aud: 'https://oauth2.googleapis.com/token',
  iat: now,
  exp: now + 3600,
}))}`;
const signer = crypto.createSign('RSA-SHA256');
signer.update(unsigned);
signer.end();
const assertion = `${unsigned}.${signer.sign(account.private_key, 'base64url')}`;
const { body: tokenBody } = await fetchJsonWithRetry('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
}, {
  requestLabel: 'Google OAuth token request',
});

const sitemapResponse = await fetch(sitemapUrl);
if (!sitemapResponse.ok) throw new Error(`Sitemap returned HTTP ${sitemapResponse.status}`);
const xml = await sitemapResponse.text();
const propertyDomain = siteUrl.startsWith('sc-domain:') ? siteUrl.slice('sc-domain:'.length).toLowerCase() : null;
const urls = [...new Set([...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map((match) => match[1].trim()))]
  .filter((url) => {
    if (!/^https:\/\//i.test(url)) return false;
    if (!propertyDomain) return url.startsWith(siteUrl);
    const hostname = new URL(url).hostname.toLowerCase();
    return hostname === propertyDomain || hostname.endsWith(`.${propertyDomain}`);
  })
  .slice(0, 1900);
if (!urls.length) throw new Error('Sitemap has no eligible URLs.');

const results = [];
const inspectionFailures = [];
for (const inspectionUrl of urls) {
  try {
    const { body } = await fetchJsonWithRetry('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenBody.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ inspectionUrl, siteUrl, languageCode: 'id-ID' }),
    }, {
      requestLabel: `Inspection for ${inspectionUrl}`,
    });
    const status = body.inspectionResult?.indexStatusResult || {};
    results.push({ url: inspectionUrl, verdict: status.verdict || 'UNKNOWN', coverage: status.coverageState || '', indexing: status.indexingState || '', canonical: status.googleCanonical || status.userCanonical || '' });
  } catch (error) {
    if (!error?.retryable) throw error;
    const message = error instanceof Error ? error.message : String(error);
    inspectionFailures.push({ url: inspectionUrl, message });
    console.error(message);
  }
}

const passed = results.filter((item) => item.verdict === 'PASS').length;
console.log(`Completed ${results.length + inspectionFailures.length} URL inspections: ${results.length} successful, ${inspectionFailures.length} failed; ${passed} returned PASS.`);
for (const item of results.filter((result) => result.verdict !== 'PASS')) {
  console.warn(
    `Search Console ${item.verdict}: ${item.url}; coverage=${item.coverage || 'unknown'}; indexing=${item.indexing || 'unknown'}; canonical=${item.canonical || 'unknown'}`
  );
}
if (process.env.GITHUB_STEP_SUMMARY) {
  const rows = results.map((item) => `| [${new URL(item.url).pathname}](${item.url}) | ${item.verdict} | ${item.coverage} | ${item.indexing} | ${item.canonical || '-'} |`);
  await appendFile(process.env.GITHUB_STEP_SUMMARY, [
    '# Search Console URL Inspection', '',
    `Completed ${results.length + inspectionFailures.length} URL inspections for ${siteUrl}: ${results.length} successful, ${inspectionFailures.length} failed; ${passed} returned PASS.`, '',
    'Workflow success means the inspection API completed; PASS indicates Google currently reports the URL as indexed. This does not request indexing.', '',
    '| URL | Verdict | Coverage | Indexing | Canonical |', '| --- | --- | --- | --- | --- |', ...rows, '',
    ...(inspectionFailures.length
      ? ['## Inspection failures', '', ...inspectionFailures.map((item) => `- [${item.url}](${item.url}): ${item.message}`), '']
      : []),
  ].join('\n'));
}

if (inspectionFailures.length) process.exitCode = 1;
