import assert from 'node:assert/strict';
import test from 'node:test';
import { act, makeRoom, view, onlineMove, GameError, type Room } from '../lib/games';
import {
  digActions,
  digColumns,
  digGame,
  digPreview,
  digTurns,
  exposed,
  rockCount,
  type DigMove,
} from '../lib/dig';

const room = () =>
  makeRoom(
    'FERN0033',
    [
      { name: 'Kate', avatar: 2 },
      { name: 'Sam', avatar: 3 },
    ],
    'dig',
  );
const play = (r: Room, cell: number, tool: DigMove['tool'] = 'spade') =>
  act(r, r.match!.turn, { type: 'dig', cell, tool, step: r.match!.dig!.step });

test('Fossil Fever hides amber locations until excavated and shows the true remaining chances', () => {
  for (let run = 0; run < 20; run++) {
    const r = room(),
      m = r.match!,
      s = m.dig!;
    assert.equal(s.tiles.length, 20);
    const rocks = s.tiles.flatMap((v, i) => (v === 3 ? [i] : []));
    assert.equal(rocks.length, 4);
    assert.equal(s.left, 2);
    assert.equal(s.amber.length, 2);
    assert.equal(new Set(s.amber).size, 2);
    for (const rock of rocks) {
      while (!exposed(s, rock)) {
        let top = rock;
        while (!exposed(s, top)) top -= digColumns;
        play(r, top);
      }
      const before = JSON.stringify(r);
      const publicState = view(r, m.turn).match!.dig!;
      assert.equal(publicState.prompt, '');
      assert.deepEqual(publicState, view(r, 1 - m.turn).match!.dig);
      assert.equal(JSON.stringify(r), before);
      assert.deepEqual(
        publicState.amber,
        s.amber.filter((i) => s.owners[i] !== -1),
      );
      assert(!publicState.amber.includes(rock));
      assert.equal(publicState.left, 2 - publicState.amber.length);
      const forecast = digPreview(publicState, m.turn, rock, 'spade');
      assert.equal(forecast.min, publicState.left === rockCount(publicState) ? 6 : 0);
      assert.equal(forecast.max, publicState.left ? 6 : 0);
      const original = m.points[m.turn],
        seat = m.turn;
      play(r, rock);
      assert.equal(m.points[seat] - original, s.amber.includes(rock) ? 6 : 0);
    }
    assert.equal(s.left, 0);
    assert.equal(rockCount(s), 0);
    assert.deepEqual(view(r, 0).match!.dig!.amber, s.amber);
  }
});

test('Tools honour layers, skip drilled gaps, and double only the specimen when a museum set completes', () => {
  const r = room(),
    m = r.match!,
    s = m.dig!;
  const tile = s.tiles.indexOf(s.favourite);
  assert(tile >= 0 && tile < digColumns);
  s.stock[0] = [1, 1, 1];
  s.stock[0][s.favourite] = 0;
  play(r, tile + digColumns, 'drill');
  assert(!s.drill[0]);
  assert.equal(exposed(s, tile + 2 * digColumns), false);
  play(r, (tile + 1) % digColumns);
  const initial = m.points[0];
  s.stock[0] = [1, 1, 1];
  s.stock[0][s.favourite] = 0;
  const sets = s.sets[0];
  assert.deepEqual(digPreview(s, 0, tile, 'brush'), { min: 8, max: 8, set: true });
  play(r, tile, 'brush');
  assert.equal(m.points[0], initial + 14);
  assert.equal(s.sets[0], sets + 1);
  assert.deepEqual(s.stock[0], [0, 0, 0]);
  assert.equal(exposed(s, tile + 2 * digColumns), true);
  assert(!s.brush[0]);
  assert(s.drill[1] && s.brush[1]);
  for (const hit of [false, true]) {
    const fresh = room(),
      state = fresh.match!.dig!;
    const rock = state.tiles.indexOf(3);
    const other = state.tiles.flatMap((v, i) => (v === 3 && i !== rock ? [i] : []));
    state.amber = hit ? [rock, other[0]] : other.slice(1);
    play(fresh, rock, 'brush');
    assert.equal(fresh.match!.points[0], hit ? 12 : 0);
    assert.equal(state.left, hit ? 1 : 2);
    assert(!state.brush[0]);
  }
});

test('Fossil Fever rejects stale digs, unavailable tools, buried spade moves, forged picks and wrong seats', () => {
  const r = room(),
    m = r.match!,
    s = m.dig!;
  const reject = (args: Partial<DigMove>, seat = m.turn) => {
    const a = { type: 'dig', step: s.step, cell: 0, tool: 'spade', ...args } as DigMove;
    assert.throws(() => act(structuredClone(r), seat, a), GameError);
  };
  reject({}, 1);
  for (const cell of [-1, 0.2, 5, 20, NaN, '1' as unknown as number]) reject({ cell });
  reject({ tool: 'drill' });
  reject({ tool: 'brush', cell: 7 });
  reject({ tool: 'bogus' as DigMove['tool'] });
  play(r, 0, 'brush');
  reject({ cell: 0 });
  play(r, 5);
  reject({ step: 0, cell: 1 });
  reject({ tool: 'brush', cell: 2 });
  play(r, 14, 'drill');
  play(r, 4);
  reject({ tool: 'drill', cell: 16 });
  reject({ cell: 14 });
  assert.equal(s.step, 4);
});

test('Both players can always finish all six sites, preserve inventory through JSON and reset on a rematch', () => {
  for (let n = 0; n < 12; n++) {
    let r = room();
    const favs: number[] = [];
    const expected = [0, 0],
      counts = [0, 0],
      scores = [0, 0];
    for (let site = 0; site < digGame.rounds; site++) {
      const initial = r.match!.dig!;
      favs.push(initial.favourite);
      assert.deepEqual(initial.brush, [true, true]);
      assert.deepEqual(initial.drill, [true, true]);
      assert.equal(initial.step, site * digTurns);
      for (let i = 0; i < digTurns; i++) {
        const m = r.match!,
          s = m.dig!,
          seat = m.turn;
        assert.equal(seat, (site + i) % 2);
        const pub = view(r, seat).match!,
          stage = pub.dig!;
        assert.equal(stage.turns, i);
        const choices = digActions(pub);
        assert(choices.some((a) => a.tool === 'spade'));
        const pick = choices[(n * 3 + i * 7) % choices.length];
        const preview = digPreview(stage, seat, pick.cell, pick.tool);
        const tile = s.tiles[pick.cell];
        const value =
          (tile === 3 ? (s.amber.includes(pick.cell) ? 6 : 0) : tile === s.favourite ? 4 : 2) *
          (pick.tool === 'brush' ? 2 : 1);
        assert(value === preview.min || value === preview.max);
        expected[seat] += value + (preview.set ? 6 : 0);
        if (tile !== 3) counts[seat]++;
        r = JSON.parse(JSON.stringify(r)) as Room;
        onlineMove(r, seat, pick);
        assert.deepEqual(r.match!.points, expected);
        const next = r.match!.dig!;
        assert.equal(next.stock[seat].reduce((a, b) => a + b, 0) + 3 * next.sets[seat], counts[seat]);
        assert(next.stock[seat].every((a) => a >= 0));
        assert(next.stock[seat].includes(0));
      }
      const ended = r.match!;
      assert(ended.revealed && !ended.finished);
      assert.equal(digActions(ended).length, 0);
      const log = ended.dig!.log[site];
      for (const i of [0, 1]) scores[i] += log.points[i];
      assert.deepEqual(scores, expected);
      assert(view(r, 0).match!.dig!.prompt);
      onlineMove(r, 0, { type: 'next' });
      assert.throws(() => onlineMove(structuredClone(r), 0, { type: 'next' }), GameError);
      onlineMove(r, 1, { type: 'next' });
    }
    assert.equal(new Set(favs.slice(0, 3)).size, 3);
    assert.equal(new Set(favs.slice(3)).size, 3);
    assert.notEqual(favs[2], favs[3]);
    assert(r.match!.finished);
    assert.equal(r.tally!.recent.length, 1);
    const winner = expected[0] === expected[1] ? -1 : Number(expected[1] > expected[0]);
    assert.equal(r.tally!.recent[0].winner, winner);
    assert.equal(r.match!.winner, winner);
    onlineMove(r, 1, { type: 'again' });
    onlineMove(r, 0, { type: 'again' });
    assert.equal(r.match!.turn, 1);
    assert.equal(r.match!.dig!.step, 0);
    assert.deepEqual(r.match!.dig!.sets, [0, 0]);
    assert.deepEqual(r.match!.points, [0, 0]);
  }
});
