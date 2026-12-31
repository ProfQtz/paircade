import { check } from './common';
import type { Match } from './games';

export const poolGame = {
  id: 'pool',
  title: 'Pocket Pool',
  category: 'Classics',
  min: 12,
  rounds: 1,
  rules:
    'Pot any five colours to win. Each pot earns a point and another shot. Sink the white ball and your partner gets the turn and any colours you potted on that shot. The white returns near its starting spot. After 36 shots, the higher score wins. Tap or drag to aim. The dotted line shows where the first colour should roll. Adjust power before shooting.',
} as const;

export const poolLimit = 36;
export const poolTable = { w: 264, h: 440, r: 10.5, hole: 16 };
const { w, h, r, hole } = poolTable;
type Point = { x: number; y: number };
export const poolHoles: Point[] = [0, h / 2, h].flatMap((y) =>
  [0, w].map((x) => ({ x: x === 0 ? 4 : w - 4, y: y === 0 ? 4 : y === h ? h - 4 : y })),
);
export type PoolBall = Point & { id: number };
type Aim = { angle: number; power: number };
export type PoolMove = Aim & { type: 'pool'; step: number };
export type PoolState = {
  balls: PoolBall[];
  step: number;
  sunk: number[][];
  last?: Aim & { before: PoolBall[]; seat: number; scratch: boolean; pots: number[] };
};

const cueStart = { x: w / 2, y: h * 0.76 };
export function preparePool(m: Match) {
  const balls: PoolBall[] = [{ id: 0, ...cueStart }];
  const ids = [1, 2, 3, 4, 9, 5, 6, 7, 8];
  for (const [i, n] of [1, 2, 3, 2, 1].entries()) {
    for (let j = 0; j < n; j++)
      balls.push({
        id: ids[balls.length - 1],
        x: w / 2 + (j - (n - 1) / 2) * (2 * r + 0.45),
        y: 148 - (i * (2 * r + 0.45) * Math.sqrt(3)) / 2,
      });
  }
  m.pool = { balls, step: 0, sunk: [[], []] };
  m.turn = m.starter;
}

const length = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function respot(balls: PoolBall[]) {
  // Search outwards from the head spot. There are at most nine blockers.
  for (let i = 0; i <= 4; i++)
    for (let v = -i; v <= i; v++)
      for (let u = -i; u <= i; u++) {
        if (Math.max(Math.abs(u), Math.abs(v)) !== i) continue;
        const p = { id: 0, x: cueStart.x + u * 23, y: cueStart.y + v * 23 };
        if (balls.every((b) => length(p, b) > r * 2)) return p;
      }
  throw new Error('No room for the cue ball');
}

// Angles are hundredths of a degree clockwise from up. The server stores
// only the shot and final layout. Each screen can reconstruct the same roll.
export const poolAngle = (d: number) => ((Math.round(d) % 36000) + 36000) % 36000;
export const angleTo = (a: Point, b: Point) =>
  poolAngle((Math.atan2(b.x - a.x, a.y - b.y) * 18000) / Math.PI);
const vector = (angle: number) => ({
  x: Math.sin((angle * Math.PI) / 18000),
  y: -Math.cos((angle * Math.PI) / 18000),
});
const speed = (power: number) => 80 + power * 5.85;
const friction = 121;

// First collision of a ray with the cushions or a ball. The ghost ball
// gives the contact normal, and therefore the initial object-ball heading.
function trace(balls: PoolBall[], start: Point, v: Point, skip = 0) {
  const wall = (p: number, dir: number, max: number) =>
    dir > 0 ? (max - r - p) / dir : dir < 0 ? (r - p) / dir : Infinity;
  let dist = Math.min(wall(start.x, v.x, w), wall(start.y, v.y, h));
  let hit: PoolBall | undefined;
  for (const ball of balls) {
    if (ball.id === 0 || ball.id === skip) continue;
    const x = ball.x - start.x,
      y = ball.y - start.y;
    const along = x * v.x + y * v.y,
      off = x * v.y - y * v.x;
    if (along <= 0 || Math.abs(off) >= 2 * r) continue;
    const contact = Math.max(0, along - Math.sqrt(4 * r * r - off * off));
    if (contact < dist) {
      dist = contact;
      hit = ball;
    }
  }
  return { dist, hit };
}
export function poolGuide(balls: PoolBall[], aim: Aim) {
  const cue = balls[0],
    v = vector(aim.angle),
    { dist, hit } = trace(balls, cue, v);
  const travel = speed(aim.power) ** 2 / (2 * friction);
  const end = { x: cue.x + v.x * Math.min(travel, dist), y: cue.y + v.y * Math.min(travel, dist) };
  if (!hit || travel < dist) return { end, hit: undefined, tip: undefined, short: travel < dist };
  const normal = { x: (hit.x - end.x) / (2 * r), y: (hit.y - end.y) / (2 * r) };
  const run = (travel - dist) * (v.x * normal.x + v.y * normal.y) ** 2;
  const ext = Math.min(126, run, trace(balls, hit, normal, hit.id).dist);
  return { end, hit, tip: { x: hit.x + normal.x * ext, y: hit.y + normal.y * ext }, short: false };
}

export function poolShot(from: PoolBall[], aim: Aim, replay = false) {
  const v = vector(aim.angle),
    s = speed(aim.power);
  const moving = from.map((b) => ({
    ...b,
    vx: b.id === 0 ? v.x * s : 0,
    vy: b.id === 0 ? v.y * s : 0,
    out: false,
  }));
  const balls = () => moving.filter((b) => !b.out).map(({ id, x, y }) => ({ id, x, y }));
  const frames: PoolBall[][] = replay ? [balls()] : [],
    pots: number[] = [];
  let scratch = false;
  // Fixed steps keep the fastest ball below 2.3 units per step against
  // a 21-unit diameter. Energy is lost at cushions, in impacts and to felt.
  const hz = 300;
  for (let tick = 1; tick <= hz * 7; tick++) {
    for (const a of moving) {
      if (a.out) continue;
      a.x += a.vx / hz;
      a.y += a.vy / hz;
      const mag = Math.sqrt(a.vx * a.vx + a.vy * a.vy);
      const ratio = mag > 0 ? Math.max(0, 1 - friction / (mag * hz)) : 0;
      a.vx *= ratio;
      a.vy *= ratio;
    }
    for (let i = 0; i < moving.length; i++) {
      const a = moving[i];
      if (a.out) continue;
      for (let j = i + 1; j < moving.length; j++) {
        const b = moving[j];
        if (b.out) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y,
          dsq = dx * dx + dy * dy;
        if (dsq >= 4 * r * r) continue;
        const d = Math.sqrt(dsq),
          nx = d ? dx / d : 1,
          ny = d ? dy / d : 0;
        const push = (2 * r - d) / 2;
        a.x -= push * nx;
        a.y -= push * ny;
        b.x += push * nx;
        b.y += push * ny;
        // Equal masses, coefficient of restitution 0.96.
        const impulse = Math.max(0, 0.98 * ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny));
        a.vx -= impulse * nx;
        a.vy -= impulse * ny;
        b.vx += impulse * nx;
        b.vy += impulse * ny;
      }
    }
    let rolling = false;
    for (const b of moving) {
      if (b.out) continue;
      if (
        (b.x <= hole + 4 || b.x >= w - hole - 4) &&
        poolHoles.some((p) => (p.x - b.x) ** 2 + (p.y - b.y) ** 2 <= hole * hole)
      ) {
        b.out = true;
        if (b.id === 0) scratch = true;
        else pots.push(b.id);
        continue;
      }
      if (b.x < r) {
        b.x = r;
        if (b.vx < 0) b.vx *= -0.82;
      }
      if (b.x > w - r) {
        b.x = w - r;
        if (b.vx > 0) b.vx *= -0.82;
      }
      if (b.y < r) {
        b.y = r;
        if (b.vy < 0) b.vy *= -0.82;
      }
      if (b.y > h - r) {
        b.y = h - r;
        if (b.vy > 0) b.vy *= -0.82;
      }
      if (b.vx !== 0 || b.vy !== 0) rolling = true;
    }
    if (replay && (tick % 5 === 0 || !rolling)) frames.push(balls());
    if (!rolling) break;
  }
  const after = balls();
  if (scratch) after.unshift(respot(after));
  return { after, frames, pots, scratch };
}

export function movePool(m: Match, seat: number, move: PoolMove) {
  const s = m.pool;
  check(s && !m.finished && !m.revealed && m.turn === seat && move.step === s.step && s.step < poolLimit);
  const { angle, power } = move;
  check(
    Number.isInteger(angle) &&
      angle >= 0 &&
      angle < 36000 &&
      Number.isInteger(power) &&
      power >= 1 &&
      power <= 100,
    'Choose a valid angle and power.',
  );
  const { after, pots, scratch } = poolShot(s.balls, { angle, power });
  s.last = { angle, power, seat, before: s.balls, pots, scratch };
  s.balls = after;
  s.step++;
  const credited = scratch ? 1 - seat : seat;
  s.sunk[credited].push(...pots);
  m.points[credited] += pots.length;
  if (!pots.length || scratch) m.turn = 1 - seat;
  if (m.points[credited] >= 5 || s.step === poolLimit) {
    m.finished = true;
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  }
}

// Prefer a straightforward open pot in automated play. If all lines are
// blocked, break up the nearest cluster with a direct stroke.
export function poolActions(m: Match): PoolMove[] {
  const s = m.pool;
  if (!s || m.finished || m.revealed) return [];
  const cue = s.balls[0];
  const shot = (angle: number, power: number): PoolMove => ({ type: 'pool', step: s.step, angle, power });
  const options: { a: PoolMove; cost: number }[] = [];
  for (const b of s.balls.slice(1))
    for (const hole of poolHoles) {
      const toward = length(b, hole);
      const norm = { x: (hole.x - b.x) / toward, y: (hole.y - b.y) / toward };
      const ghost = { x: b.x - 2 * r * norm.x, y: b.y - 2 * r * norm.y };
      const angle = angleTo(cue, ghost),
        v = vector(angle),
        dot = v.x * norm.x + v.y * norm.y;
      if (dot < 0.44 || trace(s.balls, cue, v).hit !== b || trace(s.balls, b, norm, b.id).hit) continue;
      const energy = length(cue, ghost) + toward / (dot * dot);
      if (energy < 1500)
        options.push({
          a: shot(angle, Math.min(100, Math.ceil((Math.sqrt(2 * friction * energy) * 1.14 - 80) / 5.85))),
          cost: energy,
        });
    }
  const near = s.balls.slice(1).sort((a, b) => length(cue, a) - length(cue, b))[0];
  return [
    ...options.sort((a, b) => a.cost - b.cost).map((o) => o.a),
    shot(angleTo(cue, near), s.step === 0 ? 96 : 73),
  ];
}
