// Run with node --import tsx --test tests/paired-rooms.test.mjs on Node 22.15+ or 24.
// Exercise POST, SQL queries and player-specific responses without connecting to a live room.
import test, { after } from 'node:test';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { newest } from '../lib/catalogue.ts';
import { gemHint } from '../lib/gems.ts';
import { firstFit } from '../lib/blocks.ts';
import { ginLayout } from '../lib/gin.ts';
import { linkCount } from '../lib/inside.ts';
import { traits, suspects, splitCount } from '../lib/mystery.ts';
import { cupRack } from '../lib/pong.ts';
import { places } from '../lib/world.ts';
import { gameCard } from '../lib/keepsake.ts';
import boards from '../lib/word-boards.json' with { type: 'json' };
import { adjacent } from '../lib/words.ts';
// Bind the route’s Worker database to a disposable in-memory copy of the rooms schema.
const db = new DatabaseSync(':memory:');
db.exec(readFileSync('./drizzle/0000_hesitant_grey_gargoyle.sql', 'utf8'));
globalThis.localDB = {
  prepare(query) {
    const s = db.prepare(query);
    return {
      bind(...args) {
        return {
          first() {
            return s.get(...args);
          },
          run() {
            return { meta: s.run(...args) };
          },
        };
      },
    };
  },
  batch(statements) {
    return statements.map((s) => s.run());
  },
};
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === 'cloudflare:workers')
      return { shortCircuit: true, url: 'data:text/javascript,export const env={DB:globalThis.localDB}' };
    return next(spec, ctx);
  },
});
const { POST } = await import('../app/api/room/route.ts');
const dict = new Set(boards.flatMap((b) => b[1].split(' ')));

function path(grid, arr = []) {
  const w = arr.map((i) => grid[i]).join('');
  if (arr.length >= 3 && dict.has(w)) return arr;
  if (arr.length >= 4) return;
  for (let i = 0; i < 16; i++)
    if (!arr.includes(i) && (!arr.length || adjacent(i, arr.at(-1)))) {
      const hit = path(grid, [...arr, i]);
      if (hit) return hit;
    }
}
for (const id of newest)
  for (const quick of [true, false])
    test(
      id + ' ' + (quick ? 'quick' : 'full') + ' • two seats, result, rematch and recovery',
      async (testCase) => {
        if (id === 'words') testCase.mock.timers.enable({ apis: ['Date'], now: Date.now() });
        const tokens = Array.from({ length: 3 }, () => crypto.randomUUID());
        let code;
        async function call(p, op, extra = {}, expectStatus = 200) {
          const req = new Request('https://example.invalid/api/room', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ code, token: tokens[p], op, ...extra }),
          });
          const response = await POST(req);
          const body = await response.json();
          assert.equal(response.status, expectStatus, id + ' ' + op + ' ' + body.error);
          return body;
        }
        const host = await call(0, 'create', { id, quick, name: 'Test A', avatar: 2 });
        code = host.code;
        const b = await call(1, 'join', { name: 'Test B', avatar: 3 }),
          a = await call(0, 'read');
        assert.equal(a.match.id, id);
        assert.equal(b.match.id, id);
        assert.equal(a.match.quick, quick);
        assert.equal(b.match.quick, quick);
        assert.equal(a.match.key, b.match.key);
        assert.equal((await call(0, 'read', { since: a.version })).same, true);
        const move = (seat, state, m) =>
          call(seat, 'move', {
            rev: state.revision,
            key: state.match.key,
            round: state.match.round,
            move: { type: id, round: state.match.round, ...m },
          });

        // The rematch swaps the player who opens. Read both views after every action,
        // including the two votes sent from the same revision when advancing a round.
        for (let game = 0; game < 2; game++) {
          let steps = 0;
          while (true) {
            const pair = await Promise.all([call(0, 'read'), call(1, 'read')]);
            const m = pair[0].match,
              n = pair[1].match,
              p = m.turn,
              cur = pair[p].match,
              t = cur[id];
            assert.equal(m.key, n.key);
            assert.deepEqual(m.points, n.points);
            assert.deepEqual(pair[0].tally, pair[1].tally);
            assert.equal(m.score, n.score);
            assert.equal(m.finished, n.finished);
            assert.equal(m.starter, game);
            assert.deepEqual(m.order, []);
            if (m.finished) {
              assert.equal(pair[0].tally.recent.length, game + 1);
              assert.ok(gameCard(pair[0]));
              assert.ok(gameCard(pair[1]));
              if (!game) {
                await move(0, pair[0], { type: 'again' });
                await move(1, pair[1], { type: 'again' });
              }
              break;
            }
            assert.ok(++steps < 3000, 'A match should reach a result');
            async function play(data, seat = p) {
              return move(seat, pair[seat], { step: t.step, ...data });
            }
            async function both(data) {
              await play(data, 1);
              await play(data, 0);
            }
            if (m.revealed) {
              await both({ type: 'next' });
              continue;
            }
            if (t.result && ['inside', 'mystery', 'gin'].includes(id)) {
              await both({ action: 'next' });
              continue;
            }
            switch (id) {
              case 'world': {
                const xy = places[t.image];
                await play({ pin: xy }, 1);
                assert.deepEqual((await call(0, 'read')).match.world.pins, [null, null]);
                await play({ pin: { lat: 0, lon: 0 } }, 0);
                break;
              }
              case 'words':
                if (!t.end) await both({ action: 'ready' });
                else if (!t.found[p].length) {
                  await both({ action: 'find', path: path(t.grid) });
                  assert.deepEqual((await call(0, 'read')).match.words.found[1], []);
                } else if (game === 0) {
                  // Let one player finish, then bring both back after the clock
                  // has expired. Even an unchanged-version read must resolve it.
                  const locked = await play({ action: 'finish' }, 0);
                  testCase.mock.timers.tick(91000);
                  const expired = await call(1, 'read', { since: locked.version });
                  assert.equal(expired.match.revealed, true);
                  assert.equal(expired.match.words.log.length, m.round + 1);
                } else await both({ action: 'finish' });
                break;
              case 'inside':
                if (t.clue) assert.deepEqual(t.targets, []);
                await play({
                  cards: t.cards.slice(0, linkCount(m.round)),
                  action: t.clue ? 'guess' : 'write',
                  clue: 'Jumbles' + 'x'.repeat(m.round),
                });
                break;
              case 'mystery': {
                assert.equal(t.secrets[1 - p], -1);
                const ids = suspects(t, p);
                if (t.answered) await play({ action: 'pass' });
                else if (ids.length === 1) await play({ action: 'guess', cat: ids[0] });
                else
                  await play({
                    action: 'ask',
                    trait: traits.findIndex(
                      (_, i) => splitCount(t, ids, i) > 0 && splitCount(t, ids, i) < ids.length,
                    ),
                  });
                break;
              }
              case 'gin': {
                assert.ok(t.hands[1 - p].every((x) => x === -1));
                assert.ok(t.stock.every((x) => x === -1));
                if (t.drawn) {
                  const hand = t.hands[p];
                  const pick = hand
                    .map((c) => ({ card: c, cost: ginLayout(hand.filter((x) => x !== c)).deadwood }))
                    .sort((a, b) => a.cost - b.cost)[0];
                  await play({ action: pick.cost <= 10 ? 'knock' : 'discard', card: pick.card });
                } else await play({ action: t.offers ? 'pass' : 'stock' });
                break;
              }
              case 'gems': {
                const [from, to] = gemHint(t.grid);
                await play({ from, to });
                break;
              }
              case 'blocks':
                await play(firstFit(t.grids[p], t.hands[p]));
                break;
              case 'fruit':
                await play({ x: 74 + ((t.step * 39) % 145), trade: false });
                break;
              case 'pong': {
                const spot = cupRack(quick)[Math.floor(t.step / 2) % cupRack(quick).length];
                await play({ x: spot.x - t.wind, y: spot.y });
                break;
              }
              case 'bowling':
                await play({ aim: p ? 55 : 4, power: 90, spin: p ? 18 : 0 });
                break;
              case 'hoops':
                await play({ phase: 6250, bank: !!p, aim: 180 });
                break;
              case 'cannon':
                await play({ angle: 52, power: 84, boost: t.step < 2 });
                break;
              default:
                throw Error(id);
            }
          }
        }
        // Transfer the second seat, then check the replaced seat no longer receives room data.
        const request = await call(2, 'recover'),
          flag = await call(0, 'read');
        await call(0, 'resolve', { id: flag.request.id, accept: true, pin: request.pin });
        const recovered = await call(2, 'read');
        assert.equal(recovered.seat, 1);
        assert.ok(recovered.match.finished);
        assert.deepEqual(recovered.match.points, (await call(0, 'read')).match.points);
        await call(1, 'read', {}, 403);
        await call(0, 'end');
        await call(2, 'read', {}, 404);
      },
    );
test('Online room blends two private device histories and deals the last eight unseen cards of a pack', async () => {
  const tokens = [crypto.randomUUID(), crypto.randomUUID()];
  let code;
  async function call(seat, op, data = {}) {
    const req = new Request('https://example.invalid/api/room', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, token: tokens[seat], op, ...data }),
    });
    const reply = await POST(req);
    const body = await reply.json();
    assert.equal(reply.status, 200, body.error);
    assert(!('recent' in body));
    if (body.match) assert.deepEqual(body.match.order, []);
    return body;
  }
  const { packsFor } = await import('../lib/packs.ts');
  const pack = packsFor('rather')[0];
  const host = await call(0, 'create', {
    id: 'rather',
    name: 'A',
    avatar: 0,
    pack: pack.name,
    recent: { rather: pack.cards.slice(0, 16) },
  });
  code = host.code;
  const guest = await call(1, 'join', { name: 'B', avatar: 1, recent: { rather: pack.cards.slice(16, 32) } });
  assert.equal(guest.match.pack, pack.name);
  const seen = [];
  for (let round = 0; round < 8; round++) {
    const active = await call(0, 'read');
    seen.push(active.match.played.at(-1));
    assert.equal(active.match.round, round);
    assert.deepEqual(active.match.played, seen);
    const move = async (seat, state, action) =>
      call(seat, 'move', { key: active.match.key, round, rev: state.revision, move: action });
    await move(0, active, { type: 'answer', answer: active.match.options[0] });
    const other = await call(1, 'read');
    assert.equal(other.match.answers[0], null);
    assert.deepEqual(other.match.played, seen);
    const both = await move(1, other, { type: 'answer', answer: active.match.options[1] });
    const next = await move(0, both, { type: 'next' });
    await move(1, next, { type: 'next' });
  }
  assert.deepEqual(new Set(seen), new Set(pack.cards.slice(32)));
  await call(1, 'end');
});
after(() => db.close());
