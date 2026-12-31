import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { bucketIdeas } from '../lib/us-decks.ts';
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../drizzle/0002_neat_nightcrawler.sql', import.meta.url), 'utf8'));
globalThis.testListStore = {
  prepare(sql) {
    const stmt = db.prepare(sql);
    return {
      bind(...args) {
        return { run: () => stmt.run(...args), first: async () => stmt.get(...args) };
      },
    };
  },
  batch: async (arr) => arr.map((v) => v.run()),
};
const hooks = registerHooks({
  resolve(s, c, next) {
    if (s === 'cloudflare:workers')
      return {
        shortCircuit: true,
        url: 'data:text/javascript,export const env={DB:globalThis.testListStore}',
      };
    return next(s, c);
  },
});
const { POST } = await import('../app/api/checklist/route.ts');
hooks.deregister();
after(() => {
  db.close();
  delete globalThis.testListStore;
});
async function call(data, status = 200, origin = 'https://site.invalid') {
  const r = await POST(
    new Request('https://site.invalid/api/checklist', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'content-type': 'application/json', origin },
    }),
  );
  assert.equal(r.status, status);
  assert.match(r.headers.get('cache-control'), /no-store/);
  assert.match(r.headers.get('x-robots-tag'), /noindex/);
  return r.json();
}
const blank = '0'.repeat(bucketIdeas.length);
test('Two devices share changes without overwriting one another, while different lists stay separate', async () => {
  const { id } = await call({ op: 'create', choices: blank });
  const other = await call({ op: 'create', choices: blank });
  assert.notEqual(other.id, id);
  await Promise.all([
    call({ op: 'set', id, index: 0, value: '2' }),
    call({ op: 'set', id, index: 179, value: '1' }),
  ]);
  const row = await call({ op: 'read', id });
  assert.deepEqual(row, { id, version: 3, choices: '2' + '0'.repeat(178) + '1' });
  assert.equal((await call({ op: 'read', id: other.id })).choices, blank);
  assert.equal((await call({ op: 'set', index: 90, value: '1', id })).choices[90], '1');
  db.prepare('UPDATE shared_lists SET expires=1 WHERE id=?').run(id);
  await call({ op: 'read', id }, 404);
  await call({ op: 'set', id, index: 0, value: '0' }, 404);
});
test('Checklist rejects unsupported edits, malformed lists and cross-origin writes', async () => {
  const op = 'create';
  for (const choices of [null, [], blank + '2', '1'.repeat(179), 'x'.repeat(180)])
    await call({ op, choices }, 400);
  await call({ op, choices: blank }, 403, 'https://other.invalid');
  const { id } = await call({ op, choices: blank });
  for (const index of [null, -1, 180, 2.2, '0']) await call({ op: 'set', id, index, value: '1' }, 400);
  for (const value of ['3', 1, '<script>']) await call({ op: 'set', id, index: 1, value }, 400);
  await call({ op: 'read', id: 'bad' }, 400);
  await call({ op: 'read', id: crypto.randomUUID() }, 404);
});
