import { check } from './common';
import type { Match } from './games';

export type Shot = { type: 'shoot'; angle: number; power: number };
export type Stone = { x: number; y: number; seat: number };
export type Rink = { stones: Stone[]; last?: { from: Stone[]; angle: number; power: number } };
export const newRink = (): Rink => ({ stones: [] });
export const house = (round: number) => ({ x: [150, 101, 199][round], y: 103 });
export const rinkWidth = 300,
  rinkHeight = 394,
  radius = 13;
export const ticks = 120;
type Body = Stone & { vx: number; vy: number };
const decel = 525,
  speedMax = 735,
  wallBounce = 0.72;

export function origin(stones: Stone[]) {
  // A weak shot or ricochet may have stopped on the launch point.
  const y = 355;
  const x = [0, -1, 1, -2, 2, -3, 3, -4, 4]
    .map((n) => 150 + n * 30)
    .find((x) => stones.every((s) => Math.hypot(s.x - x, s.y - y) >= 2 * radius))!;
  return { x, y };
}
export function aimAt(stones: Stone[], x: number, y: number): Shot {
  const from = origin(stones);
  const dx = x - from.x,
    dy = Math.max(0, from.y - y);
  const angle = Math.round((Math.atan2(dx, dy) * 180) / Math.PI);
  const power = Math.round((Math.sqrt(2 * decel * Math.hypot(dx, dy)) * 100) / speedMax);
  return {
    type: 'shoot',
    angle: Math.max(-60, Math.min(60, angle)),
    power: Math.max(10, Math.min(100, power)),
  };
}
function walls(s: Body) {
  if (s.x < radius) {
    s.x = radius;
    s.vx = wallBounce * Math.abs(s.vx);
  }
  if (s.x > rinkWidth - radius) {
    s.x = rinkWidth - radius;
    s.vx = -wallBounce * Math.abs(s.vx);
  }
  if (s.y < radius) {
    s.y = radius;
    s.vy = wallBounce * Math.abs(s.vy);
  }
  if (s.y > rinkHeight - radius) {
    s.y = rinkHeight - radius;
    s.vy = -wallBounce * Math.abs(s.vy);
  }
}
function collide(a: Body, b: Body) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  if (d >= 2 * radius || !d) return;
  const nx = dx / d,
    ny = dy / d,
    push = radius - d / 2;
  a.x -= nx * push;
  a.y -= ny * push;
  b.x += nx * push;
  b.y += ny * push;
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (approach <= 0) return;
  // Equal masses, with a small loss of normal velocity at impact.
  const impulse = approach * 0.95;
  a.vx -= nx * impulse;
  a.vy -= ny * impulse;
  b.vx += nx * impulse;
  b.vy += ny * impulse;
}

// Fixed steps keep local animation and authoritative room state in sync.
// Only clients requesting a replay or an aim guide collect any frames.
export function slide(from: Stone[], seat: number, angle: number, power: number, frames?: Stone[][]) {
  const radians = (angle * Math.PI) / 180;
  const v = (speedMax * power) / 100;
  const bodies: Body[] = from.map((s) => ({ ...s, vx: 0, vy: 0 }));
  bodies.push({ ...origin(from), seat, vx: v * Math.sin(radians), vy: -v * Math.cos(radians) });
  const positions = () => bodies.map(({ seat, x, y }) => ({ seat, x, y }));
  frames?.push(positions());
  for (let step = 0; step < ticks * 2; step++) {
    let moving = false;
    for (const b of bodies) {
      const speed = Math.hypot(b.vx, b.vy);
      if (!speed) continue;
      moving = true;
      const ratio = Math.max(0, 1 - decel / (ticks * speed));
      const dt = Math.min(1 / ticks, speed / decel);
      b.x += (b.vx * (1 + ratio) * dt) / 2;
      b.y += (b.vy * (1 + ratio) * dt) / 2;
      b.vx *= ratio;
      b.vy *= ratio;
      walls(b);
    }
    if (!moving) break;
    for (let i = 0; i < bodies.length; i++)
      for (let j = i + 1; j < bodies.length; j++) collide(bodies[i], bodies[j]);
    for (const b of bodies) walls(b);
    frames?.push(positions());
  }
  return positions();
}

export function rinkScore(stones: Stone[], round: number) {
  const goal = house(round),
    points = [0, 0];
  for (const s of stones) {
    const dist = Math.hypot(s.x - goal.x, s.y - goal.y);
    points[s.seat] += dist <= 26 ? 3 : dist <= 52 ? 2 : dist <= 78 ? 1 : 0;
  }
  return points;
}

export function shoot(m: Match, seat: number, move: Shot) {
  const r = m.rink;
  check(
    m.id === 'curl' && r && !m.finished && !m.revealed && r.stones.length < 4 && move.type === 'shoot',
  );
  check((seat === 0 || seat === 1) && seat === m.turn, 'Wait for your turn.');
  const { angle, power } = move;
  check(
    Number.isInteger(angle) &&
      Math.abs(angle) <= 60 &&
      Number.isInteger(power) &&
      power >= 10 &&
      power <= 100,
    'Choose an angle and power on the ice.',
  );
  const stones = slide(r.stones, seat, angle, power);
  m.rink = { stones, last: { from: r.stones, angle, power } };
  m.turn = 1 - seat;
  if (stones.length === 4) {
    const points = rinkScore(stones, m.round);
    m.points[0] += points[0];
    m.points[1] += points[1];
    m.revealed = true;
  }
}
