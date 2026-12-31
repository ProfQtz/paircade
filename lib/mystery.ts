import { check, shuffled } from './common';
import type { Match } from './games';
import { nextDeal } from './hidden20';

export const mysteryGame = {
  id: 'mystery',
  title: 'Mystery Match',
  category: 'Classics',
  min: 15,
  rounds: 1,
  rules:
    'Find your partner’s secret cat before they find yours. You may both have the same cat. Each turn, tap a trait to ask a yes or no question. The answer crosses out impossible cats. Instead of asking, you can tap a cat and confirm a guess. A wrong guess gives your partner the case. The loser goes first next time. Win two cases to win the match.',
} as const;

export const catNames = [
  'Miso',
  'Boba',
  'Fig',
  'Tofu',
  'Pea',
  'Bean',
  'Pip',
  'Chai',
  'Mochi',
  'Coco',
  'Roo',
  'Muffin',
  'Sunny',
  'Nori',
  'Dot',
  'Basil',
  'Pebble',
  'Latte',
  'Peach',
  'Poppy',
  'Crumb',
  'Toast',
  'Oreo',
  'Plum',
];
export const traits = ['Ginger', 'Grey', 'Cream', 'Pink', 'Stripes', 'Glasses', 'Top hat', 'Bow tie'];
export const hasTrait = (cat: number, q: number) => (q < 4 ? cat % 4 === q : !!(cat & (1 << (q - 2))));
export const catTraits = (cat: number) => traits.filter((_, q) => hasTrait(cat, q)).join(', ');
export type MysteryState = {
  step: number;
  ready: number;
  cats: number[];
  names: string[];
  log: { by: number; winner: number; guessed: string; answer: string; questions: number }[];
  secrets: number[];
  questions: { by: number; q: number; yes: boolean }[];
  answered: boolean;
  result?: { by: number; guess: number; winner: number };
};
export type MysteryMove = { type: 'mystery'; step: number } & (
  { action: 'ask'; trait: number } | { action: 'guess'; cat: number } | { action: 'pass' | 'next' }
);

function deal(m: Match, starter: number, step: number) {
  m.turn = starter;
  m.mystery = {
    step,
    ready: -1,
    log: m.mystery?.log ?? [],
    cats: shuffled(Array.from({ length: 64 }, (_, i) => i)).slice(0, 16),
    names: shuffled(catNames).slice(0, 16),
    secrets: [Math.floor(Math.random() * 16), Math.floor(Math.random() * 16)],
    questions: [],
    answered: false,
  };
}

export function prepareMystery(m: Match) {
  deal(m, m.starter, 0);
}

export function hideMystery(m: Match, seat: number) {
  const s = m.mystery!;
  if (!s.result) m.mystery = { ...s, secrets: s.secrets.map((id, i) => (i === seat ? id : -1)) };
}

export function suspects(s: MysteryState, seat: number) {
  return s.cats
    .map((_, i) => i)
    .filter((i) => s.questions.every(({ by, q, yes }) => by !== seat || hasTrait(s.cats[i], q) === yes));
}
export function splitCount(s: MysteryState, ids: number[], trait: number) {
  return ids.filter((i) => hasTrait(s.cats[i], trait)).length;
}

export function moveMystery(m: Match, seat: number, v: MysteryMove, local = false) {
  const s = m.mystery;
  check(s && !m.finished && !m.revealed && s.step === v.step);
  if (v.action === 'next') {
    check(s.result);
    if (nextDeal(s, seat, local)) deal(m, 1 - s.result.winner, s.step + 1);
    return;
  }
  check(m.turn === seat && !s.result);
  if (v.action === 'pass') {
    check(s.answered);
    s.answered = false;
    m.turn = 1 - seat;
  } else {
    check(!s.answered);
    const ids = suspects(s, seat);
    if (v.action === 'ask') {
      const q = v.trait;
      check(Number.isInteger(q) && q >= 0 && q < traits.length);
      const yes = splitCount(s, ids, q);
      check(yes > 0 && yes < ids.length, 'Choose a trait that divides the remaining cats.');
      s.questions.push({ by: seat, q, yes: hasTrait(s.cats[s.secrets[1 - seat]], q) });
      s.answered = true;
    } else {
      check(v.action === 'guess' && ids.includes(v.cat), 'Choose one of the remaining cats.');
      const winner = v.cat === s.secrets[1 - seat] ? seat : 1 - seat;
      s.result = { by: seat, guess: v.cat, winner };
      s.log.push({
        by: seat,
        winner,
        guessed: s.names[v.cat],
        answer: s.names[s.secrets[1 - seat]],
        questions: s.questions.length,
      });
      m.points[winner]++;
      if (m.points[winner] >= (m.quick ? 1 : 2)) {
        m.finished = true;
        m.winner = winner;
      }
    }
  }
  s.step++;
}
