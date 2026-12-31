import type { Match } from './games';
import { check } from './common';

export const puttGame = {
  id: 'putt',
  title: 'Putt Pals',
  category: 'Classics',
  min: 25,
  rounds: 12,
  rules:
    'Play 12 holes of mini golf. Tap the green to aim, set your power and putt towards the flag. Bank off logs, bounce off mushrooms and watch out for sand. A fast ball rolls over the cup. Take turns, up to five shots each. Fewer shots wins 2 points. Ties earn 1 each, including two misses. Highest total wins.',
} as const;

export type Spot = { x: number; y: number };
type Hole = {
  name: string;
  tee: Spot;
  cup: Spot;
  rails: [Spot, Spot][];
  bumps: Spot[];
  sand: Spot[];
};
type Stroke = { angle: number; power: number };
export type PuttMove = Stroke & { type: 'putt'; round: number; step: number };
export type PuttState = {
  flip: number;
  balls: Spot[];
  shots: number[];
  sunk: boolean[];
  step: number;
  last?: Stroke & { from: Spot; seat: number };
  log: { name: string; strokes: number[]; winner: number }[];
};

const p = (x: number, y: number): Spot => ({ x, y });
const bar = (x: number, y: number, a: number, b: number): [Spot, Spot] => [p(x, y), p(a, b)];
export const courses: Hole[] = [
  { name: 'First crush', tee: p(48, 184), cup: p(286, 62), rails: [], bumps: [], sand: [] },
  {
    name: 'Lovers’ lane',
    tee: p(49, 54),
    cup: p(291, 55),
    rails: [bar(169, 24, 169, 128)],
    bumps: [],
    sand: [],
  },
  {
    name: 'Sugar shores',
    tee: p(48, 122),
    cup: p(295, 120),
    rails: [bar(125, 23, 125, 82), bar(215, 165, 215, 221)],
    bumps: [],
    sand: [p(171, 122)],
  },
  {
    name: 'Ladybird bend',
    tee: p(45, 190),
    cup: p(293, 48),
    rails: [],
    bumps: [p(106, 162), p(169, 109), p(239, 90)],
    sand: [],
  },
  {
    name: 'Pink lemonade',
    tee: p(48, 56),
    cup: p(293, 183),
    rails: [bar(102, 23, 162, 126), bar(216, 124, 245, 221)],
    bumps: [],
    sand: [p(155, 194)],
  },
  {
    name: 'Twin peaks',
    tee: p(48, 191),
    cup: p(292, 190),
    rails: [bar(103, 220, 143, 105), bar(196, 105, 235, 220)],
    bumps: [p(169, 44)],
    sand: [],
  },
  {
    name: 'Pebble beach',
    tee: p(44, 122),
    cup: p(292, 122),
    rails: [bar(164, 88, 164, 155)],
    bumps: [p(95, 46), p(240, 197)],
    sand: [p(103, 159), p(239, 87)],
  },
  {
    name: 'Butterfly bay',
    tee: p(53, 56),
    cup: p(286, 182),
    rails: [bar(98, 52, 146, 86), bar(192, 158, 240, 192)],
    bumps: [p(169, 123)],
    sand: [p(69, 193), p(276, 56)],
  },
  {
    name: 'Over the moon',
    tee: p(52, 50),
    cup: p(52, 191),
    rails: [bar(24, 122, 221, 122)],
    bumps: [p(276, 121)],
    sand: [p(150, 61)],
  },
  {
    name: 'Cherry slalom',
    tee: p(43, 191),
    cup: p(295, 52),
    rails: [bar(109, 97, 109, 221), bar(229, 23, 229, 143)],
    bumps: [p(171, 72), p(169, 177)],
    sand: [],
  },
  {
    name: 'Honeycomb',
    tee: p(43, 119),
    cup: p(292, 122),
    rails: [bar(178, 22, 178, 89), bar(178, 157, 178, 221)],
    bumps: [p(103, 118), p(248, 117)],
    sand: [p(115, 53), p(235, 190)],
  },
  {
    name: 'Sunset spiral',
    tee: p(43, 57),
    cup: p(171, 123),
    rails: [bar(101, 24, 101, 150), bar(163, 189, 253, 189), bar(253, 189, 253, 73), bar(253, 73, 172, 73)],
    bumps: [p(66, 191)],
    sand: [p(155, 124)],
  },
];
export const puttLimit = 5;
export function puttHole(round: number, flip: number): Hole {
  const src = courses[round];
  const mirror = (a: Spot) => p(flip & 1 ? 340 - a.x : a.x, flip & 2 ? 244 - a.y : a.y);
  return {
    name: src.name,
    tee: mirror(src.tee),
    cup: mirror(src.cup),
    rails: src.rails.map(([a, b]) => [mirror(a), mirror(b)]),
    bumps: src.bumps.map(mirror),
    sand: src.sand.map(mirror),
  };
}

const dt = 1 / 180;
const friction = 300;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
// Use the same fixed steps for the authoritative shot, the aim guide and both clients' animation.
// Wall impacts reflect normal velocity with energy loss. Springy mushrooms can add a little speed.
export function roll(h: Hole, from: Spot, shot: Stroke) {
  const angle = (shot.angle * Math.PI) / 180;
  const range = shot.power * (2 + shot.power * 0.014);
  const speed = Math.sqrt(2 * friction * range);
  let vx = speed * Math.sin(angle),
    vy = -speed * Math.cos(angle);
  let { x, y } = from;
  const path = [from];
  function impact(cx: number, cy: number, clearance: number, e: number) {
    const dx = x - cx,
      dy = y - cy,
      d = Math.hypot(dx, dy);
    if (d >= clearance || d === 0) return;
    const nx = dx / d,
      ny = dy / d;
    x = cx + nx * clearance;
    y = cy + ny * clearance;
    const into = vx * nx + vy * ny;
    if (into < 0) {
      vx -= (1 + e) * into * nx;
      vy -= (1 + e) * into * ny;
    }
  }
  for (let i = 0; i < 720; i++) {
    const v = Math.hypot(vx, vy);
    if (v < 0.01) break;
    const sand = h.sand.some((s) => Math.hypot((x - s.x) / 32, (y - s.y) / 23) < 1);
    const after = Math.max(0, v - (sand ? 3.3 : 1) * friction * dt);
    const t = (1 + after / v) * dt * 0.5;
    x += vx * t;
    y += vy * t;
    vx *= after / v;
    vy *= after / v;
    for (const [a, b] of h.rails) {
      const dx = b.x - a.x,
        dy = b.y - a.y;
      const u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
      impact(a.x + u * dx, a.y + u * dy, 14, 0.76);
    }
    for (const bump of h.bumps) impact(bump.x, bump.y, 23, 1.16);
    if (x < 21 || x > 319) {
      vx *= -0.81;
      x = clamp(x, 21, 319);
    }
    if (y < 21 || y > 223) {
      vy *= -0.81;
      y = clamp(y, 21, 223);
    }
    if (Math.hypot(vx, vy) < 217 && Math.hypot(x - h.cup.x, y - h.cup.y) <= 10) {
      path.push(h.cup);
      return { path, sunk: true, end: h.cup };
    }
    path.push(p(x, y));
  }
  return { path, sunk: false, end: path[path.length - 1] };
}

export function preparePutt(m: Match) {
  const flip = Math.floor(Math.random() * 4);
  const h = puttHole(m.round, flip);
  m.turn = (m.starter + m.round) % 2;
  m.putt = {
    flip,
    balls: [h.tee, h.tee],
    shots: [0, 0],
    sunk: [false, false],
    step: 0,
    log: m.putt?.log || [],
  };
}

export function movePutt(m: Match, seat: number, a: PuttMove) {
  const g = m.putt;
  check(g && !m.finished && !m.revealed && m.turn === seat && a.step === g.step && m.round === a.round);
  const { angle, power } = a;
  check(Number.isInteger(angle) && angle >= -180 && angle <= 180, 'Choose an angle on the green.');
  check(Number.isInteger(power) && power >= 1 && power <= 100, 'Set power from 1 to 100.');
  const done = (i: number) => g.sunk[i] || g.shots[i] >= puttLimit;
  check(!done(seat));
  const h = puttHole(m.round, g.flip);
  const from = g.balls[seat];
  const result = roll(h, from, { angle, power });
  g.last = { from, seat, angle, power };
  g.step++;
  g.shots[seat]++;
  g.sunk[seat] = result.sunk;
  g.balls[seat] = result.end;
  if (!done(1 - seat)) m.turn = 1 - seat;
  if (!done(0) || !done(1)) return;
  const strokes = g.shots.map((s, i) => (g.sunk[i] ? s : 0));
  const [left, right] = strokes.map((s) => s || puttLimit + 1);
  const winner = left === right ? -1 : Number(right < left);
  if (winner < 0) {
    m.points[0]++;
    m.points[1]++;
  } else m.points[winner] += 2;
  g.log.push({ name: h.name, strokes, winner });
  m.revealed = true;
  if (m.round + 1 === puttGame.rounds)
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}

// There is no private information. Clients reconstruct the path from the last stroke.
export function hidePutt(_v: Match, _seat: number) {}
