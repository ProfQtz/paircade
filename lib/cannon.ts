import { check } from './common';
import type { Match } from './games';
import { between, breeze, clamp, finishSport, validateTurn, type Point } from './sports20';

export const cannonGame = {
  id: 'cannon',
  title: 'Cannon Chaos',
  category: 'Classics',
  min: 10,
  rounds: 1,
  rules:
    'Drag on the hills or use angle and power to aim. Check the wind and fire. The dots show the first part of your arc. Every blast digs a crater and can lower the other cannon. Get close for splash damage or hit directly for 40. Each player has one super blast worth up to 65. Reach 100 damage first or lead after six shots each.',
} as const;

export type CannonAim = { angle: number; power: number; boost: boolean };
export type CannonMove = { type: 'cannon'; step: number } & CannonAim;
export type CannonState = {
  step: number;
  wind: number;
  ground: number[];
  used: boolean[];
  prior: (CannonAim | null)[];
  last?: CannonAim & { ground: number[]; wind: number; seat: number; damage: number };
};

export function prepareCannon(m: Match) {
  const hill = Math.random() * 25;
  const hollow = Math.random() * 35;
  const ground = Array.from({ length: 121 }, (_, i) => {
    const x = i * 4;
    const ridge = 1 - Math.cos((Math.PI * 2 * x) / 480);
    return Math.round(
      231 +
        Math.cos((x * Math.PI) / 60) * 8 -
        (28 + hill) * ridge +
        hollow * Math.exp(-((x - 240) ** 2) / 2000),
    );
  });
  m.turn = m.starter;
  m.cannon = { step: 0, wind: breeze(22), ground, used: [false, false], prior: [null, null] };
}

export const cannonOrigin = (seat: number, ground: number[]) => ({
  x: seat === 0 ? 44 : 436,
  y: ground[seat === 0 ? 11 : 109] - 17,
});

type Surface = Pick<CannonState, 'ground' | 'wind'>;
export function cannonArc(seat: number, surface: Surface, shot: CannonAim) {
  const { ground, wind } = surface;
  const origin = cannonOrigin(seat, ground);
  const target = cannonOrigin(1 - seat, ground);
  const angle = (shot.angle * Math.PI) / 180;
  const speed = 0.225 * shot.power;
  const vx = Math.cos(angle) * speed * (seat ? -1 : 1);
  const vy = -Math.sin(angle) * speed;
  const points: Point[] = [];
  let hit = false;
  let direct = false;
  // Fixed time substeps keep the trajectories independent of display refresh rate.
  for (let i = 0; i <= 400; i++) {
    const t = i / 8;
    const x = origin.x + t * (vx + (t * wind) / 200);
    const y = origin.y + t * (vy + t * 0.5);
    points.push({ x, y });
    if (x < 0 || x > 480) break;
    direct = Math.hypot(x - target.x, y - target.y) <= 21;
    if (direct || y >= ground[Math.round(x / 4)] - 4) {
      hit = true;
      break;
    }
  }
  const impact = points[points.length - 1];
  const radius = shot.boost ? 90 : 64;
  const d = Math.max(0, Math.hypot(impact.x - target.x, impact.y - target.y) - 21);
  const damage = hit ? Math.round((shot.boost ? 65 : 40) * Math.max(0, 1 - d / radius)) : 0;
  return { points, impact, damage, hit, direct };
}

export function moveCannon(m: Match, seat: number, v: CannonMove, _local = false) {
  const s = m.cannon!;
  validateTurn(m, seat, s, v.step);
  const { angle, power, boost } = v;
  check(between(angle, 12, 68) && between(power, 35, 100) && typeof boost === 'boolean');
  check(!boost || !s.used[seat], 'You’ve used your super blast.');
  const { impact, damage: potential, hit } = cannonArc(seat, s, v);
  const damage = Math.min(potential, 100 - m.points[seat]);
  s.last = { seat, angle, power, boost, wind: s.wind, ground: s.ground, damage };
  s.prior[seat] = { angle, power, boost: false };
  if (boost) s.used[seat] = true;
  m.points[seat] += damage;
  if (hit) {
    const radius = boost ? 58 : 38;
    s.ground = s.ground.map((y, i) => {
      const distance = i * 4 - impact.x;
      if (Math.abs(distance) >= radius) return y;
      const depth = Math.sqrt(radius ** 2 - distance ** 2);
      return Math.round(clamp(impact.y + depth, y, 287));
    });
  }
  s.step++;
  if (s.step % 2 === 0) s.wind = breeze(24);
  if (m.points[seat] >= 100 || s.step === (m.quick ? 6 : 12)) finishSport(m);
  else m.turn = 1 - seat;
}

export function hideCannon(_m: Match, _seat: number) {}
