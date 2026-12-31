import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makePlayer, makeRoom, view, type Room } from '../lib/games';
import { houseRooms } from '../lib/house';
import { shown } from '../lib/rotation';

const pair = (quick: boolean) =>
  makeRoom('HOME2222', [makePlayer('Alex', 0, 0), makePlayer('Kai', 2, 1)], 'house', quick);

function choose(r: Room, seat: number) {
  const m = r.match!;
  if (m.quick) act(r, seat, { type: 'answer', answer: '00' });
  else act(r, seat, { type: 'house', step: m.house!.picks.length, pick: 0 });
}

for (const quick of [false, true]) {
  test(
    'Dream House reveals a fresh question in each room across ' + (quick ? 'free designs' : 'budget games'),
    () => {
      const r = pair(quick);
      const seen = houseRooms.map(() => new Set<string>());
      const games = Math.min(...houseRooms.map((room) => room.prompts.length));
      assert.ok(games >= 15);
      for (let game = 0; game < games; game++) {
        const m = r.match!;
        for (const [i, room] of houseRooms.entries()) {
          const first = m.turn;
          choose(r, first);
          assert.equal(shown(m).length, i);
          assert.equal(view(r, 1 - first).match!.house!.question, '');
          choose(r, 1 - first);
          const question = m.house!.question;
          assert.equal(shown(m).length, i + 1);
          assert.ok(room.prompts.includes(question));
          assert.equal(view(r, first).match!.house!.question, question);
          assert.equal(view(r, 1 - first).match!.house!.question, question);
          assert.ok(!seen[i].has(question), question);
          seen[i].add(question);
          act(r, 0, { type: 'next' });
        }
        assert.ok(m.finished);
        act(r, 0, { type: 'again' });
        assert.ok(r.match!.order.every((id, i) => id !== m.order[i]));
      }
    },
  );
}

test('Dream House still reveals a question when restoring a game saved before rotation', () => {
  const r = pair(true);
  r.match!.order = [];
  choose(r, 1);
  choose(r, 0);
  assert.ok(houseRooms[0].prompts.includes(r.match!.house!.question));
});
