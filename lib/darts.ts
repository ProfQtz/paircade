import { check } from './common';
import type { Match } from './games';

export const dartsGame = {
  id: 'darts',
  title: 'Darts 301',
  category: 'Classics',
  min: 10,
  rounds: 1,
  rules:
    'Take turns throwing up to three darts. Get from 301 to exactly zero first. Any finish counts. Go below zero and you lose all points from that turn. Tap a wedge to aim, then throw when the gold dot is in the middle. The thin inner ring triples a number and the thin outer ring doubles it. The bull scores 25 or 50. After 12 turns each, the lowest number left wins.',
} as const;
export const visitCap = 12;
export const wedges = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
export type DartsAim = { value: number; ring: number };
export type DartsMove = DartsAim & { type: 'darts'; step: number; release: number };
type Hit = {
  x: number;
  y: number;
  score: number;
  label: string;
  seat: number;
  visit: number;
  before: number;
  after: number;
  bust: boolean;
};
export type DartsState = { step: number; visit: number; count: number; start: number; hits: Hit[] };
export function prepareDarts(m: Match) {
  m.darts = { step: 0, visit: 0, count: 0, start: 0, hits: [] };
  m.turn = m.starter;
}
export function dartLabel(a: DartsAim) {
  if (a.value === 25) return a.ring === 1 ? 'Outer bull' : 'Bull';
  return (a.ring === 3 ? 'T' : a.ring === 2 ? 'D' : '') + a.value;
}
const radians = Math.PI / 10;
function segment(x: number, y: number) {
  return wedges[(Math.floor(Math.atan2(x, -y) / radians + 0.5) + 20) % 20];
}
// Measurements on the face are in millimetres. Only the aim assist
// widens the thin rings for a fingertip. Scoring uses the real wires.
export function pickDartsAim(x: number, y: number): DartsAim {
  const r = Math.hypot(x, y);
  if (r < 22) return { value: 25, ring: r < 11 ? 2 : 1 };
  return { value: segment(x, y), ring: r >= 154 && r <= 176 ? 2 : r >= 92 && r <= 114 ? 3 : 1 };
}
export function dartScore(x: number, y: number) {
  const r = Math.hypot(x, y);
  if (r > 170) return { score: 0, label: 'Miss' };
  const a =
    r <= 15.9
      ? { value: 25, ring: r <= 6.35 ? 2 : 1 }
      : { value: segment(x, y), ring: r >= 162 ? 2 : r >= 99 && r <= 107 ? 3 : 1 };
  return { score: a.ring * a.value, label: dartLabel(a) };
}
// The visible aim drifts both across a wedge and along its length.
// The room replays the release phase on this path to score the shot.
export function dartPoint(a: DartsAim, release: number, step: number) {
  const angle = (a.value === 25 ? 0 : wedges.indexOf(a.value)) * radians;
  const r = a.value === 25 ? (a.ring === 1 ? 11 : 0) : a.ring === 1 ? 130 : a.ring === 2 ? 166 : 103;
  const d = release / 1000,
    radial = r + (step % 2 ? -24 : 24) * d,
    cross = 32 * d;
  return {
    x: Math.sin(angle) * radial + Math.cos(angle) * cross,
    y: -Math.cos(angle) * radial + Math.sin(angle) * cross,
  };
}
export function moveDarts(m: Match, seat: number, v: DartsMove) {
  const s = m.darts;
  check(s && !m.finished && !m.revealed && seat === m.turn && s.step === v.step);
  check(
    Number.isInteger(v.value) &&
      ((v.value >= 1 && v.value <= 20) || v.value === 25) &&
      Number.isInteger(v.ring) &&
      v.ring >= 1 &&
      v.ring <= (v.value === 25 ? 2 : 3),
    'Choose a valid target.',
  );
  check(Number.isInteger(v.release) && Math.abs(v.release) <= 1000, 'Try the throw again.');
  const { x, y } = dartPoint(v, v.release, s.step);
  const { score, label } = dartScore(x, y);
  const before = 301 - m.points[seat],
    bust = score > before;
  m.points[seat] = bust ? s.start : m.points[seat] + score;
  const after = 301 - m.points[seat];
  s.hits.push({ x, y, score, label, seat, visit: s.visit, before, after, bust });
  s.step++;
  s.count++;
  if (!after) {
    m.finished = true;
    m.winner = seat;
    return;
  }
  if (!bust && s.count < 3) return;
  if (s.visit + 1 === visitCap * 2) {
    m.finished = true;
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
    return;
  }
  s.visit++;
  s.count = 0;
  m.turn = 1 - seat;
  s.start = m.points[m.turn];
}

const standard = Array.from({ length: 20 }, (_, i) => 20 - i);
const targets = [
  ...standard.map((value) => ({ value, ring: 1 })),
  { value: 25, ring: 1 },
  ...standard.map((value) => ({ value, ring: 2 })),
  ...standard.map((value) => ({ value, ring: 3 })),
  { value: 25, ring: 2 },
];
// For every total reachable in this visit, retain the shortest route,
// preferring large singles before doubles and triples where possible.
const routes = new Map<number, DartsAim[]>([[0, []]]);
for (let n = 1; n <= 3; n++) {
  for (const [score, path] of Array.from(routes.entries())) {
    if (path.length !== n - 1) continue;
    for (const a of targets) {
      const total = score + a.value * a.ring;
      if (!routes.has(total)) routes.set(total, [...path, a]);
    }
  }
}
export function checkout(left: number, darts: number) {
  const route = routes.get(left);
  return route && route.length <= darts ? route : [];
}
export function dartsActions(m: Match): DartsMove[] {
  const s = m.darts;
  if (!s || m.finished || m.revealed) return [];
  const left = 301 - m.points[m.turn];
  const aim = checkout(left, 3 - s.count)[0] ?? (left > 60 ? { value: 20, ring: 3 } : { value: 20, ring: 1 });
  return [{ ...aim, type: 'darts', step: s.step, release: 0 }];
}
