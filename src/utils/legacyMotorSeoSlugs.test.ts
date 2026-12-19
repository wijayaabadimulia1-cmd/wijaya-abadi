import assert from 'node:assert/strict';
import test from 'node:test';
import { getLegacyMotorSeoSlug } from './legacyMotorSeoSlugs';

test('legacy product URLs resolve only to their current catalog slugs', () => {
  assert.equal(
    getLegacyMotorSeoSlug('honda-new-stylo-160-abs-bandung'),
    'honda-stylo-160-abs-bandung',
  );
  assert.equal(
    getLegacyMotorSeoSlug('honda-cbr-150r-abs-red-bandung'),
    'honda-cbr-150r-abs-rd-bandung',
  );
  assert.equal(
    getLegacyMotorSeoSlug('honda-scoopy-prestige-styish-bandung'),
    'honda-scoopy-prestige-stylish-bandung',
  );
});

test('unmapped slugs stay not found rather than redirecting to an unrelated product', () => {
  assert.equal(getLegacyMotorSeoSlug('honda-cb150x-bandung'), undefined);
  assert.equal(getLegacyMotorSeoSlug('not-a-product'), undefined);
});
