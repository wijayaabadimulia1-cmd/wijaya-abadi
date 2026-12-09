import test from 'node:test';
import assert from 'node:assert/strict';

import { MAX_HERO_IMAGES } from '../constants';
import { FIF_DP_PERCENTAGES } from '../services/fifPriceList';
import { responsiveUploadImageSrcSet, responsiveUploadImageUrl } from '../utils/images';
import { filterCatalogMotors } from './CatalogSection';

test('new dp percentages and hero upload limit are configured', () => {
  assert.deepEqual(FIF_DP_PERCENTAGES, [10, 13, 15, 20, 25]);
  assert.equal(MAX_HERO_IMAGES, 15);
});

test('motor without photo still remains visible in catalog results', () => {
  const motors = [
    {
      id: 'motor-1',
      name: 'Beat Street',
      category: 'Skutik',
      description: 'Motor harian yang praktis.',
      specs: ['125cc'],
      image: '',
      images: [],
      is_bestseller: false,
      numericPrice: 18000000,
      price: 'Rp 18.000.000',
    },
    {
      id: 'motor-2',
      name: 'Vario 125',
      category: 'Skutik',
      description: 'Motor matik premium.',
      specs: ['125cc'],
      image: '/uploads/vario.jpg',
      images: ['/uploads/vario.jpg'],
      is_bestseller: true,
      numericPrice: 22000000,
      price: 'Rp 22.000.000',
    },
  ] as any;

  const filtered = filterCatalogMotors(motors, 'Semua', '');

  assert.equal(filtered.length, 2);
  assert.deepEqual(filtered.map((motor) => motor.id), ['motor-1', 'motor-2']);
});

test('default catalog order follows admin configuration and leaves new motors at the end', () => {
  const motors = [
    { id: 'motor-1', name: 'Beat', category: 'Skutik', description: '', specs: [], image: '', price: 'Rp 1', numericPrice: 1 },
    { id: 'motor-2', name: 'Vario', category: 'Skutik', description: '', specs: [], image: '', price: 'Rp 2', numericPrice: 2 },
    { id: 'motor-3', name: 'PCX', category: 'Skutik', description: '', specs: [], image: '', price: 'Rp 3', numericPrice: 3 },
  ] as any;

  const filtered = filterCatalogMotors(motors, 'Semua', '', 'default', ['motor-3', 'motor-1', 'deleted-motor']);

  assert.deepEqual(filtered.map((motor) => motor.id), ['motor-3', 'motor-1', 'motor-2']);
});

test('responsive upload URLs optimize relative and first-party absolute upload paths', () => {
  assert.equal(responsiveUploadImageUrl('/uploads/motor.jpg', 640), '/media/motor.jpg?width=640');
  assert.equal(
    responsiveUploadImageUrl('https://kreditmotorhonda.tech/uploads/motor.jpg?version=1', 640),
    '/media/motor.jpg?width=640',
  );
  assert.equal(
    responsiveUploadImageSrcSet('https://solusikreditmotor.cloud/uploads/motor.png', [320, 640]),
    '/media/motor.png?width=320 320w, /media/motor.png?width=640 640w',
  );
  assert.equal(responsiveUploadImageUrl('/uploads/motor.jpg', 240), '/media/motor.jpg?width=240');
});

test('responsive upload URLs leave external and unsupported paths unchanged', () => {
  const externalImage = 'https://images.example.com/motor.jpg';
  assert.equal(responsiveUploadImageUrl(externalImage, 640), externalImage);
  assert.equal(responsiveUploadImageSrcSet(externalImage, [320, 640]), undefined);
  assert.equal(responsiveUploadImageUrl('/uploads/nested/motor.jpg', 640), '/uploads/nested/motor.jpg');
});
