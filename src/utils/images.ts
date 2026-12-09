const UPLOADS_PREFIX = '/uploads/';
const FIRST_PARTY_UPLOAD_HOSTS = new Set([
  'kreditmotorhonda.tech',
  'kreditmotorhonda.id',
  'solusikreditmotor.cloud',
  'www.kreditmotorhonda.tech',
  'www.kreditmotorhonda.id',
  'www.solusikreditmotor.cloud',
]);

function getSupportedUploadFilename(source: string): string | undefined {
  let pathname: string;
  if (source.startsWith(UPLOADS_PREFIX)) {
    pathname = source.split(/[?#]/, 1)[0];
  } else {
    try {
      const url = new URL(source);
      if (url.protocol !== 'https:' || !FIRST_PARTY_UPLOAD_HOSTS.has(url.hostname.toLowerCase())) return undefined;
      pathname = url.pathname;
    } catch {
      return undefined;
    }
  }

  if (!pathname.startsWith(UPLOADS_PREFIX)) return undefined;
  const filename = pathname.slice(UPLOADS_PREFIX.length);
  if (filename.includes('/') || filename.includes('\\') || !/\.(?:jpe?g|png|webp)$/i.test(filename)) return undefined;
  return filename;
}

export function responsiveUploadImageUrl(source: string, width: number): string {
  const filename = getSupportedUploadFilename(source);
  if (!filename) return source;
  return `/media/${encodeURIComponent(filename)}?width=${width}`;
}

export function responsiveUploadImageSrcSet(source: string, widths: number[]): string | undefined {
  if (!getSupportedUploadFilename(source)) return undefined;
  return widths
    .map((width) => `${responsiveUploadImageUrl(source, width)} ${width}w`)
    .join(', ');
}