import { check, shuffled } from './common';
import type { Match } from './games';

export const dominoGame = {
  id: 'domino',
  title: 'Dominoes',
  category: 'Classics',
  min: 20,
  rounds: 3,
  rules:
    'Take turns starting each hand with any tile. Match the dots on one end of the chain. Blank matches blank. A double sits sideways and counts as one end. If a tile fits two different ends, choose where it goes. No match? Draw until you can play, or pass if the pile is empty. Empty your hand to score your partner’s remaining dots. If neither can play, the lower hand scores the difference. Most points after three hands wins.',
} as const;

type Result = { winner: number; gain: number; totals: number[]; reason: 'out' | 'blocked' };
type Side = 'A' | 'B';
export type DominoState = {
  step: number;
  hands: number[][];
  stock: number[];
  chain: [number, number][];
  last?:
    { seat: number; action: 'play'; tile: number; side: Side } | { seat: number; action: 'draw' | 'pass' };
  log: Result[];
};
export type DominoMove = { type: 'domino'; round: number; step: number } & (
  { action: 'play'; tile: number; side: Side } | { action: 'draw' | 'pass' }
);

// In a hand the tile 2|5 is stored as 25. On the table its orientation matters.
export const dominoPair = (tile: number): [number, number] => [Math.floor(tile / 10), tile % 10];
export const dominoDots = (hand: number[]) =>
  hand.reduce((total, tile) => total + Math.floor(tile / 10) + (tile % 10), 0);
export const dominoEnds = (s: DominoState) => [s.chain[0][0], s.chain[s.chain.length - 1][1]];

export function prepareDomino(m: Match) {
  const pack: number[] = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) pack.push(a * 10 + b);
  const stock = shuffled(pack);
  m.turn = (m.starter + m.round) % 2;
  m.domino = {
    step: 0,
    hands: [stock.splice(0, 7), stock.splice(0, 7)],
    stock,
    chain: [],
    log: m.domino?.log ?? [],
  };
}

export function hideDomino(m: Match, seat: number) {
  const s = m.domino!;
  m.domino = {
    ...s,
    stock: s.stock.map(() => -1),
    hands: s.hands.map((hand, i) => (m.revealed || seat === i ? hand.slice() : hand.map(() => -1))),
  };
}

function legalSides(s: DominoState, tile: number) {
  const choices: Side[] = [];
  if (!s.chain.length) choices.push('A');
  else {
    const [a, b] = dominoEnds(s);
    const pair = dominoPair(tile);
    if (pair.includes(a)) choices.push('A');
    // Matching ends have identical outcomes, so there is no need for a second tap.
    if (a !== b && pair.includes(b)) choices.push('B');
  }
  return choices;
}

export function dominoActions(m: Match): DominoMove[] {
  const s = m.domino!;
  if (m.revealed || m.finished || s.hands[m.turn].includes(-1)) return [];
  const base = { type: 'domino' as const, round: m.round, step: s.step };
  const moves = s.hands[m.turn].flatMap((tile) =>
    legalSides(s, tile).map<DominoMove>((side) => ({ ...base, action: 'play', tile, side })),
  );
  return moves.length ? moves : [{ ...base, action: s.stock.length ? 'draw' : 'pass' }];
}

function closeHand(m: Match, reason: Result['reason']) {
  const s = m.domino!;
  const totals = s.hands.map(dominoDots);
  const winner = reason === 'out' ? m.turn : totals[0] === totals[1] ? -1 : Number(totals[1] < totals[0]);
  const gain = Math.abs(totals[0] - totals[1]);
  if (winner !== -1) m.points[winner] += gain;
  s.log.push({ winner, gain, totals, reason });
  m.revealed = true;
  if (m.round === dominoGame.rounds - 1)
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}

export function moveDomino(m: Match, seat: number, v: DominoMove) {
  const s = m.domino;
  check(s && !m.finished && !m.revealed && seat === m.turn && v.round === m.round && v.step === s.step);
  const valid = dominoActions(m).some((a) =>
    a.action === 'play'
      ? v.action === 'play' && a.tile === v.tile && a.side === v.side
      : a.action === v.action,
  );
  check(valid, 'Choose a highlighted tile or draw if you have no match.');
  const hand = s.hands[seat];
  if (v.action === 'play') {
    const [a, b] = dominoPair(v.tile);
    if (!s.chain.length) s.chain.push([a, b]);
    else if (v.side === 'A') s.chain.unshift(s.chain[0][0] === b ? [a, b] : [b, a]);
    else s.chain.push(s.chain[s.chain.length - 1][1] === a ? [a, b] : [b, a]);
    hand.splice(hand.indexOf(v.tile), 1);
    s.last = { seat, action: 'play', tile: v.tile, side: v.side };
  } else {
    if (v.action === 'draw') hand.push(s.stock.pop()!);
    s.last = { seat, action: v.action };
  }
  s.step++;
  if (!hand.length) return closeHand(m, 'out');
  if (!s.stock.length && !s.hands.some((h) => h.some((tile) => legalSides(s, tile).length)))
    return closeHand(m, 'blocked');
  if (v.action !== 'draw') m.turn = 1 - seat;
}
