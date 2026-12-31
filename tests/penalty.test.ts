import assert from 'node:assert/strict';
import test from 'node:test';
import { makeRoom, view, act, onlineMove, GameError, newMatch } from '../lib/games';
import { movePenalty, type PenaltyMove } from '../lib/penalty';
const game = () =>
  makeRoom(
    'KICKS123',
    [
      { name: 'Ash', avatar: 0 },
      { name: 'Rio', avatar: 2 },
    ],
    'penalty',
  );
const shot: PenaltyMove = { type: 'penalty', step: 0, action: 'kick', zone: 0, release: 0 };
test('Penalty keeps shots and release timing private until the dive, then waits for both screens', () => {
  const r = game(),
    m = r.match!,
    s = m.penalty!;
  for (const v of [
    { ...shot, release: 1001 },
    { ...shot, zone: -1 },
    { ...shot, zone: 6 },
    { ...shot, zone: 0.1 },
    { ...shot, step: 1 },
  ])
    assert.throws(() => onlineMove(r, 0, v), GameError);
  assert.throws(() => onlineMove(r, 1, shot), GameError);
  onlineMove(r, 0, shot);
  assert.equal(view(r, 1).match!.penalty!.pending, undefined);
  assert.equal(view(r, 0).match!.penalty!.pending!.zone, 0);
  const dive: PenaltyMove = { type: 'penalty', action: 'dive', step: 1, zone: 3 };
  assert.throws(() => onlineMove(r, 0, dive), GameError);
  assert.throws(() => onlineMove(r, 1, { ...dive, zone: 6 }), GameError);
  onlineMove(r, 1, dive);
  assert.equal(s.result!.outcome, 'goal');
  assert.deepEqual(view(r, 0).match!.penalty, view(r, 1).match!.penalty);
  const next: PenaltyMove = { type: 'penalty', action: 'next', step: 2 };
  onlineMove(r, 0, next);
  assert.ok(s.result);
  assert.throws(() => onlineMove(r, 0, next), GameError);
  onlineMove(r, 1, next);
  assert.equal(s.result, null);
  assert.equal(m.turn, 1);
  assert.throws(() => onlineMove(r, 1, shot), GameError);
});
test('Penalty perfect shots, slower strikes and misses for every keeper zone', () => {
  for (let zone = 0; zone < 6; zone++)
    for (let dive = 0; dive < 6; dive++)
      for (const release of [0, 220, 221, -800, 801, -1000]) {
        const r = game();
        act(r, 0, { ...shot, zone, release });
        act(r, 1, { type: 'penalty', step: 1, action: 'dive', zone: dive });
        const outcome =
          Math.abs(release) > 800
            ? 'miss'
            : dive === zone || (Math.abs(release) > 220 && zone % 3 === dive % 3)
              ? 'save'
              : 'goal';
        assert.equal(r.match!.penalty!.result!.outcome, outcome);
        assert.deepEqual(r.match!.points, [Number(outcome === 'goal'), 0]);
      }
});
test('Penalty ends at clinch, equal sudden death attempts or ten kicks per player', () => {
  for (const starter of [0, 1])
    for (const length of [6, 7, 9, 10, 12, 18, 20]) {
      const m = newMatch('penalty', starter),
        s = m.penalty!;
      for (let n = 0; n < length; n++) {
        const seat = (starter + n) % 2;
        const goal =
          length === 6
            ? n % 2 === 0
            : length === 7
              ? n % 2 === 0 && n > 0
              : length === 9
                ? n === 0 || n === 8
                : length === 20
                  ? false
                  : n === length - 2;
        assert.equal(m.turn, seat);
        movePenalty(m, seat, { ...shot, step: s.step, zone: goal ? 2 : 0 }, true);
        movePenalty(m, 1 - seat, { type: 'penalty', step: s.step, action: 'dive', zone: 0 }, true);
        if (n < length - 1) {
          assert.ok(!m.finished);
          movePenalty(m, 1 - seat, { type: 'penalty', step: s.step, action: 'next' }, true);
        }
      }
      assert.ok(m.finished);
      assert.equal(m.winner, length === 20 ? -1 : starter);
    }
});
