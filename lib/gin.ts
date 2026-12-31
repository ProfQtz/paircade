import { check, shuffled } from './common';
import type { Match } from './games';
import { rankOf, suitOf } from './eights';
import { nextDeal } from './hidden20';

export const ginGame = {
  id: 'gin',
  title: 'Gin Rummy',
  category: 'Classics',
  min: 30,
  rounds: 1,
  rules:
    'First to 100 points wins. Make sets of three or four equal ranks or runs of three or more consecutive cards in a suit. Aces are low. Unmatched cards count as deadwood. Faces cost 10 and aces 1. Either player may take the opening discard, starting with the non-dealer. If both pass, the non-dealer draws from stock. Draw one, then discard one, except the discard you just picked up. With 10 or less deadwood you may knock. Your partner can lay off onto your melds. The lower hand scores the difference. Ties favour the defender, with 25 extra points when they tie or beat the knocker. Zero deadwood is gin, worth 25 extra with no layoffs. A hand left with two stock cards after a regular discard is a draw. The deal alternates.',
} as const;

export type GinLayout = { melds: number[][]; loose: number[]; laid: number[]; deadwood: number };
type Summary = {
  layouts: GinLayout[];
  ending: 'Gin' | 'Knock' | 'Undercut' | 'Stock low' | 'Stalemate';
  winner: number;
  gain: number;
};
export type GinState = {
  step: number;
  ready: number;
  number: number;
  turns: number;
  totals: { gins: number; knocks: number; undercuts: number }[];
  stock: number[];
  hands: number[][];
  discard: number[];
  offers: number;
  drawn?: { from: 'stock' | 'pile'; card: number };
  // The other player may not see the draw until the discard is already down.
  // Only a card picked up from the face-up pile is public.
  lastPickup?: number;
  result?: Summary;
};
export type GinMove = { type: 'gin'; step: number } & (
  { action: 'pass' | 'stock' | 'pile' | 'next' } | { action: 'discard' | 'knock'; card: number }
);

const ascending = (a: number, b: number) => a - b;
const value = (card: number) => Math.min(10, rankOf(card) + 1);

// A hand has at most eleven cards. Generate all legal groups, including shorter
// runs and subsets of four of a kind, then choose disjoint groups by bit mask.
export function ginLayout(hand: number[], open: number[][] = []): GinLayout {
  const sorted = hand.slice().sort(ascending);
  const options: { cards: number[]; mask: number; layoff: boolean }[] = [];
  const add = (cards: number[], layoff = false) =>
    options.push({ cards, layoff, mask: cards.reduce((n, c) => n | (1 << sorted.indexOf(c)), 0) });
  for (const c of sorted) {
    const set = sorted.filter((x) => rankOf(x) === rankOf(c));
    if (c === set[0] && set.length >= 3) {
      add(set);
      if (set.length === 4) for (const skip of set) add(set.filter((x) => x !== skip));
    }
    const run: number[] = [];
    for (let x = c; suitOf(x) === suitOf(c) && sorted.includes(x); x++) {
      run.push(x);
      if (run.length >= 3) add(run.slice());
    }
  }
  for (const meld of open) {
    if (rankOf(meld[0]) === rankOf(meld[1])) {
      for (const c of sorted) if (rankOf(c) === rankOf(meld[0])) add([c], true);
    } else {
      // Every prefix is legal. Longer extensions include the card they depend on.
      for (const dir of [-1, 1]) {
        const edge = dir === -1 ? Math.min(...meld) : Math.max(...meld);
        const chain: number[] = [];
        for (let x = edge + dir; suitOf(x) === suitOf(edge) && sorted.includes(x); x += dir) {
          chain.push(x);
          add(chain.slice(), true);
        }
      }
    }
  }
  const memo = new Map<number, GinLayout>();
  memo.set(0, { melds: [], loose: [], laid: [], deadwood: 0 });
  function solve(left: number): GinLayout {
    const known = memo.get(left);
    if (known) return known;
    const bit = left & -left;
    const c = sorted[31 - Math.clz32(bit)];
    const rest = solve(left ^ bit);
    let best: GinLayout = { ...rest, loose: [c, ...rest.loose], deadwood: rest.deadwood + value(c) };
    for (const { mask, cards, layoff } of options) {
      if (!(mask & bit) || (left & mask) !== mask) continue;
      const plan = solve(left ^ mask);
      if (plan.deadwood >= best.deadwood) continue;
      best = layoff
        ? { ...plan, laid: [...cards, ...plan.laid] }
        : { ...plan, melds: [cards, ...plan.melds] };
    }
    memo.set(left, best);
    return best;
  }
  return solve((1 << hand.length) - 1);
}

export const ginTarget = (m: Match) => (m.quick ? 25 : 100);
export function ginSources(s: GinState) {
  const live = !s.result && !s.drawn;
  return {
    pass: live && s.offers > 0,
    pile: live && (s.offers > 0 || s.turns > 0),
    stock: live && !s.offers,
  };
}

function deal(m: Match, step: number, number: number) {
  const stock = shuffled(Array.from({ length: 52 }, (_, i) => i));
  m.turn = (m.starter + number - 1) % 2;
  m.gin = {
    step,
    number,
    ready: -1,
    turns: 0,
    offers: 2,
    totals: m.gin?.totals ?? [0, 1].map(() => ({ gins: 0, knocks: 0, undercuts: 0 })),
    hands: [stock.splice(0, 10), stock.splice(0, 10)],
    discard: [stock.pop()!],
    stock,
  };
}
export function prepareGin(m: Match) {
  deal(m, 0, 1);
}

export function hideGin(m: Match, seat: number) {
  const s = m.gin!;
  m.gin = {
    ...s,
    stock: s.stock.map(() => -1),
    hands: s.hands.map((cards, i) => (i === seat || s.result ? cards.slice() : cards.map(() => -1))),
    drawn: s.drawn && seat !== m.turn && s.drawn.from === 'stock' ? { from: 'stock', card: -1 } : s.drawn,
  };
}

function closeHand(m: Match, s: GinState, seat: number, knock?: GinLayout) {
  const layouts = s.hands.map((cards) => ginLayout(cards));
  if (!knock) {
    s.result = { winner: -1, gain: 0, layouts, ending: s.stock.length <= 2 ? 'Stock low' : 'Stalemate' };
    return;
  }
  const gin = knock.deadwood === 0;
  const other = 1 - seat;
  if (!gin) layouts[other] = ginLayout(s.hands[other], knock.melds);
  const diff = layouts[other].deadwood - knock.deadwood;
  const undercut = !gin && diff <= 0;
  const winner = undercut ? other : seat;
  const gain = Math.abs(diff) + (gin || undercut ? 25 : 0);
  s.result = { winner, gain, layouts, ending: gin ? 'Gin' : undercut ? 'Undercut' : 'Knock' };
  s.totals[winner][gin ? 'gins' : undercut ? 'undercuts' : 'knocks']++;
  m.points[winner] += gain;
  if (m.points[winner] >= ginTarget(m)) {
    m.finished = true;
    m.winner = winner;
  }
}

export function moveGin(m: Match, seat: number, v: GinMove, local = false) {
  const s = m.gin;
  check(s && !m.finished && !m.revealed && s.step === v.step);
  if (v.action === 'next') {
    check(s.result);
    if (nextDeal(s, seat, local)) deal(m, s.step + 1, s.number + 1);
    return;
  }
  check(!s.result && seat === m.turn);
  const hand = s.hands[seat];
  const sources = ginSources(s);
  if (v.action === 'pass') {
    check(sources.pass);
    s.offers--;
    m.turn = 1 - seat;
  } else if (v.action === 'stock' || v.action === 'pile') {
    check(sources[v.action], 'Choose an available pile.');
    const card = (v.action === 'stock' ? s.stock : s.discard).pop()!;
    hand.push(card);
    s.drawn = { from: v.action, card };
    s.offers = 0;
  } else {
    check(s.drawn && (v.action === 'discard' || v.action === 'knock') && hand.includes(v.card));
    check(s.drawn.from !== 'pile' || s.drawn.card !== v.card, 'Keep the discard you just picked up.');
    const keep = hand.filter((c) => c !== v.card);
    const knock = v.action === 'knock' ? ginLayout(keep) : undefined;
    check(!knock || knock.deadwood <= 10, 'Knock with 10 deadwood or less.');
    s.hands[seat] = keep;
    s.discard.push(v.card);
    if (s.drawn.from === 'pile') s.lastPickup = s.drawn.card;
    else delete s.lastPickup;
    delete s.drawn;
    s.turns++;
    if (knock || s.stock.length <= 2 || s.turns >= 180) closeHand(m, s, seat, knock);
    else m.turn = 1 - seat;
  }
  s.step++;
}
