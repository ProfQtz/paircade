import type { Match } from './games';
import { check } from './common';

export type Point = { x: number; y: number };

export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max));
export const between = (x: number, min: number, max: number) => Number.isInteger(x) && x >= min && x <= max;

export function validateTurn(m: Match, seat: number, state: { step: number }, step: number) {
  check(!m.finished && !m.revealed && m.turn === seat && state && state.step === step);
}

export function finishSport(m: Match) {
  m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  m.finished = true;
}

// The two players experience identical conditions in each pair of turns.
export function breeze(max: number) {
  const strength = 0.18 + Math.random() * 0.82;
  return Math.round((Math.random() > 0.5 ? 1 : -1) * max * strength);
}

export function frameMarks(f: number[]) {
  return f
    .map((pins, i) => {
      const fresh = i === 0 || (i === 1 && f[0] === 10) || (i === 2 && (f[0] < 10 || f[1] === 10));
      return fresh && pins === 10 ? 'X' : !fresh && pins + f[i - 1] === 10 ? '/' : pins || '–';
    })
    .join('');
}

export function sports20Keepsakes(m: Match, names: string[]): { label: string; text: string }[] {
  const count = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's');
  const attempts = (step: number, i: number) => Math.floor((step + Number(i === m.starter)) / 2);
  if (!m.finished || !(m.pong || m.hoops || m.bowling || m.cannon)) return [];
  return names.map((label, i) => {
    const total = m.points[i];
    if (m.pong) {
      const n = attempts(m.pong.step, i);
      return {
        label,
        text:
          count(total, 'cup') +
          ' in ' +
          count(n, 'throw') +
          ' · ' +
          Math.round((total * 100) / Math.max(1, n)) +
          '% accuracy',
      };
    }
    if (m.hoops) {
      const shots = m.hoops.shots[i],
        banks = shots.filter((x) => x === 3).length;
      return {
        label,
        text:
          count(total, 'point') +
          ' · ' +
          shots.filter(Boolean).length +
          '/' +
          shots.length +
          ' baskets · ' +
          count(banks, 'bank shot'),
      };
    }
    if (m.bowling) {
      const frames = m.bowling.frames[i].map(frameMarks);
      const marks = frames.join('');
      const strikes = marks.split('X').length - 1,
        spares = marks.split('/').length - 1;
      return {
        label,
        text:
          count(total, 'point') +
          ' · ' +
          count(strikes, 'strike') +
          ' · ' +
          count(spares, 'spare') +
          '\n' +
          frames.join(' · '),
      };
    }
    const s = m.cannon!;
    return {
      label,
      text:
        total +
        ' damage · ' +
        count(attempts(s.step, i), 'shot') +
        (s.used[i] ? ' · Super blast fired' : ' · Super blast saved'),
    };
  });
}
