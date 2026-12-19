import assert from 'node:assert/strict';
import test from 'node:test';
import { getMotorSeoContent } from './motorSeoContent';

test('motor SEO copy reflects each website focus without exceeding metadata limits', () => {
  const hosts = [
    'kreditmotorhonda.tech',
    'wijaya.kreditmotorhonda.tech',
    'kreditmotorhonda.id',
    'solusikreditmotor.cloud',
  ];
  const content = hosts.map((host) => getMotorSeoContent(host, 'Honda Beat', 'Honda Wijaya Abadi'));

  assert.equal(new Set(content.map((item) => item.title)).size, hosts.length);
  assert.equal(new Set(content.map((item) => item.description)).size, hosts.length);
  for (const item of content) {
    assert.ok(item.title.length <= 70);
    assert.ok(item.description.length <= 160);
    assert.ok(item.guidanceTitle.length > 0);
    assert.ok(item.guidanceText.length > 0);
  }
});

test('www aliases keep the same SEO focus as their canonical host', () => {
  assert.deepEqual(
    getMotorSeoContent('www.solusikreditmotor.cloud', 'Honda Beat', 'Honda Wijaya Abadi'),
    getMotorSeoContent('solusikreditmotor.cloud', 'Honda Beat', 'Honda Wijaya Abadi'),
  );
});
