import type { Match } from './games';
import { check } from './common';
import { between, finishSport, validateTurn } from './sports20';

export const hoopsGame = {
  id: 'hoops',
  title: 'Hoop Rivals',
  category: 'Classics',
  min: 8,
  rounds: 8,
  rules:
    'Tap the court to line up where the ball will land. Time your release to meet the moving hoop. A direct shot earns two points. Choose a bank to bounce off a side wall for three, with a longer flight and tighter target. Both players face the same speed in each of eight rounds.',
} as const;

export type HoopsMove = { type: 'hoops'; step: number; aim: number; phase: number; bank: boolean };
export type Basket = Omit<HoopsMove, 'type'> & { seat: number; value: number };
export type HoopsState = { step: number; last?: Basket; shots: number[][] };

export function prepareHoops(m: Match) {
  m.turn = m.starter;
  m.hoops = { step: 0, shots: [[], []] };
}

// A phase is a fraction of one lap expressed in ten-thousandths. The client
// captures only the release. Scoring uses the hoop position at the ball's arrival.
export const hoopPeriod = (step: number) => 4400 - Math.floor(step / 2) * 290;
export const hoopFlight = (bank: boolean) => (bank ? 905 : 565);
export const hoopPosition = (phase: number, step: number, elapsed: number) =>
  180 + 110 * Math.sin((phase / 10000 + elapsed / hoopPeriod(step)) * Math.PI * 2);

export function moveHoops(m: Match, seat: number, v: HoopsMove, _local = false) {
  const s = m.hoops!;
  validateTurn(m, seat, s, v.step);
  const { phase, bank, aim, step } = v;
  check(between(phase, 0, 9999) && between(aim, 66, 294) && typeof bank === 'boolean');
  const error = Math.abs(aim - hoopPosition(phase, step, hoopFlight(bank)));
  const value = error <= (bank ? 19 : 24) ? (bank ? 3 : 2) : 0;
  s.last = { aim, phase, step, bank, seat, value };
  s.shots[seat].push(value);
  m.points[seat] += value;
  if (++s.step === (m.quick ? 8 : 16)) finishSport(m);
  else {
    m.round = Math.floor(s.step / 2);
    m.turn = 1 - seat;
  }
}

export function hideHoops(_m: Match, _seat: number) {}
