// sendCacheavel: ETag fraco + 304 para GET público (sem banco).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendCacheavel } from '../lib/http.js';

const resFalsa = () => {
  const r = { code: null, headers: null, corpo: null };
  r.writeHead = (c, h) => { r.code = c; r.headers = h; };
  r.end = (b) => { r.corpo = b ?? null; };
  return r;
};

test('sendCacheavel: 200 com ETag e o cabeçalho de cache pedido', () => {
  const res = resFalsa();
  sendCacheavel({ headers: {} }, res, { a: 1 }, { 'Cache-Control': 'public, max-age=60' });
  assert.equal(res.code, 200);
  assert.match(res.headers.ETag, /^W\/"[\w-]+"$/);
  assert.equal(res.headers['Cache-Control'], 'public, max-age=60');
  assert.equal(res.corpo, '{"a":1}');
});

test('sendCacheavel: If-None-Match igual vira 304 sem corpo; corpo diferente muda o ETag', () => {
  const a = resFalsa(); sendCacheavel({ headers: {} }, a, { a: 1 });
  const b = resFalsa(); sendCacheavel({ headers: { 'if-none-match': a.headers.ETag } }, b, { a: 1 });
  assert.equal(b.code, 304); assert.equal(b.corpo, null); assert.equal(b.headers.ETag, a.headers.ETag);
  const c = resFalsa(); sendCacheavel({ headers: { 'if-none-match': a.headers.ETag } }, c, { a: 2 });
  assert.equal(c.code, 200); assert.notEqual(c.headers.ETag, a.headers.ETag);
});
