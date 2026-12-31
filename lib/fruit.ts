import { check, shuffled } from './common';
import type { Match } from './games';

export const fruitGame = {
  id: 'fruit',
  title: 'Fruit Fusion',
  category: 'Co-op',
  min: 15,
  rounds: 1,
  rules:
    'Run a juice stand together for up to 54 drops. Tap or drag to aim, then drop. Matching fruits roll together and merge into a bigger fruit. Each merge earns juice, doubled inside the moving gold lane. Fuse two peaches and your melon goes straight to the press for 35 juice, freeing up space. Each of you can trade the current fruit for the next one once. Score as much juice as you can before the fruit settles above the red line.',
} as const;

export type FruitMove = { type: 'fruit'; step: number; x: number; trade: boolean };
export const fruitNames = ['Blueberry', 'Plum', 'Tangerine', 'Apple', 'Peach', 'Melon'];
export const juice = [0, 2, 4, 8, 14, 35];
export const radii = [20, 25, 32, 39, 47, 50];
export const fruitWidth = 286;
export const fruitFloor = 313;
export const fillLine = 64;
export type Orb = { x: number; y: number; fruit: number };
type Body = Orb & { vx: number; vy: number };
export type Flash = Orb & { tick: number };
export type FruitFrame = { orbs: Orb[]; flashes: Flash[] };
type Drop = { before: Orb[]; x: number; fruit: number; lane: number };
export type FruitState = {
  step: number;
  limit: number;
  orbs: Orb[];
  trade: boolean[];
  next: number[];
  pressed: number;
  fusions: number;
  best?: { seat: number; earned: number };
  overflow: boolean;
  last?: Drop & { seat: number; made: number; earned: number; traded: boolean };
};

// Integrate once on the server. For each turn the clients replay that same drop from
// its compact initial conditions rather than transferring a stream of animation frames.
export function pour(drop: Drop, animate = false) {
  const orbs: Body[] = drop.before.map((o) => ({ ...o, vx: 0, vy: 0 }));
  orbs.push({ x: drop.x, y: 30, fruit: drop.fruit, vx: drop.x <= fruitWidth / 2 ? 0.016 : -0.016, vy: 0 });
  const frames: FruitFrame[] = [];
  const merges: Flash[] = [];
  const snapshot = () => orbs.map(({ x, y, fruit }) => ({ x, y, fruit }));
  let earned = 0, pressed = 0;
  const walls = (a: Body) => {
    const r = radii[a.fruit];
    if (a.x < r || a.x > fruitWidth - r) {
      a.x = Math.min(fruitWidth - r, Math.max(r, a.x));
      a.vx *= -0.22;
    }
    if (a.y > fruitFloor - r) {
      a.y = fruitFloor - r;
      a.vy = a.vy > 1 ? -a.vy * 0.17 : 0;
      a.vx *= 0.91;
    }
  };
  let still = 0;
  for (let tick = 0; tick < 200; tick++) {
    for (const a of orbs) {
      a.vx *= 0.984;
      a.vy = Math.min(8, a.vy + 0.127);
      a.x += a.vx;
      a.y += a.vy;
      walls(a);
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = orbs.length - 1; i > 0; i--) {
        if (i >= orbs.length) continue; // A pressed melon removes both bodies.
        const a = orbs[i], ra = radii[a.fruit];
        for (let j = i - 1; j >= 0; j--) {
          const b = orbs[j], rb = radii[b.fruit];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > (ra + rb) ** 2) continue;
          if (a.fruit === b.fruit) {
            const fruit = a.fruit + 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
            orbs.splice(i, 1);
            if (fruit === 5) {
              orbs.splice(j, 1);
              pressed++;
            } else {
              orbs[j] = { x, y, fruit, vx: (a.vx + b.vx) * 0.35, vy: -0.8 };
              walls(orbs[j]);
            }
            merges.push({ fruit, x, y, tick });
            earned += juice[fruit] * (Math.floor(x * 3 / fruitWidth) === drop.lane ? 2 : 1);
            still = 0;
            break;
          }
          const distance = Math.sqrt(d2);
          const nx = distance ? dx / distance : 1, ny = distance ? dy / distance : 0;
          const penetration = ra + rb - distance;
          // Distribute the impulse by inverse mass. Large fruit barely budge when hit by berries.
          const fa = (rb * rb) / (ra * ra + rb * rb), fb = 1 - fa;
          a.x += nx * penetration * fa;
          a.y += ny * penetration * fa;
          b.x -= nx * penetration * fb;
          b.y -= ny * penetration * fb;
          const speed = Math.min(0, (a.vx - b.vx) * nx + (a.vy - b.vy) * ny);
          const impulse = speed < -1 ? speed * 1.17 : speed;
          a.vx -= impulse * fa * nx;
          a.vy -= impulse * fa * ny;
          b.vx += impulse * fb * nx;
          b.vy += impulse * fb * ny;
          walls(a);
          walls(b);
        }
      }
    }
    if (animate && tick % 3 === 0) {
      frames.push({ orbs: snapshot(), flashes: merges.filter((m) => tick - m.tick <= 32) });
    }
    still = orbs.every((o) => o.vx ** 2 + o.vy ** 2 < 0.03) ? still + 1 : 0;
    if (still > 14) break;
  }
  if (animate) frames.push({ orbs: snapshot(), flashes: [] });
  return { orbs: snapshot(), earned, pressed, made: merges.length, frames };
}

const pick = (previous = -1) => shuffled([0, 1, 2].filter((v) => v !== previous))[0];

export function prepareFruit(m: Match) {
  m.turn = m.starter;
  const first = pick();
  m.fruit = {
    step: 0, limit: m.quick ? 24 : 54, pressed: 0, fusions: 0, overflow: false,
    orbs: shuffled([0, 1, 2]).map((fruit, i) => ({ x: 48 + i * 95, y: fruitFloor - radii[fruit], fruit })),
    trade: [true, true],
    next: [first, pick(first)],
  };
}

export function hideFruit(_m: Match, _seat: number) {
  // Both preview fruits are public, with later fruit drawn as you play.
}

export function moveFruit(m: Match, seat: number, v: FruitMove, _local = false) {
  const s = m.fruit;
  check(s && !m.revealed && !m.finished && m.turn === seat && s.step === v.step);
  check(typeof v.trade === 'boolean' && (!v.trade || s.trade[seat]), 'You have one trade each.');
  const fruit = s.next[Number(v.trade)];
  check(Number.isInteger(v.x) && v.x >= radii[fruit] && v.x <= fruitWidth - radii[fruit], 'Aim inside the basket.');
  const drop = { before: s.orbs, x: v.x, fruit, lane: s.step % 3 };
  const { orbs, made, earned, pressed } = pour(drop);
  s.last = { ...drop, earned, made, seat, traded: v.trade };
  s.orbs = orbs;
  if (v.trade) s.trade[seat] = false;
  s.next.splice(Number(v.trade), 1);
  s.next.push(pick(s.next[0]));
  s.pressed += pressed;
  s.fusions += made;
  if (earned > (s.best?.earned ?? 0)) s.best = { seat, earned };
  s.step++;
  m.score += earned;
  s.overflow = orbs.some((o) => o.y - radii[o.fruit] < fillLine);
  if (s.overflow || s.step === s.limit) {
    m.finished = true;
  } else m.turn = 1 - seat;
}
