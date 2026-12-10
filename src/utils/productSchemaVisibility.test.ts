import assert from 'node:assert/strict';
import test from 'node:test';
import { shouldIncludeProductSchema } from './productSchemaVisibility';

test('Product schema is excluded from the reported Solusi root domain and www alias', () => {
  assert.equal(shouldIncludeProductSchema('solusikreditmotor.cloud'), false);
  assert.equal(shouldIncludeProductSchema('www.solusikreditmotor.cloud'), false);
  assert.equal(shouldIncludeProductSchema('WWW.SOLUSIKREDITMOTOR.CLOUD'), false);
});

test('Product schema remains enabled for other websites', () => {
  assert.equal(shouldIncludeProductSchema('kreditmotorhonda.tech'), true);
  assert.equal(shouldIncludeProductSchema('kreditmotorhonda.id'), true);
});
