import assert from 'node:assert/strict';
import test from 'node:test';
import { handleRequest, isPublic } from './server.mjs';

const origin = 'https://shop.example';
const release = Date.parse('2030-04-05T09:00:00Z');
const tray = '/products/studio-tray';

test('future product becomes visible across all surfaces at release', () => {
  for (const surface of ['/', '/sitemap.xml']) {
    assert.ok(!handleRequest(surface, release - 1, origin)[2].includes(tray));
    assert.ok(handleRequest(surface, release, origin)[2].includes(tray));
  }
  assert.equal(handleRequest(tray, release - 1, origin)[0], 404);
  assert.equal(handleRequest(tray, release, origin)[0], 200);
});

test('draft and unknown products have identical public responses', () => {
  assert.deepEqual(handleRequest('/products/desk-tile', release, origin),
    handleRequest('/products/unknown', release, origin));
  assert.ok(!handleRequest('/', release, origin)[2].includes('desk-tile'));
  assert.ok(!handleRequest('/sitemap.xml', release, origin)[2].includes('desk-tile'));
});

test('rejects malformed release data and emits canonical sitemap URLs', () => {
  assert.equal(isPublic({ state: 'published', release: 'invalid' }, release), false);
  assert.ok(handleRequest('/sitemap.xml', release, origin)[2].includes(`<loc>${origin}${tray}</loc>`));
});
