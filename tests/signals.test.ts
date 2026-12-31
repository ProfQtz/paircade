import test from 'node:test';
import assert from 'node:assert/strict';
import { makePlayer, makeRoom, view, act, onlineMove, GameError, type Room } from '../lib/games';
import { signalsActions, type SignalsMove, type SignalsState, flights, signalNames } from '../lib/signals';

const pair = () => makeRoom('FLY22222', [makePlayer('Sunny', 0, 0), makePlayer('Kit', 1, 1)], 'signals');
function step(r: Room, action: SignalsMove['action'], symbol?: number): SignalsMove {
  const m = r.match!;
  return { type: 'signals', action, symbol, step: m.signals!.step, round: m.round };
}
const move = (r: Room, action: SignalsMove['action'], symbol?: number) =>
  onlineMove(r, r.match!.turn, step(r, action, symbol));

// Solve using only the two visible halves and the instructions in each mission.
function fly(round: number, guide: SignalsState, pilot: SignalsState) {
  const lines = guide.manual,
    tiles = pilot.panel;
  const pos = (glyph: number) => tiles.indexOf(glyph);
  const power = (glyph: number) => pilot.power[pos(glyph)];
  const first = lines[0].icons;
  const cross = ([a, b]: number[]) => tiles[pos(a) - (pos(a) % 3) + (pos(b) % 3)];
  const mirror = (glyph: number) => tiles[[2, 1, 0, 5, 4, 3, 8, 7, 6][pos(glyph)]];
  const rotate = (glyph: number) => tiles[[2, 5, 8, 1, 4, 7, 0, 3, 6][pos(glyph)]];
  switch (round) {
    case 0:
      return first.slice();
    case 1:
      return first.slice().reverse();
    case 2: {
      const delta: Record<string, number> = { Right: 1, Left: -1, Up: -3, Down: 3 };
      let current = pos(first[0]);
      const results = first.slice();
      for (const direction of lines[1].label.split(' · ')) {
        const next = current + delta[direction];
        assert(next >= 0 && next < 9);
        if (Math.abs(delta[direction]) === 1) assert.equal(Math.floor(next / 3), Math.floor(current / 3));
        results.push(tiles[next]);
        current = next;
      }
      return results;
    }
    case 3:
      return tiles.filter((id) => !first.includes(id));
    case 4:
      return first.map(mirror);
    case 5:
      return first.slice().sort((a, b) => power(a) - power(b));
    case 6:
      return lines.map((l) => cross(l.icons));
    case 7:
      return lines.map(
        ({ icons }, i) => icons.slice().sort((a, b) => power(a) - power(b))[i % 2 === 0 ? 1 : 0],
      );
    case 8:
      return first.map(rotate);
    case 9:
      return [
        mirror(first[0]),
        cross(lines[1].icons),
        tiles[8 - pos(lines[2].icons[0])],
        rotate(lines[3].icons[0]),
      ];
    default:
      throw new Error('Unknown mission');
  }
}

test('Every signal is solvable from two separate views. Roles alternate, scores survive rematches and refreshes', () => {
  for (let run = 0; run < 12; run++) {
    let r = pair();
    for (let game = 0; game < 2; game++) {
      for (let i = 0; i < 10; i++) {
        const reader = (game + i) % 2,
          pilot = 1 - reader;
        assert.equal(r.match!.turn, reader);
        const a = view(r, reader).match!.signals!,
          b = view(r, pilot).match!.signals!;
        assert.equal(a.reader, reader);
        assert.deepEqual(a.panel, []);
        assert.deepEqual(a.power, []);
        assert.deepEqual(a.solution, []);
        assert.deepEqual(b.solution, []);
        assert.deepEqual(b.manual, []);
        assert.equal(new Set(b.panel).size, 9);
        const plan = fly(i, a, b);
        assert.equal(new Set(plan).size, a.count);
        move(r, 'brief');
        assert.equal(r.match!.turn, pilot);
        for (const glyph of plan) {
          move(r, 'pick', glyph);
          assert.equal(r.match!.turn, pilot);
          assert.deepEqual(view(r, pilot).match!.signals!.manual, []);
          assert.deepEqual(view(r, reader).match!.signals!.manual, a.manual);
        }
        r = JSON.parse(JSON.stringify(r));
        move(r, 'check');
        const m = r.match!;
        assert(m.revealed && m.correct);
        assert.deepEqual(view(r, 0).match, view(r, 1).match);
        assert.equal(m.score, 3 * (i + 1));
        assert.equal(m.signals!.log[i].title, flights[i].title);
        assert.equal(m.signals!.log[i].sequence, plan.map((n) => signalNames[n]).join(' · '));
        assert.deepEqual(signalsActions(m), []);
        for (const seat of [pilot, reader]) onlineMove(r, seat, { type: 'next' });
      }
      assert(r.match!.finished);
      assert.equal(r.match!.score, 30);
      assert.equal(r.tally?.together, game + 1);
      assert.equal(r.match!.signals!.log.length, 10);
      if (!game) for (const seat of [0, 1]) onlineMove(r, seat, { type: 'again' });
    }
  }
});

test('Stale or out-of-turn presses fail. Passing back, undoing and asking for hints are safe.', () => {
  const r = pair();
  const m = r.match!,
    s = m.signals!,
    sol = s.solution;
  const reject = (seat: number, a: SignalsMove) =>
    assert.throws(() => onlineMove(structuredClone(r), seat, a), GameError);
  reject(1, step(r, 'brief'));
  reject(0, step(r, 'pick', 0));
  reject(0, step(r, 'check'));
  const brief = step(r, 'brief');
  move(r, 'brief');
  reject(1, step(r, 'check'));
  reject(1, step(r, 'undo'));
  reject(1, step(r, 'solve'));
  for (const n of [-1, 9, 0.5, NaN]) reject(1, step(r, 'pick', n));
  reject(1, { ...step(r, 'pick', 0), round: 5 });
  move(r, 'pick', sol[0]);
  reject(1, step(r, 'pick', sol[0]));
  move(r, 'repeat');
  assert.equal(m.turn, 0);
  reject(0, brief);
  move(r, 'brief');
  assert.deepEqual(s.picks, [sol[0]]);
  move(r, 'undo');
  for (const id of sol.slice().reverse()) move(r, 'pick', id);
  move(r, 'check');
  assert(s.wrong);
  assert(!m.revealed);
  assert.deepEqual(s.picks, []);
  move(r, 'hint');
  assert.deepEqual(s.picks, [sol[0]]);
  reject(1, step(r, 'undo'));
  for (const id of sol.slice(1)) move(r, 'pick', id);
  move(r, 'check');
  assert.equal(m.score, 1);
  assert.equal(s.log[0].stars, 1);
  reject(1, step(r, 'check'));
});
test('Autopilot keeps every mission completable from the active visible view and awards no stars', () => {
  const r = pair();
  for (let i = 0; i < 10; i++) {
    const m = r.match!;
    for (const expected of ['brief', 'hint', 'hint', 'solve']) {
      const action = signalsActions(view(r, m.turn).match!)[0];
      assert.equal(action.action, expected);
      act(r, m.turn, action);
    }
    assert(m.revealed && !m.correct);
    assert.equal(m.score, 0);
    assert.deepEqual(m.signals!.picks, m.signals!.solution);
    act(r, 0, { type: 'next' });
  }
  assert(r.match!.finished);
  assert.equal(r.tally!.together, 1);
});
