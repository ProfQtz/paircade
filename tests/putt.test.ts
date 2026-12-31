import test from 'node:test';
import assert from 'node:assert/strict';
import { act, onlineMove, view, makeRoom, GameError, newMatch, type Match } from '../lib/games';
import { puttHole, puttGame, roll, courses, type PuttMove } from '../lib/putt';
const players = [
  { name: 'Ada', avatar: 0 },
  { name: 'Pip', avatar: 1 },
];
const move = (m: Match, angle: number, power: number): PuttMove => ({
  type: 'putt',
  angle,
  power,
  step: m.putt!.step,
  round: m.round,
});
const lines = [
  [[63, 82]],
  [
    [139, 64],
    [41, 61],
  ],
  [
    [89, 72],
    [90, 59],
  ],
  [
    [2, 51],
    [89, 77],
  ],
  [
    [128, 58],
    [5, 69],
    [78, 38],
    [178, 48],
  ],
  [
    [19, 46],
    [90, 55],
    [155, 45],
  ],
  [
    [54, 44],
    [90, 23],
    [124, 78],
  ],
  [
    [178, 38],
    [116, 41],
    [153, 9],
    [80, 94],
  ],
  [
    [98, 98],
    [-179, 39],
    [-95, 61],
  ],
  [
    [7, 53],
    [90, 90],
    [153, 100],
    [107, 23],
    [19, 51],
  ],
  [
    [124, 34],
    [51, 32],
    [60, 35],
    [139, 24],
  ],
  [
    [176, 35],
    [138, 40],
    [48, 22],
    [46, 37],
  ],
];

test('Putt Pals has a playable route on all 12 holes in all 4 orientations', () => {
  assert.equal(lines.length, puttGame.rounds);
  assert.equal(courses.length, lines.length);
  for (let flip = 0; flip < 4; flip++)
    lines.forEach((shots, i) => {
      const h = puttHole(i, flip);
      let pos = h.tee,
        complete = false;
      for (let [angle, power] of shots) {
        if (flip & 1) angle = -angle;
        if (flip & 2) angle = (angle >= 0 ? 180 : -180) - angle;
        const s = roll(h, pos, { angle, power });
        assert.deepEqual(s.path[0], pos);
        assert.deepEqual(s.path.at(-1), s.end);
        for (const { x, y } of s.path) assert(x >= 21 && x <= 319 && y >= 21 && y <= 223);
        pos = s.end;
        complete = s.sunk;
        if (complete) break;
      }
      assert(complete, h.name + ' flip ' + flip);
      assert.deepEqual(pos, h.cup);
    });
});

test('Head-to-head rounds allow equal opportunities, record points once, rotate leads and survive reloads', () => {
  let r = makeRoom('ABC23456', players, 'putt');
  for (let i = 0; i < puttGame.rounds; i++) {
    assert.equal(r.match!.turn, i % 2);
    assert.equal(r.match!.round, i);
    const tee = puttHole(i, 0).tee;
    // Use the first orientation so the precomputed strokes are identical each run.
    Object.assign(r.match!.putt!, { flip: 0, balls: [tee, tee] });
    while (!r.match!.revealed) {
      const m = r.match!,
        g = m.putt!,
        seat = m.turn;
      assert.equal(g.step, g.shots[0] + g.shots[1]);
      const [angle, power] = seat === i % 3 ? [90, 1] : lines[i][g.shots[seat]];
      onlineMove(r, seat, move(m, angle, power));
      assert.deepEqual(view(r, 0).match, view(r, 1).match);
      const replay = roll(puttHole(i, 0), g.last!.from, g.last!);
      assert.deepEqual(g.balls[seat], replay.end);
      assert.equal(g.sunk[seat], replay.sunk);
      r = JSON.parse(JSON.stringify(r));
    }
    const result = r.match!.putt!.log[i];
    assert.equal(result.winner, i % 3 === 2 ? -1 : 1 - (i % 3));
    assert.deepEqual(
      result.strokes,
      [0, 1].map((seat) => (i % 3 === seat ? 0 : lines[i].length)),
    );
    assert.equal(
      r.match!.points.reduce((a, b) => a + b),
      2 * (i + 1),
    );
    onlineMove(r, 0, { type: 'next' });
    assert.equal(r.match!.round, i);
    onlineMove(r, 1, { type: 'next' });
  }
  assert(r.match!.finished);
  assert.equal(r.match!.winner, -1);
  assert.deepEqual(r.match!.points, [12, 12]);
  assert.equal(r.match!.putt!.log.length, 12);
  act(r, 0, { type: 'again' });
  assert.equal(r.match!.turn, 1);
  assert.deepEqual(r.match!.points, [0, 0]);
  assert(!r.match!.putt!.log.length);
});

test('Speed, sand, borders, logs and bumpers affect ball travel', () => {
  const green = puttHole(0, 0);
  const from = { x: 45, y: 123 };
  const stroke = { angle: 90, power: 55 };
  const free = roll(green, from, stroke);
  assert(free.end.x > 190 && free.end.x < 200);
  const cup = { x: 100, y: 123 };
  assert(!roll({ ...green, cup }, from, stroke).sunk);
  assert(roll({ ...green, cup }, from, { ...stroke, power: 25 }).sunk);
  assert(roll({ ...green, sand: [cup] }, from, stroke).end.x < free.end.x);
  const wall = roll(
    {
      ...green,
      rails: [
        [
          { x: 180, y: 50 },
          { x: 180, y: 165 },
        ],
      ],
    },
    from,
    stroke,
  );
  assert(wall.end.x < 166);
  const bounce = roll({ ...green, bumps: [{ x: 189, y: 123 }] }, from, stroke);
  assert(bounce.end.x < wall.end.x);
  const bank = roll(green, { x: 312, y: 122 }, stroke);
  assert(bank.end.x < 260);
});

test('Invalid, stale or out of turn shots cannot update a green, two misses tie and the game keeps going', () => {
  const r = makeRoom('ABCD1234', players, 'putt'),
    m = r.match!;
  assert.equal(newMatch('putt', 1).turn, 1);
  const shot = move(m, 90, 10);
  for (const patch of [
    { angle: 11.5 },
    { angle: -181 },
    { angle: 181 },
    { angle: NaN },
    { power: 0 },
    { power: 101 },
    { power: 10.2 },
    { power: NaN },
    { round: 1 },
    { step: 1 },
  ]) {
    assert.throws(() => act(r, 0, { ...shot, ...patch }), GameError);
  }
  assert.throws(() => act(r, 1, shot), GameError);
  assert.throws(() => act(r, 0, { type: 'answer', answer: '0' }), GameError);
  assert.throws(() => act(r, 0, { type: 'next' }), GameError);
  for (let i = 0; i < 10; i++) {
    act(r, m.turn, move(m, 90, 1));
    if (i === 1) assert.throws(() => act(r, 0, shot), GameError);
  }
  assert(m.revealed);
  assert.deepEqual(m.putt!.log[0].strokes, [0, 0]);
  assert.deepEqual(m.points, [1, 1]);
  assert.throws(() => act(r, m.turn, move(m, 90, 10)), GameError);
  act(r, 0, { type: 'next' });
  assert.equal(m.round, 1);
  assert.equal(m.turn, 1);
  assert.throws(() => act(r, 1, shot), GameError);
});
