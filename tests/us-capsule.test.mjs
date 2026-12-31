// Run with node --import tsx --test tests/us-capsule.test.mjs on Node 22.15+ or 24.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import test, { after, beforeEach } from 'node:test';
import { usLimit } from '../lib/us-info.ts';

// Exercise the actual Worker and the migration without accessing a hosted database.
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../drizzle/0001_great_the_hood.sql', import.meta.url), 'utf8'));
const rows = () => db.prepare('SELECT * FROM capsule_days ORDER BY day').all();
globalThis.capsuleTestDB = {
  prepare(query) {
    const s = db.prepare(query);
    return {
      bind(...args) {
        return {
          first: async () => s.get(...args),
          run: async () => ({ meta: s.run(...args) }),
        };
      },
    };
  },
};
const hooks = registerHooks({
  resolve(spec, ctx, next) {
    if (spec === 'cloudflare:workers')
      return {
        shortCircuit: true,
        url: 'data:text/javascript,export const env={DB:globalThis.capsuleTestDB}',
      };
    return next(spec, ctx);
  },
});
const { POST } = await import('../app/api/capsule/route.ts');
hooks.deregister();

const start = Date.parse('2028-02-28T12:00:00Z');
const day = '2028-02-29';
const midnight = Date.parse(day + 'T00:00:00Z');
beforeEach((t) => {
  db.exec('DELETE FROM capsule_days');
  t.mock.timers.enable({ apis: ['Date'], now: start });
});
after(() => {
  db.close();
  delete globalThis.capsuleTestDB;
});

async function call(data, status = 200, contentType = 'application/json') {
  const response = await POST(
    new Request('https://example.invalid/api/capsule', {
      method: 'POST',
      headers: { 'content-type': contentType },
      body: typeof data === 'string' ? data : JSON.stringify(data),
    }),
  );
  assert.equal(response.status, status);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const reply = await response.json();
  assert.deepEqual(Object.keys(reply), [status === 200 ? 'body' : 'error']);
  if (status !== 200) assert.ok(reply.error);
  return reply.body;
}

test('Time Capsule stays closed through the final millisecond, then opens at midnight UTC', async (t) => {
  const note = 'I hope you still say “one more walk”.\nOur next trip? 東京 🌙💌\nأحبّك';
  const body = await call({ op: 'seal', day, body: note }, 200, 'application/json; charset=utf-8');
  assert.ok(body.startsWith(day + '.'));
  assert(!body.includes(note));
  const request = { op: 'open', day, body };
  await call(request, 423);
  t.mock.timers.setTime(midnight - 1);
  await call(request, 423);
  t.mock.timers.setTime(midnight);
  assert.equal(await call(request), note);
  t.mock.timers.setTime(midnight + 366 * 86400000);
  assert.equal(await call(request), note);
});

test('Simultaneous notes for the same day stay distinct and the database stores only a day and key', async (t) => {
  const note = 'A sunset by the sea and a secret picnic';
  const notes = [note, note, 'Our next milestone 💛', '花'.repeat(usLimit) + '\n' + '愛'.repeat(usLimit)];
  const packets = await Promise.all(notes.map((body) => call({ op: 'seal', day, body })));
  assert.equal(new Set(packets).size, notes.length);
  const saved = rows();
  assert.equal(saved.length, 1);
  assert.deepEqual(Object.keys(saved[0]).sort(), ['day', 'secret']);
  assert.equal(saved[0].day, day);
  assert.ok(saved[0].secret);
  for (const value of [...notes, ...packets]) assert(!JSON.stringify(saved).includes(value));
  t.mock.timers.setTime(midnight);
  const opened = await Promise.all(packets.map((body) => call({ op: 'open', day, body })));
  assert.deepEqual(opened, notes);
  assert.deepEqual(rows(), saved);
});

test('A capsule opens only for its own date, including when another date also has notes', async (t) => {
  const nextDay = '2028-03-01';
  const one = await call({ op: 'seal', day, body: 'February' });
  const two = await call({ op: 'seal', day: nextDay, body: 'March' });
  assert.deepEqual(
    rows().map((r) => r.day),
    [day, nextDay],
  );
  t.mock.timers.setTime(midnight + 86400000);
  await call({ op: 'open', day: nextDay, body: one }, 400);
  await call({ op: 'open', day, body: two }, 400);
  await call({ op: 'open', day, body: 'not a capsule' }, 400);
  assert.equal(await call({ op: 'open', day, body: one }), 'February');
  assert.equal(await call({ op: 'open', day: nextDay, body: two }), 'March');
});

test('Invalid dates, messages and requests leave no stored data', async () => {
  const seal = { op: 'seal', day, body: 'A letter for later' };
  await call(seal, 400, 'text/plain');
  for (const request of [
    '{',
    null,
    {},
    { ...seal, op: 'share' },
    ...[null, '2028-02-28', '2028-02-27', '2029-02-29', '2028-04-31', '2028-3-1', '2040-01-01'].map(
      (day) => ({ ...seal, day }),
    ),
    ...[null, 12, {}, '', ' \n ', 'a'.repeat(usLimit * 2 + 101), 'x'.repeat(12000)].map((body) => ({
      ...seal,
      body,
    })),
    { op: 'open', day: '2028-02-27', body: 'missing' },
  ])
    await call(request, 400);
  assert.deepEqual(rows(), []);
});

test('A temporary database failure gives a retryable response without saving the message', async (t) => {
  t.mock.method(globalThis.capsuleTestDB, 'prepare', () => {
    throw new Error('Temporary database outage');
  });
  await call({ op: 'seal', day, body: 'Save for later' }, 503);
  assert.deepEqual(rows(), []);
});

test('Both messages survive a private backup, a new browser and the original room closing', async (t) => {
  const { backupCapsule, restoredCapsule } = await import('../lib/capsule-backup.ts');
  const { gameCard } = await import('../lib/keepsake.ts');
  const { makeRoom, makePlayer, act, view } = await import('../lib/games.ts');
  const room = makeRoom('LOCAL', [makePlayer('A', 0, 0), makePlayer('B', 1, 1)], 'capsule');
  act(room, 0, { type: 'usSetup', value: day });
  const notes = ['A quiet picnic together', 'Two trips to the seaside'];
  for (const i of [0, 1]) {
    const body = await call({ op: 'seal', day, body: notes[i] });
    act(room, i, { type: 'answer', answer: body });
  }
  const card = gameCard(view(room, 0));
  const text = backupCapsule({ ...card, caption: 'Private caption' });
  for (const fragment of [...notes, 'Private caption', 'LOCAL']) assert(!text.includes(fragment));
  const restored = restoredCapsule(text);
  assert.deepEqual(restored.envelopes, card.envelopes);
  assert.deepEqual(restored.players, card.players);
  assert.equal(restored.id, card.id);
  assert.throws(() => restoredCapsule('{"format":"unsupported"}'));
  assert.throws(() => restoredCapsule(text.replace(day, '2030-01-01')));
  for (const packet of restored.envelopes) await call({ op: 'open', day, body: packet.body }, 423);
  t.mock.timers.setTime(midnight);
  for (const packet of restored.envelopes)
    assert.equal(await call({ op: 'open', day, body: packet.body }), notes[packet.from]);
});
