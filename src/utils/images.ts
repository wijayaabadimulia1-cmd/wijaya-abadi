const UPLOADS_PREFIX = '/uploads/';

function isSupportedUploadImage(source: string): boolean {
  if (!source.startsWith(UPLOADS_PREFIX)) return false;
  const filename = source.slice(UPLOADS_PREFIX.length).split(/[?#]/, 1)[0];
  return /\.(?:jpe?g|png|webp)$/i.test(filename);
}

export function responsiveUploadImageUrl(source: string, width: number): string {
  if (!isSupportedUploadImage(source)) return source;
  const filename = source.slice(UPLOADS_PREFIX.length).split(/[?#]/, 1)[0];
  return `/media/${encodeURIComponent(filename)}?width=${width}`;
}

export function responsiveUploadImageSrcSet(source: string, widths: number[]): string | undefined {
  if (!isSupportedUploadImage(source)) return undefined;
  return widths
    .map((width) => `${responsiveUploadImageUrl(source, width)} ${width}w`)
    .join(', ');
}