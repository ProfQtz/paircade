import assert from 'node:assert/strict';
import test from 'node:test';
import { act, GameError, makeRoom, onlineMove, view, type Room } from '../lib/games';
import {
  careCard,
  carePreview,
  petGame,
  petEvents,
  petGoal,
  petLook,
  petPossible,
  petTitle,
  type PetMove,
} from '../lib/pet';

const pair = () =>
  makeRoom(
    'PET32222',
    [
      { name: 'Ari', avatar: 2 },
      { name: 'Taylor', avatar: 5 },
    ],
    'pet',
  );
const move = (room: Room, pick: number, name?: string): PetMove => ({
  type: 'pet',
  step: room.match!.pet!.step,
  pick,
  name,
});
const play = (r: Room, pick: number, name?: string) => onlineMove(r, r.match!.turn, move(r, pick, name));
const reject = (r: Room, a: PetMove, seat = r.match!.turn) =>
  assert.throws(() => act(structuredClone(r), seat, a), GameError);

test('Pocket Pet keeps a perfect route through all 14 outings, even after reloading', () => {
  for (let n = 0; n < 50; n++) {
    let r = pair();
    const played = [0, 0];
    const choose = (pick: number) => {
      played[r.match!.turn]++;
      play(r, pick);
    };
    for (let day = 0; day < petGame.rounds; day++) {
      const m = r.match!,
        s = m.pet!;
      assert.equal(m.round, day);
      assert.equal(s.log.length, day);
      assert.deepEqual(view(r, 0).match!.pet, view(r, 1).match!.pet);
      if (s.phase === 'gift') choose(n % 3);
      assert.equal(s.phase, 'outing');
      assert(petPossible(s, 0) && petPossible(s, 1));
      assert.equal(new Set(s.hands[0]).size, 3);
      choose(1);
      const target = s.costs[1].slice();
      if (day >= 3 && day % 2 === 1) target[((day - 3) / 2) % 3]--;
      const pairOfCards = s.hands[0]
        .flatMap((a, i) => s.hands[1].map((b, j) => ({ a, b, i, j })))
        .find(({ a, b }) => target.every((v, i) => careCard(a).gains[i] + careCard(b).gains[i] === v));
      assert(pairOfCards);
      choose(pairOfCards.i);
      assert(carePreview(s, s.hands[1][pairOfCards.j]).ready);
      r = JSON.parse(JSON.stringify(r)) as Room;
      choose(pairOfCards.j);
      assert.equal(r.match!.score, 3 * (day + 1));
      assert(r.match!.revealed);
      assert.equal(r.match!.correct, r.match!.score >= petGoal);
      onlineMove(r, 0, { type: 'next' });
      assert.equal(r.match!.round, day);
      onlineMove(r, 1, { type: 'next' });
    }
    const m = r.match!,
      s = m.pet!;
    assert.deepEqual(played, [23, 23]);
    assert.equal(m.score, 42);
    assert.equal(s.log[0].title, petEvents[0].title);
    assert.equal(s.log[13].title, 'Graduation day');
    assert.equal(new Set(s.log.map((day) => day.title)).size, 14);
    assert.equal(
      s.traits.reduce((a, b) => a + b, 0),
      14,
    );
    assert.deepEqual(s.stats, [0, 0, 0]);
    assert.equal(s.wardrobe.length, 4);
    assert.equal(petLook(s).age, 4);
    assert(petTitle(s));
    assert(m.finished);
    assert.equal(r.tally?.together, 1);
    const portrait = petLook(s);
    s.outfit[0] = 99;
    assert.equal(portrait.outfit[0], n % 3);
    act(r, 0, { type: 'again' });
    assert.equal(r.match!.turn, 1);
    assert.equal(r.match!.pet!.step, 0);
    assert.equal(r.match!.score, 0);
    assert.equal(petLook(r.match!.pet!).age, 0);
  }
});

test('Pocket Pet checks seats, names, card choices, duplicate moves, and outing affordability', () => {
  const r = pair(),
    s = r.match!.pet!;
  const a = move(r, 1, '\u0000 Pep\u202Eper ');
  reject(r, a, 1);
  for (const n of [-1, 0.2, 3, NaN, '1' as unknown as number]) reject(r, move(r, n));
  reject(r, move(r, 0, 'X'.repeat(19)));
  reject(r, move(r, 1, 3 as unknown as string));
  play(r, a.pick, a.name);
  assert.equal(s.name, 'Pepper');
  reject(r, a);
  reject(r, move(r, 0, 'Pepper'));
  reject(r, move(r, 2));
  s.stats = [0, 0, 0];
  s.hands = [
    [0, 4, 8],
    [0, 4, 8],
  ];
  s.costs = [
    [2, 2, 0],
    [3, 3, 1],
  ];
  assert(!petPossible(s, 1));
  reject(r, move(r, 1));
  play(r, 0);
  play(r, 2);
  play(r, 2);
  assert.equal(r.match!.score, 1);
  assert.deepEqual(s.stats, [0, 0, 6]);
  assert.equal(s.log[0].activity, 'Cuddles at home');
  assert.equal(s.traits[0], 1);
  reject(r, move(r, 1));
});

test('Pocket Pet always offers a playable easy outing without requiring a custom name', () => {
  for (let n = 0; n < 25; n++) {
    const r = pair(),
      m = r.match!,
      s = m.pet!,
      name = s.name;
    while (!m.finished) {
      if (m.revealed) {
        act(r, 0, { type: 'next' });
        continue;
      }
      if (s.phase === 'outing') assert(petPossible(s, 0));
      play(r, 0);
      assert(s.stats.every((v) => v >= 0 && v <= 6));
    }
    assert.equal(s.name, name);
    assert.equal(
      m.score,
      s.log.reduce((a, v) => a + v.hearts, 0),
    );
    assert.equal(s.step, 46);
  }
});
