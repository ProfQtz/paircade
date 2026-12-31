import assert from 'node:assert/strict';
import test from 'node:test';
import { act, canApplyMove, makeRoom, view, onlineMove, GameError, type Room } from '../lib/games';
import { diveActions, sites } from '../lib/dive';
import { speedActions, finish, type SpeedMove } from '../lib/speed';
import { petCarry, validPet, targetHearts, petPossible, type PetCarry } from '../lib/pet';
const players = [
  { name: 'Ari', avatar: 1 },
  { name: 'Sam', avatar: 0 },
];

test('Secret moves hide both controls, accept simultaneous submissions and award a shared bolt fairly', () => {
  for (const first of [0, 1]) {
    const r = makeRoom('RACE', players, 'speed', true);
    const m = r.match!,
      s = m.speed!;
    s.boosts = [[3], []];
    const move: SpeedMove = { type: 'speed', lane: 0, gear: 'drift', step: s.step };
    const req = { key: m.key, round: m.round, move, rev: r.revision };
    onlineMove(r, first, move);
    assert.equal(s.locked, first);
    assert.equal(view(r, 1 - first).match!.speed!.pending, undefined);
    assert.deepEqual(s.distance, [0, 0]);
    assert.ok(s.pending);
    assert.equal(canApplyMove(r, 1 - first, req), true);
    assert.equal(canApplyMove(r, first, req), false);
    assert.equal(canApplyMove(r, 1 - first, { ...req, round: 2 }), false);
    assert.throws(() => act(r, first, move), GameError);
    assert.deepEqual(speedActions(m, first), []);
    onlineMove(r, 1 - first, move);
    assert.deepEqual(s.distance, [5, 5]);
    assert.deepEqual(s.boosts, [[], []]);
    assert.ok(s.pair?.every((d) => d.boost));
    assert.equal(s.pending, undefined);
    assert.equal(m.turn, 1 - first);
    assert.throws(() => act(r, 1 - first, move), GameError);
  }
});

test('Three distinct circuits can resume between decisions, settle equal turns and rematch', () => {
  let r = makeRoom('RACE', players, 'speed', true);
  for (let round = 0; round < 3; round++) {
    let n = 0;
    while (!r.match!.revealed) {
      const m = r.match!;
      assert.ok(++n <= 2 * finish);
      act(r, m.turn, speedActions(m)[0]);
      r = JSON.parse(JSON.stringify(r)) as Room;
    }
    assert.equal(n % 2, 0);
    assert.equal(r.match!.speed!.log[round].turns, n / 2);
    onlineMove(r, 1, { type: 'next' });
    onlineMove(r, 0, { type: 'next' });
  }
  const m = r.match!;
  assert.ok(m.finished);
  assert.equal(m.points[0] + m.points[1], 6);
  assert.equal(m.winner, m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]));
  assert.equal(new Set(m.speed!.log.map((t) => t.title)).size, 3);
  act(r, 1, { type: 'again' });
  assert.ok(r.match!.quick);
  assert.equal(r.match!.speed!.locked, undefined);
});

test('Both divers choose the route, swap jobs, and reach the selected animal on every dive', () => {
  for (let n = 0; n < 8; n++) {
    const r = makeRoom('REEF', players, 'dive', true),
      m = r.match!;
    for (let round = 0; round < 3; round++) {
      let destination = 0;
      if (round) {
        const options = diveActions(m);
        assert.equal(options.length, 3);
        assert.equal(m.turn, round - 1);
        const skip = options[n % 3];
        const old = m.turn;
        act(r, old, skip);
        assert.equal(m.turn, 1 - old);
        assert.equal(diveActions(m).length, 2);
        assert.throws(() => act(r, m.turn, { ...skip, step: m.dive!.step }), GameError);
        const pick = diveActions(m)[n % 2];
        destination = pick.cell!;
        assert.notEqual(destination, skip.cell);
        act(r, m.turn, pick);
      }
      let moves = 0;
      while (!m.revealed) {
        assert.ok(++moves < 80);
        act(r, m.turn, diveActions(m)[0]);
      }
      assert.equal(m.dive!.log[round].animal, sites[destination].animal);
      act(r, m.turn, { type: 'next' });
    }
    assert.equal(m.score, 9);
    assert.equal(new Set(m.dive!.log.map((x) => x.title)).size, 3);
    assert.ok(m.finished);
  }
});

function petVisit(r: Room) {
  const m = r.match!,
    s = m.pet!;
  const play = (pick: number) => act(r, m.turn, { type: 'pet', pick, step: s.step });
  for (let i = 0; i < 4; i++) {
    if (s.phase === 'gift') play(2);
    play(petPossible(s, 1) ? 1 : 0);
    play(1);
    play(0);
    assert.ok(m.revealed);
    assert.equal(m.correct, m.score >= 10);
    act(r, 0, { type: 'next' });
  }
  assert.ok(m.finished);
  assert.equal(targetHearts(m), 10);
  assert.ok(m.score >= 4 && m.score <= 12);
  return petCarry(s);
}

test('Pocket Pet grows across five visits without carrying over match points or repeating recent outings', () => {
  let saved: PetCarry | undefined;
  let total = 0;
  for (let visit = 1; visit <= 5; visit++) {
    const r = makeRoom('PET', players, 'pet', true);
    const m = r.match!;
    if (saved) {
      const resume = { type: 'pet' as const, step: 0, pick: 0, resume: saved };
      onlineMove(r, 1, resume);
      assert.equal(m.pet!.name, saved.name);
      assert.deepEqual(m.pet!.outfit, saved.outfit);
      assert.deepEqual(m.pet!.traits, saved.traits);
      assert.equal(m.score, 0);
      assert.throws(() => act(r, 0, { ...resume, step: 1 }), GameError);
    }
    saved = petVisit(r);
    assert.ok(validPet(saved));
    total += m.score;
    assert.equal(saved.hearts, total);
    assert.equal(
      saved.traits.reduce((x, y) => x + y),
      4 * visit,
    );
    assert.equal(saved.outfit.length, Math.min(4, visit + 1));
    assert.equal(saved.recent.length, Math.min(12, 4 * visit));
    assert.equal(new Set(saved.recent).size, saved.recent.length);
  }
});

test('An invalid saved dragon cannot skip hatching or alter room state', () => {
  const saved = petVisit(makeRoom('PET', players, 'pet', true));
  const bad = [
    null,
    {},
    { ...saved, hearts: 99 },
    { ...saved, outfit: [0, -1] },
    { ...saved, traits: [1, 1, 1] },
    { ...saved, name: '\n' },
    { ...saved, recent: [999] },
  ];
  for (const resume of bad) {
    const r = makeRoom('PET', players, 'pet', true);
    const before = structuredClone(r.match);
    assert.throws(() => act(r, 0, { type: 'pet', step: 0, pick: 0, resume: resume as PetCarry }), GameError);
    assert.deepEqual(r.match, before);
  }
  const full = makeRoom('PET', players, 'pet');
  assert.throws(() => act(full, 0, { type: 'pet', step: 0, pick: 0, resume: saved }), GameError);
});
