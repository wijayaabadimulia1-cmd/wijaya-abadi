import type { Article, Promo } from '../types';
import { fitSeoDescription, fitSeoTitle } from './seoMetadata';

export function slugifyPromoTitle(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('id-ID')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63)
    .replace(/-+$/g, '');
}

export function getPromoSlug(
  promo: Pick<Promo, 'id' | 'slug' | 'title'>,
  promos: readonly Pick<Promo, 'id' | 'slug' | 'title'>[] = [promo],
) {
  const savedSlug = slugifyPromoTitle(String(promo.slug || ''));
  if (savedSlug) return savedSlug;

  const titleSlug = slugifyPromoTitle(String(promo.title || ''));
  if (!titleSlug) return slugifyPromoTitle(String(promo.id || '')) || 'promo';
  const baseSlug = titleSlug;
  const matchingPromos = promos.filter((item) => slugifyPromoTitle(item.title || '') === titleSlug);
  const duplicateIndex = matchingPromos.findIndex((item) => item.id === promo.id);
  return duplicateIndex > 0 ? `${baseSlug}-${duplicateIndex + 1}` : baseSlug;
}

export function createUniquePromoSlug(title: string, promos: readonly Promo[], excludeId?: string) {
  const baseSlug = slugifyPromoTitle(title) || 'promo';
  const usedSlugs = new Set(
    promos
      .filter((promo) => promo.id !== excludeId)
      .map((promo) => getPromoSlug(promo, promos)),
  );
  let slug = baseSlug;
  let suffix = 2;
  while (usedSlugs.has(slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export function generateArticleSeoMetadata(article: Partial<Article>, siteKeywords = '') {
  const title = String(article.title || '').trim();
  const excerpt = String(article.excerpt || '').trim();
  const content = String(article.content || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const keywords = [
    title,
    String(article.category || '').trim(),
    ...siteKeywords.split(',').map((keyword) => keyword.trim()),
  ].filter((keyword, index, values) => keyword && values.indexOf(keyword) === index);

  return {
    metaTitle: title.slice(0, 200),
    metaDescription: fitSeoDescription(excerpt || content),
    metaKeywords: keywords.join(', ').slice(0, 500),
  };
}

export function generatePromoSeoMetadata(promo: Promo, siteName = 'Honda Wijaya Abadi Mulia Motor') {
  const title = String(promo.title || '').trim();
  const details = [
    promo.discountValue ? `Penawaran ${promo.discountValue}.` : '',
    String(promo.description || '').trim(),
    promo.terms ? `Syarat dan ketentuan: ${String(promo.terms).trim()}.` : '',
  ].filter(Boolean);

  return {
    title: fitSeoTitle(`${title} | Promo Motor Honda Bandung`),
    description: fitSeoDescription(details.join(' ') || `Lihat detail promo motor Honda ${title}.`),
    keywords: [
      title,
      String(promo.discountValue || '').trim(),
      'promo motor Honda Bandung',
      'promo kredit motor Honda Bandung',
      siteName.trim(),
    ].filter((keyword, index, values) => keyword && values.indexOf(keyword) === index).join(', ').slice(0, 500),
  };
}
