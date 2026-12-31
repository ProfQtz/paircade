import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BowlingGame } from '../app/bowling';
import { PongGame } from '../app/pong';
import { HoopsGame } from '../app/hoops';
import { CannonGame } from '../app/cannon';
import { act, GameError, makeRoom, newMatch, onlineMove, view, type Move } from '../lib/games';
import { sports20Keepsakes, frameMarks } from '../lib/sports20';
import { cupRack, movePong } from '../lib/pong';
import { hoopFlight, hoopPeriod, moveHoops } from '../lib/hoops';
import { bowlingPins, bowlingScores, moveBowling, simulateRoll } from '../lib/bowling';
import { cannonArc, moveCannon } from '../lib/cannon';

const players = [
  { name: 'Drew', avatar: 0 },
  { name: 'Cory', avatar: 3 },
];
const strike = { aim: 4, power: 90, spin: 0 };
const gutter = { aim: 55, power: 80, spin: 18 };

test('Sports support public remote turns, reject duplicates and invalid controls, and work locally', () => {
  const moves = [
    { type: 'pong', step: 0, x: 180, y: 150 },
    { type: 'hoops', step: 0, aim: 100, bank: false, phase: 2000 },
    { type: 'bowling', step: 0, ...gutter },
    { type: 'cannon', step: 0, angle: 50, power: 85, boost: false },
  ] as const;
  for (const move of moves) {
    const r = makeRoom('PLAY1234', players, move.type);
    const local = makeRoom('LOCAL', players, move.type);
    assert.throws(() => onlineMove(r, 1, move), GameError);
    for (const [key, value] of Object.entries(move)) {
      if (key === 'type') continue;
      for (const invalid of typeof value === 'boolean'
        ? [0, 'true']
        : [1.1, NaN, Infinity, -999, '20', null]) {
        assert.throws(() => onlineMove(r, 0, { ...move, [key]: invalid } as Move), GameError);
      }
    }
    onlineMove(r, 0, move);
    assert.deepEqual(view(r, 1).match?.[move.type], view(r, 0).match?.[move.type]);
    assert.throws(() => onlineMove(r, r.match!.turn, move), GameError);
    act(local, 0, move);
    assert.equal(local.match![move.type]!.step, 1);
  }
});

test('Cup Clash scores only open cups with wind, equalises throws and caps missed games', () => {
  for (const quick of [true, false]) {
    const rack = cupRack(quick);
    for (const starter of [0, 1]) {
      const m = newMatch('pong', starter, [], quick),
        s = m.pong!;
      const shoot = (index: number) =>
        movePong(m, m.turn, {
          type: 'pong',
          step: s.step,
          x: rack[index].x - s.wind,
          y: rack[index].y,
        });
      for (let i = 0; i < rack.length; i++) {
        const wind = s.wind;
        shoot(i);
        assert.equal(s.wind, wind);
        assert.equal(m.finished, false);
        shoot(0);
      }
      assert.ok(m.finished);
      assert.equal(m.winner, starter);
      assert.equal(m.points[starter], rack.length);
      assert.equal(m.points[1 - starter], 1);
      assert.match(sports20Keepsakes(m, ['A', 'B'])[starter].text, /100% accuracy/);
      const miss = newMatch('pong', starter, [], quick);
      for (let i = 0; i < rack.length * 4; i++)
        movePong(miss, miss.turn, { type: 'pong', step: i, x: 30, y: 228 });
      assert.equal(miss.finished, true);
      assert.equal(miss.winner, -1);
    }
  }
});

test('Hoop Rivals resolves the moving target at impact, including wall-bank flight time and ties', () => {
  for (const quick of [true, false]) {
    const m = newMatch('hoops', 1, [], quick);
    const n = quick ? 4 : 8;
    for (let step = 0; step < 2 * n; step++) {
      const bank = !!m.turn;
      assert.equal(m.round, Math.floor(step / 2));
      const phase = Math.round((1 - hoopFlight(bank) / hoopPeriod(step)) * 10000);
      moveHoops(m, m.turn, { type: 'hoops', step, phase, aim: 180, bank });
    }
    assert.ok(m.finished);
    assert.equal(m.winner, 1);
    assert.deepEqual(m.points, [2 * n, 3 * n]);
    assert.match(sports20Keepsakes(m, ['A', 'B'])[1].text, new RegExp(n + ' bank shots'));
    const blank = newMatch('hoops', 0, [], quick);
    for (let step = 0; step < 2 * n; step++)
      moveHoops(blank, blank.turn, { type: 'hoops', step, phase: 0, aim: 66, bank: false });
    assert.equal(blank.winner, -1);
    assert.deepEqual(blank.points, [0, 0]);
  }
});

test('Bowling Night settles consecutive strike and spare bonuses with the correct extra rolls', () => {
  assert.equal(frameMarks([10, 0, 10]), 'X–/');
  assert.equal(frameMarks([0, 10, 10]), '–/X');
  assert.deepEqual(bowlingScores([[10], [10], [5, 5, 9]], 3), [25, 45, 64]);
  assert.deepEqual(bowlingScores([[10], [5, 5], [10, 10, 10]], 3), [20, 40, 70]);
  assert.deepEqual(
    bowlingScores(
      [
        [5, 5],
        [5, 5],
        [5, 5, 5],
      ],
      3,
    ),
    [15, 30, 45],
  );
  for (const quick of [true, false]) {
    const count = quick ? 3 : 10;
    for (const starter of [0, 1]) {
      const m = newMatch('bowling', starter, [], quick),
        s = m.bowling!;
      while (!m.finished && s.step < 44)
        moveBowling(m, m.turn, { type: 'bowling', step: s.step, ...(m.turn === starter ? strike : gutter) });
      assert.ok(m.finished);
      assert.equal(m.winner, starter);
      assert.equal(m.points[starter], count * 30);
      assert.match(sports20Keepsakes(m, ['A', 'B'])[starter].text, new RegExp(count + 2 + ' strikes'));
      assert.equal(m.points[1 - starter], 0);
      assert.equal(m.round, count - 1);
      assert.deepEqual(s.frames[starter].at(-1), [10, 10, 10]);
      assert.deepEqual(s.frames[1 - starter].at(-1), [0, 0]);
    }
  }
});

test('Bowling Night replays and ordinary scores agree, retaining split pins and resetting on a spare', () => {
  const rack = bowlingPins.map((_, i) => i);
  const split = { aim: 0, spin: 0, power: 90 };
  assert.deepEqual(simulateRoll(rack, split).left, [6, 9]);
  for (let x = -10; x < 10; x++) {
    const v = { aim: x * 3, spin: x, power: 100 };
    assert.deepEqual(simulateRoll(rack, v, true).left, simulateRoll(rack, v).left);
  }
  const m = newMatch('bowling', 1, [], true),
    s = m.bowling!;
  while (!m.finished && s.step < 18) {
    const rolls = s.frames[m.turn][m.round]?.length ?? 0;
    moveBowling(m, m.turn, { type: 'bowling', step: s.step, ...(rolls === 0 ? gutter : strike) });
  }
  assert.ok(m.finished);
  assert.deepEqual(s.frames[1][2], [0, 10, 10]);
  assert.deepEqual(m.points, [40, 40]);
  assert.equal(m.winner, -1);
});

test('Cannon Chaos deforms the hills, limits super shots, applies wind and handles victory by damage', () => {
  for (const seat of [0, 1]) {
    const m = newMatch('cannon', seat),
      s = m.cannon!;
    const shot = { type: 'cannon' as const, step: 0, angle: 45, power: 88, boost: true };
    s.wind = 0;
    const ground = s.ground.slice();
    const direct = cannonArc(seat, s, shot);
    assert.ok(direct.direct);
    assert.equal(direct.damage, 65);
    assert.notDeepEqual(cannonArc(seat, { ...s, wind: 20 }, shot).impact, direct.impact);
    moveCannon(m, seat, shot);
    assert.ok(s.ground.some((y, i) => y > ground[i]));
    assert.equal(m.points[seat], 65);
    moveCannon(m, 1 - seat, { ...shot, step: 1, angle: 12, power: 35 });
    assert.throws(() => moveCannon(m, seat, { ...shot, step: 2 }), GameError);
    s.wind = 0;
    const next = Array.from({ length: 30 }, (_, i) => ({
      ...shot,
      step: 2,
      boost: false,
      power: 71 + i,
    })).find((v) => cannonArc(seat, s, v).damage >= 35)!;
    assert.ok(next);
    moveCannon(m, seat, next);
    assert.ok(m.finished);
    assert.equal(m.points[seat], 100);
    assert.equal(s.last?.damage, 35);
    assert.match(sports20Keepsakes(m, ['A', 'B'])[seat].text, /2 shots · Super blast fired/);
    assert.equal(m.winner, seat);
  }
});

test('Cannon Chaos stops after the agreed number of shots when neither player gets a hit', () => {
  for (const quick of [true, false]) {
    const m = newMatch('cannon', 1, [], quick);
    for (let step = 0; step < (quick ? 6 : 12); step++)
      moveCannon(m, m.turn, { type: 'cannon', step, angle: 12, power: 35, boost: false });
    assert.ok(m.finished);
    assert.equal(m.winner, -1);
  }
});

const sports = { pong: PongGame, hoops: HoopsGame, bowling: BowlingGame, cannon: CannonGame };

test('Sports expose controls only to the active online player, even on a second-player start', () => {
  for (const id of Object.keys(sports) as (keyof typeof sports)[]) {
    const room = makeRoom('EXAMPLE2', players, id);
    for (const starter of [0, 1]) {
      room.match = newMatch(id, starter);
      for (const seat of [0, 1]) {
        const state = view(room, seat);
        const html = renderToStaticMarkup(
          createElement(sports[id], {
            room: state,
            m: state.match!,
            local: false,
            seat,
            busy: false,
            send() {},
          }),
        );
        assert.equal(html.includes('class="btn purple"'), seat === starter, id);
        assert.equal(html.includes('Your turn'), seat === starter, id);
        assert.ok(html.includes('class="sport20Field" data-active="' + (seat === starter) + '"'));
      }
    }
  }
});

test('Bowling on both screens replays the previous roll with the right frame after a turn change', () => {
  const room = makeRoom('EXAMPLE2', players, 'bowling', true);
  for (let step = 0; step < 4; step++) {
    onlineMove(room, room.match!.turn, { type: 'bowling', step, ...gutter });
  }
  assert.equal(room.match?.round, 1);
  for (const seat of [0, 1]) {
    const state = view(room, seat);
    const html = renderToStaticMarkup(
      createElement(BowlingGame, {
        room: state,
        m: state.match!,
        local: false,
        seat,
        busy: false,
        send() {},
      }),
    );
    assert.match(html, /data-active="true" aria-label="Frame 1"/);
    assert.match(html, /Frame 1 · Roll 2/);
    assert.match(html, /Cory in action/);
  }
});

test('Both seats can finish and rematch all four sports online in each mode, including after refresh', () => {
  for (const id of Object.keys(sports) as (keyof typeof sports)[]) {
    for (const quick of [true, false]) {
      let room = makeRoom('EXAMPLE2', players, id, quick);
      for (const starter of [0, 1]) {
        assert.equal(room.match!.turn, starter);
        assert.equal(room.match!.quick, quick);
        for (let i = 0; !room.match!.finished && i < 45; i++) {
          const m = room.match!;
          const seat = m.turn;
          const step = m[id]!.step;
          const move: Move =
            id === 'bowling'
              ? { type: id, step, ...(seat === starter ? strike : gutter) }
              : id === 'pong'
                ? { type: id, step, x: 30, y: 228 }
                : id === 'hoops'
                  ? { type: id, step, aim: 66, bank: false, phase: 0 }
                  : { type: id, step, angle: 12, power: 35, boost: false };
          onlineMove(room, seat, move);
          room = JSON.parse(JSON.stringify(room));
          assert.deepEqual(view(room, 0).match, view(room, 1).match, id);
        }
        assert.ok(room.match!.finished, id);
        assert.equal(room.match!.winner, id === 'bowling' ? starter : -1);
        assert.equal(room.tally!.recent.length, starter + 1);
        const key = room.match!.key;
        onlineMove(room, starter, { type: 'again' });
        assert.equal(room.match!.key, key);
        onlineMove(room, 1 - starter, { type: 'again' });
        assert.notEqual(room.match!.key, key);
        assert.deepEqual(room.match!.points, [0, 0]);
        assert.equal(room.match![id]!.step, 0);
      }
    }
  }
});
