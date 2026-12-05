function fitSeoText(value: string, maxLength: number, suffix: string) {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;

  const contentLength = maxLength - suffix.length;
  const candidate = text.slice(0, contentLength);
  const wordBoundary = candidate.lastIndexOf(' ');
  const end = wordBoundary >= contentLength * 0.65 ? wordBoundary : contentLength;
  return `${candidate.slice(0, end).trimEnd()}${suffix}`;
}

export function fitSeoTitle(value: string) {
  return fitSeoText(value, 70, '');
}

export function fitSeoDescription(value: string) {
  return fitSeoText(value, 160, '...');
}
