import { check } from './common';
import type { Match } from './games';
import { between, clamp, finishSport, validateTurn, type Point } from './sports20';

export const bowlingGame = {
  id: 'bowling',
  title: 'Bowling Night',
  category: 'Classics',
  min: 18,
  rounds: 10,
  rules:
    'Swipe up to roll or use the controls to aim, add spin and set power. Knock over ten pins in one roll for a strike and add the next two rolls to its score. A spare adds the next roll. Complete ten frames. Strike or spare in the last frame to earn the bonus rolls. The scoreboard updates as bonuses arrive.',
} as const;

export type Roll = { aim: number; spin: number; power: number };
export type BowlingMove = Roll & { type: 'bowling'; step: number };
export type BowlingState = {
  step: number;
  standing: number[];
  frames: number[][][];
  last?: Roll & { seat: number; pins: number; standing: number[]; frame: number };
};

export const bowlingPins: Point[] = Array.from({ length: 10 }, (_, i) => {
  const row = Math.floor((Math.sqrt(1 + i * 8) - 1) / 2);
  return { x: (i - (row * (row + 1)) / 2) * 20 - row * 10, y: row * Math.sqrt(300) };
});
const rack = () => bowlingPins.map((_, i) => i);
export function prepareBowling(m: Match) {
  m.bowling = { step: 0, standing: rack(), frames: [[], []] };
  m.turn = m.starter;
}

// In lane space the head pin is at zero. A hook builds over the last half of
// the lane. Once it reaches the pin deck the ball is a freely moving body.
export const laneX = (v: Roll, t: number) => v.aim * t + v.spin * Math.max(0, 2 * t - 1) ** 2;

type Body = Point & { vx: number; vy: number; id: number; radius: number; mass: number; down: boolean };
type Snapshot = Pick<Body, 'id' | 'x' | 'y' | 'down' | 'vx'>[];
export function simulateRoll(standing: number[], v: Roll, record = false) {
  const frames: Snapshot[] = [];
  const speed = 0.104 * v.power;
  const ball: Body = { id: -1, x: 0, y: -225, vx: 0, vy: speed, radius: 8, mass: 4.6, down: false };
  const bodies: Body[] = [
    ball,
    ...standing.map((id) => ({
      ...bowlingPins[id],
      id,
      vx: 0,
      vy: 0,
      radius: 4.5,
      mass: 1,
      down: false,
    })),
  ];
  const capture = () => {
    if (record) frames.push(bodies.map(({ id, x, y, down, vx }) => ({ id, x, y, down, vx })));
  };
  capture();
  // Use small fixed substeps so even fast glancing pin collisions register.
  const dt = 0.125;
  let gutter = false;
  const steps = Math.ceil((225 / speed + 26) / dt);
  for (let i = 1; i <= steps; i++) {
    for (const b of bodies) {
      b.y += b.vy * dt;
      if (b.id === -1 && b.y < -15) {
        const x = laneX(v, 1 + b.y / 225);
        b.vx = (x - b.x) / dt;
        b.x = x;
      } else {
        b.x += b.vx * dt;
        if (b.id !== -1) {
          b.vx *= 0.991;
          b.vy *= 0.991;
        }
      }
    }
    if (gutter || Math.abs(ball.x) >= 48) {
      gutter = true;
      ball.x = Math.sign(ball.x) * 55;
      ball.vx = 0;
    }
    if (ball.y > -15) {
      for (let a = gutter ? 1 : 0; a < bodies.length; a++) {
        const p = bodies[a];
        for (let b = a + 1; b < bodies.length; b++) {
          const q = bodies[b];
          const dx = q.x - p.x,
            dy = q.y - p.y;
          const len = Math.hypot(dx, dy);
          if (!len || len > p.radius + q.radius) continue;
          const nx = dx / len,
            ny = dy / len;
          const relativeSpeed = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
          if (relativeSpeed <= 0) continue;
          const impulse = (1.67 * relativeSpeed) / (1 / p.mass + 1 / q.mass);
          p.vx -= (nx * impulse) / p.mass;
          p.vy -= (ny * impulse) / p.mass;
          q.vx += (nx * impulse) / q.mass;
          q.vy += (ny * impulse) / q.mass;
          if (p.id !== -1 && Math.hypot(p.vx, p.vy) > 1.35) p.down = true;
          if (Math.hypot(q.vx, q.vy) > 1.35) q.down = true;
        }
      }
    }
    if (i % 4 === 0) capture();
  }
  capture();
  const left = bodies.filter((b) => b.id !== -1 && !b.down).map((b) => b.id);
  return { frames, left, gutter: gutter && standing.length === left.length };
}

// Use actual roll order for bonus scoring, including consecutive strikes and
// the tenth frame's extra balls. Pending bonuses fill in as rolls arrive.
export function bowlingScores(frames: number[][], count: number) {
  let total = 0;
  const rolls = frames.flat();
  let at = 0;
  return frames.map((frame, i) => {
    const pins = frame.reduce((n, roll) => n + roll, 0);
    at += frame.length;
    total += pins;
    if (i < count - 1 && pins === 10) {
      total += rolls[at] ?? 0;
      if (frame[0] === 10) total += rolls[at + 1] ?? 0;
    }
    return total;
  });
}

export function moveBowling(m: Match, seat: number, v: BowlingMove, _local = false) {
  const s = m.bowling!;
  validateTurn(m, seat, s, v.step);
  const { aim, spin, power } = v;
  check(between(aim, -55, 55) && between(spin, -18, 18) && between(power, 40, 100));
  const { left } = simulateRoll(s.standing, v);
  const pins = s.standing.length - left.length;
  const frames = s.frames[seat];
  const frame = (frames[m.round] ??= []);
  const count = m.quick ? 3 : 10;
  s.last = { seat, pins, standing: s.standing, aim, spin, power, frame: m.round };
  s.step++;
  frame.push(pins);
  m.points[seat] = bowlingScores(frames, count)[m.round];

  const final = m.round === count - 1;
  const bonus = final && frame.length === 2 && (frame[0] === 10 || !left.length);
  if ((frame.length === 1 && (final || left.length)) || bonus) {
    s.standing = left.length ? left : rack();
    return;
  }
  if (final && seat !== m.starter) {
    s.standing = left;
    finishSport(m);
    return;
  }
  s.standing = rack();
  if (seat !== m.starter) m.round++;
  m.turn = 1 - seat;
}

export function hideBowling(_m: Match, _seat: number) {}
