import assert from 'node:assert/strict';
import test from 'node:test';
import { fitSeoDescription, fitSeoTitle } from './seoMetadata';

test('SEO titles are normalized and limited to 70 characters at word boundaries', () => {
  const source = 'Honda Vario Terbaru 2026: Tipe, Fitur & Kredit Bandung | Wijaya Abadi Mulia';
  const title = fitSeoTitle(` ${source} `);

  assert.ok(title.length <= 70);
  assert.equal(source.startsWith(title), true);
  assert.equal(title.endsWith(' '), false);
});

test('SEO descriptions are normalized and shortened to 160 characters with an ellipsis', () => {
  const source = `${'Panduan kredit motor Honda Bandung.  '.repeat(12)}`.replace(/\s+/g, ' ').trim();
  const description = fitSeoDescription(` ${source} `);

  assert.ok(description.length <= 160);
  assert.equal(description.endsWith('...'), true);
  assert.equal(source.startsWith(description.slice(0, -3)), true);
  assert.equal(description.slice(0, -3).endsWith(' '), false);
});

test('SEO metadata keeps concise descriptions unchanged apart from whitespace', () => {
  assert.equal(fitSeoTitle('Judul   singkat'), 'Judul singkat');
  assert.equal(fitSeoDescription(' Ringkasan   singkat. '), 'Ringkasan singkat.');
});
