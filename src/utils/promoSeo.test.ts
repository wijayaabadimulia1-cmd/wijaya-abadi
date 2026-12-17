import assert from 'node:assert/strict';
import test from 'node:test';
import type { Promo } from '../types';
import {
  createUniquePromoSlug,
  generateArticleSeoMetadata,
  generatePromoSeoMetadata,
  getPromoSlug,
  slugifyPromoTitle,
} from './promoSeo';

test('promo slugs are URL-safe and duplicate titles get distinct URLs', () => {
  const promos: Promo[] = [
    { id: 'one', title: 'Promo Kredit Honda: DP 0%', description: '', terms: '' },
    { id: 'two', title: 'Promo Kredit Honda: DP 0%', description: '', terms: '' },
  ];

  assert.equal(slugifyPromoTitle(promos[0].title), 'promo-kredit-honda-dp-0');
  assert.equal(getPromoSlug(promos[0], promos), 'promo-kredit-honda-dp-0');
  assert.equal(getPromoSlug(promos[1], promos), 'promo-kredit-honda-dp-0-2');
  assert.equal(createUniquePromoSlug(promos[0].title, promos), 'promo-kredit-honda-dp-0-3');
});

test('article SEO is generated from its title, excerpt, category, and site keywords', () => {
  const seo = generateArticleSeoMetadata({
    title: 'Tips Merawat Honda Vario',
    category: 'Perawatan',
    excerpt: 'Panduan perawatan berkala Honda Vario.',
  }, 'dealer Honda Bandung, harga motor Honda Bandung');

  assert.deepEqual(seo, {
    metaTitle: 'Tips Merawat Honda Vario',
    metaDescription: 'Panduan perawatan berkala Honda Vario.',
    metaKeywords: 'Tips Merawat Honda Vario, Perawatan, dealer Honda Bandung, harga motor Honda Bandung',
  });
});

test('promo SEO is generated from the promo offer details and respects search snippet limits', () => {
  const seo = generatePromoSeoMetadata({
    id: 'promo-dp-ringan',
    title: 'Promo Kredit Honda DP Ringan',
    description: 'Cicilan dan uang muka bisa dikonsultasikan sesuai tipe motor.',
    terms: 'S&K berlaku',
    discountValue: 'DP ringan',
  });

  assert.ok(seo.title.includes('Promo Kredit Honda DP Ringan'));
  assert.ok(seo.title.length <= 70);
  assert.ok(seo.description.includes('Cicilan dan uang muka'));
  assert.ok(seo.description.length <= 160);
  assert.ok(seo.keywords.includes('promo motor Honda Bandung'));
});
