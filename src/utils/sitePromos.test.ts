import assert from 'node:assert/strict';
import test from 'node:test';
import { getSitePromos, setSitePromos } from './sitePromos';

test('a non-canonical site keeps its existing promo list when it is first edited', () => {
  const sharedPromo = { id: 'shared', title: 'Promo lama' };
  const sitePromo = { id: 'site', title: 'Promo khusus domain' };
  const db = { promos: [sharedPromo] };

  const promos = getSitePromos(db, 'www.kreditmotorhonda.id', 'kreditmotorhonda.tech');
  setSitePromos(db, 'www.kreditmotorhonda.id', 'kreditmotorhonda.tech', [...promos, sitePromo]);

  assert.deepEqual(getSitePromos(db, 'kreditmotorhonda.id', 'kreditmotorhonda.tech'), [sharedPromo, sitePromo]);
  assert.deepEqual(getSitePromos(db, 'kreditmotorhonda.tech', 'kreditmotorhonda.tech'), [sharedPromo]);
});

test('an explicitly empty site promo list does not fall back to shared promos', () => {
  const db = {
    promos: [{ id: 'shared', title: 'Promo bersama' }],
    promoSites: [{ host: 'solusikreditmotor.cloud', promos: [] }],
  };

  assert.deepEqual(getSitePromos(db, 'solusikreditmotor.cloud', 'kreditmotorhonda.tech'), []);
});

test('canonical-site promo writes update the legacy list without creating a site override', () => {
  const db = { promos: [{ id: 'old', title: 'Promo lama' }] };
  const promos = [{ id: 'new', title: 'Promo baru' }];

  setSitePromos(db, 'kreditmotorhonda.tech', 'kreditmotorhonda.tech', promos);

  assert.deepEqual(db.promos, promos);
  assert.equal(Object.prototype.hasOwnProperty.call(db, 'promoSites'), false);
});
