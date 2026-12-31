import { check, shuffled } from './common';
import type { Match } from './games';

export const eightsGame = {
  id: 'eights',
  title: 'Crazy Eights',
  category: 'Classics',
  min: 12,
  rounds: 3,
  rules:
    'Play a card matching the suit or rank. An eight is wild and lets you choose the next suit. If stuck, draw one card and play it if you can. Empty your hand to score the cards your partner has left. Eights are worth 50, faces 10, aces 1 and others their number. If both players are blocked or the hand reaches 150 moves, the lower hand scores the difference. Most points after three hands wins.',
} as const;

export const suits = ['Hearts', 'Clubs', 'Diamonds', 'Spades'];
export const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const suitOf = (card: number) => Math.floor(card / 13);
export const rankOf = (card: number) => card % 13;
export const wild = (card: number) => rankOf(card) === 7;
export const handValue = (cards: number[]) =>
  cards.reduce((points, card) => points + (wild(card) ? 50 : Math.min(10, rankOf(card) + 1)), 0);

type Result = { winner: number; gain: number; totals: number[]; reason: 'out' | 'blocked' | 'limit' };
export type EightsState = {
  step: number;
  hands: number[][];
  stock: number[];
  discard: number[];
  suit: number;
  last?: { seat: number; action: 'play' | 'draw' | 'pass' };
  log: Result[];
};
export type EightsMove = { type: 'eights'; round: number; step: number } & (
  { action: 'play'; card: number; suit?: number } | { action: 'draw' | 'pass' }
);

export function prepareEights(m: Match) {
  const deck = shuffled(Array.from({ length: 52 }, (_, i) => i));
  const hands = [deck.splice(0, 7), deck.splice(0, 7)];
  const discard = deck.splice(
    deck.findIndex((card) => !wild(card)),
    1,
  );
  m.turn = (m.starter + m.round) % 2;
  m.eights = { step: 0, hands, stock: deck, discard, suit: suitOf(discard[0]), log: m.eights?.log ?? [] };
}

export function hideEights(v: Match, seat: number) {
  const s = v.eights!;
  // Card counts are public. Never mutate the authoritative deck or disclose the next draw.
  v.eights = {
    ...s,
    stock: s.stock.map(() => -1),
    hands: s.hands.map((hand, i) => (v.revealed || i === seat ? hand.slice() : hand.map(() => -1))),
  };
}

export const topCard = (s: EightsState) => s.discard[s.discard.length - 1];
export const playable = (s: EightsState, card: number) =>
  wild(card) || suitOf(card) === s.suit || rankOf(card) === rankOf(topCard(s));
export const canDraw = (s: EightsState) => s.stock.length > 0 || s.discard.length > 1;

export function eightsActions(m: Match): EightsMove[] {
  const s = m.eights!;
  if (m.finished || m.revealed) return [];
  const hand = s.hands[m.turn];
  if (hand.includes(-1)) return [];
  const base = { type: 'eights' as const, round: m.round, step: s.step };
  const legal = hand.filter((card) => playable(s, card));
  if (!legal.length) return [{ ...base, action: canDraw(s) ? 'draw' : 'pass' }];
  // List ordinary cards ahead of wilds, then the most useful suit for each wild.
  const counts = suits.map((_, i) => hand.filter((card) => suitOf(card) === i && !wild(card)).length);
  const choices = [0, 1, 2, 3].sort((a, b) => counts[b] - counts[a]);
  return legal
    .sort((a, b) => Number(wild(a)) - Number(wild(b)))
    .flatMap<EightsMove>((card) =>
      wild(card)
        ? choices.map((suit) => ({ ...base, action: 'play' as const, card, suit }))
        : [{ ...base, action: 'play', card }],
    );
}

function closeHand(m: Match, reason: Result['reason']) {
  const s = m.eights!;
  const totals = s.hands.map(handValue);
  const winner = totals[0] === totals[1] ? -1 : Number(totals[1] < totals[0]);
  const gain = Math.abs(totals[0] - totals[1]);
  if (winner !== -1) m.points[winner] += gain;
  s.log.push({ winner, gain, totals, reason });
  m.revealed = true;
  if (m.round === eightsGame.rounds - 1) {
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  }
}

export function moveEights(m: Match, seat: number, move: EightsMove) {
  const s = m.eights;
  check(s && !m.finished && !m.revealed && seat === m.turn && move.round === m.round && move.step === s.step);
  const hand = s.hands[seat];
  let keepTurn = false;
  if (move.action === 'play') {
    const i = hand.indexOf(move.card);
    check(i >= 0 && playable(s, move.card), 'Choose a highlighted card.');
    if (wild(move.card)) {
      const next = move.suit;
      check(typeof next === 'number' && Number.isInteger(next) && next >= 0 && next < 4, 'Choose a suit.');
      s.suit = next;
    } else {
      check(move.suit === undefined);
      s.suit = suitOf(move.card);
    }
    s.discard.push(hand.splice(i, 1)[0]);
  } else {
    check(!hand.some((card) => playable(s, card)), 'Play a highlighted card first.');
    if (move.action === 'draw') {
      check(canDraw(s));
      if (!s.stock.length) s.stock = shuffled(s.discard.splice(0, s.discard.length - 1));
      const card = s.stock.pop()!;
      hand.push(card);
      keepTurn = playable(s, card);
    } else check(move.action === 'pass' && !canDraw(s));
  }
  s.last = { seat, action: move.action };
  s.step++;
  if (!hand.length) return closeHand(m, 'out');
  if (!canDraw(s) && !s.hands.some((cards) => cards.some((card) => playable(s, card))))
    return closeHand(m, 'blocked');
  if (s.step >= 150) return closeHand(m, 'limit');
  if (!keepTurn) m.turn = 1 - seat;
}
