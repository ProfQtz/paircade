import { fresh, freshIndices } from './rotation';
import type { Match, Move } from './games';
import { check, shuffled } from './common';
import { truths, dares, notes } from './date-prompts3';
import { rankings, heads, feet } from './ranking3';
import { createSky, spin, type Sky } from './stars';

export const partyGames = [
  {
    id: 'pixel',
    title: 'Pixel Pals',
    category: 'Creative',
    min: 8,
    rounds: 2,
    rules:
      'Each of you draws a secret half of a creature. Use the guides to join your drawings in the middle. Lock in both halves to meet your new pal, then swap roles. Save your favourites as pixel art.',
  },
  {
    id: 'dice',
    title: 'Dice Dash',
    category: 'Classics',
    min: 5,
    rounds: 1,
    rules:
      'Roll to build up points. Bank them to end your turn, or roll again. A one wipes out your unbanked points and passes the die. First to bank 30 wins.',
  },
  {
    id: 'dare',
    title: 'Truth or Dare',
    category: 'Questions',
    min: 8,
    rounds: 6,
    rules:
      'Take turns choosing a question or a playful challenge. Answer out loud, type a reply or perform your dare on the call. You can swap prompts or pass at any time.',
  },
  {
    id: 'stars',
    title: 'Star Connect',
    category: 'Classics',
    min: 5,
    rounds: 3,
    rules:
      'Connect the two stars by tapping tiles to rotate them clockwise. Each of you controls one colour. Follow the light from the first star and work together through three boards. A hint lines up one of your tiles.',
  },
  {
    id: 'rank',
    title: 'Rank My Faves',
    category: 'Questions',
    min: 6,
    rounds: 6,
    rules:
      'Rank four things from favourite to least favourite. Your partner predicts your order. Reveal both lists and earn one point together for each exact position. Swap roles each round.',
  },
  {
    id: 'picnic',
    title: 'Picnic Panic',
    category: 'Classics',
    min: 5,
    rounds: 6,
    rules:
      'Remember the snacks in order, then hide them and repack the basket from memory. Add a snack and pass to your partner. Reach eight in order before you lose all three shared hearts.',
  },
  {
    id: 'bluff',
    title: 'Bluff Box',
    category: 'Classics',
    min: 5,
    rounds: 6,
    rules:
      'You get a peek at the hidden heart. Tell your partner which box to pick. Be honest or bluff! Your partner wins a point if they find the heart. Otherwise you do. Swap roles after each guess.',
  },
  {
    id: 'notes',
    title: 'Love Notes',
    category: 'Creative',
    min: 8,
    rounds: 5,
    rules:
      'Finish the same sentence in secret. When you’ve both written your notes, open them together. Copy all five pairs at the end to keep your collection.',
  },
] as const;
type PartyId = (typeof partyGames)[number]['id'];
export const isParty = (id: string): id is PartyId => partyGames.some((g) => g.id === id);
export const picnicFoods = [
  ['🍓', 'Strawberry'],
  ['🥐', 'Croissant'],
  ['🍕', 'Pizza'],
  ['🍪', 'Cookie'],
  ['🍉', 'Watermelon'],
  ['🥨', 'Pretzel'],
  ['🍒', 'Cherries'],
  ['🧁', 'Cupcake'],
  ['🍣', 'Sushi'],
  ['🍿', 'Popcorn'],
  ['🥑', 'Avocado'],
  ['🧀', 'Cheese'],
];
const indices = picnicFoods.map((_, i) => i);
export type DiceRun = {
  faces: number[];
  gains: number[];
  risked: number[];
};
export type PartyState = {
  diceRun?: DiceRun;
  sky?: Sky;
  dice?: { pot: number; face: number; rolls: number; message: string };
  picnic?: {
    items: number[];
    lives: number;
    phase: 'study' | 'repeat' | 'add' | 'review' | 'over';
    guess: number[];
  };
  dare?: { kind: 'truth' | 'dare' | ''; seen: number[]; reply: string; passed: boolean };
};
export type PartyMove =
  | { type: 'roll' }
  | { type: 'bank' }
  | { type: 'spin'; cell: number; from: number; hint: boolean }
  | { type: 'choose'; kind: 'truth' | 'dare' }
  | { type: 'pass' }
  | { type: 'done'; reply: string }
  | { type: 'hide' }
  | { type: 'pack'; items: number[] }
  | { type: 'add'; item: number };
export function partyOrder(id: PartyId, n: number, prior: number[]) {
  // Keep truths and dares in independent pools so switching type doesn't retire an unseen card.
  if (id === 'dare')
    return [...freshIndices(truths.length, n, prior), ...freshIndices(dares.length, n, prior, 1000)];
  const deck = id === 'pixel' ? heads : id === 'rank' ? rankings : id === 'notes' ? notes : [];
  return freshIndices(deck.length, id === 'pixel' ? n * 2 : n, prior);
}

export function prepareParty(m: Match) {
  const i = m.order[m.round];
  switch (m.id) {
    case 'stars':
      m.sky = createSky(3 + m.round);
      break;
    case 'dice':
      if (m.quick) m.diceRun = { faces: [], gains: [], risked: m.diceRun?.risked ?? [0, 0] };
      else m.dice = { pot: 0, face: 0, rolls: 0, message: '' };
      break;
    case 'picnic':
      m.picnic = { items: shuffled(indices).slice(0, 3), lives: 3, phase: 'study', guess: [] };
      break;
    case 'pixel':
      m.options = [];
      m.options[m.turn] = heads[i];
      m.options[1 - m.turn] = feet[m.order[m.round + 2]];
      break;
    case 'rank':
      m.prompt = rankings[i].topic;
      m.options = shuffled(rankings[i].picks);
      break;
    case 'notes':
      m.prompt = notes[i];
      break;
    case 'dare':
      m.dare = { kind: '', seen: m.dare?.seen ?? [], reply: '', passed: false };
      m.prompt = '';
      break;
    case 'bluff':
      m.clue = '';
      m.prompt = '';
      m.target = String(Math.floor(Math.random() * 2));
      break;
  }
}

export function hideParty(v: Match, seat: number) {
  if (v.sky) v.sky = { ...v.sky, solution: [] };
  if (v.dare) v.dare = { ...v.dare, seen: [] };
  if (v.id === 'pixel') v.options = v.options.map((p, i) => (i === seat ? p : ''));
  if (v.id === 'bluff' && v.turn !== seat) v.target = '';
  if (v.picnic && !v.finished && (v.turn !== seat || v.picnic.phase === 'repeat'))
    v.picnic = { ...v.picnic, items: [], guess: [] };
}

function turn(m: Match, seat: number) {
  check(m.turn === seat, 'Wait for your turn.');
}
// Both players risk the same dice. Banking earlier protects against later ones.
export function bankRun(faces: number[], limit: number) {
  const chosen = faces.slice(0, limit);
  return chosen.includes(1) ? 0 : chosen.reduce((sum, face) => sum + face, 0);
}
function runDice(m: Match, seat: number, a: Move) {
  check(a.type === 'answer' && typeof a.answer === 'string' && /^[1-6]$/.test(a.answer));
  check(m.answers[seat] === null && m.diceRun);
  m.answers[seat] = a.answer;
  if (m.answers.includes(null)) return;
  const limits = m.answers.map(Number);
  for (let i = 0; i < Math.max(...limits); i++) {
    const face = 1 + Math.floor(Math.random() * 6);
    m.diceRun.faces.push(face);
    if (face === 1) break;
  }
  const run = m.diceRun;
  run.risked = run.risked.map((sum, player) => sum + limits[player]);
  run.gains = limits.map((n) => bankRun(run.faces, n));
  m.points = m.points.map((points, player) => points + run.gains[player]);
  m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  m.revealed = true;
}
function dice(m: Match, seat: number, a: Move, person: string, prior: number[] = []) {
  if (m.quick) return runDice(m, seat, a);
  turn(m, seat);
  const d = m.dice!;
  if (a.type === 'roll') {
    d.face = 1 + Math.floor(6 * Math.random());
    d.rolls++;
    if (d.face > 1) {
      d.pot += d.face;
      d.message = '';
      return;
    }
    d.message = person + ' rolled a one' + (d.pot ? ' and lost ' + d.pot + ' unbanked points.' : '.');
  } else {
    check(a.type === 'bank' && d.pot > 0, 'Roll before you bank.');
    m.points[seat] += d.pot;
    d.message = person + ' banked ' + d.pot + ' points.';
    if (m.points[seat] >= 30) {
      m.winner = seat;
      m.finished = true;
      d.pot = 0;
      return;
    }
  }
  d.pot = 0;
  m.turn = 1 - seat;
}
function picnic(m: Match, seat: number, a: Move) {
  turn(m, seat);
  const p = m.picnic!;
  if (a.type === 'hide') {
    check(p.phase === 'study' || p.phase === 'review');
    p.phase = 'repeat';
    p.guess = [];
    return;
  }
  if (a.type === 'pack') {
    check(
      p.phase === 'repeat' &&
        Array.isArray(a.items) &&
        a.items.length === p.items.length &&
        a.items.every((f) => indices.includes(f)),
      'Pick the snacks in order.',
    );
    p.guess = a.items.slice();
    m.correct = p.items.every((f, i) => f === p.guess[i]);
    if (m.correct) m.score = p.items.length;
    else p.lives--;
    if (!p.lives || m.score === 8) {
      p.phase = 'over';
      m.finished = true;
      return;
    }
    p.phase = m.correct ? 'add' : 'review';
    return;
  }
  check(a.type === 'add' && p.phase === 'add' && indices.includes(a.item));
  p.items.push(a.item);
  p.guess = [];
  p.phase = 'study';
  m.round++;
  m.turn = 1 - seat;
  m.correct = false;
}
function truthOrDare(m: Match, seat: number, a: Move, prior: number[]) {
  turn(m, seat);
  const d = m.dare!;
  if (a.type === 'choose') {
    check(a.kind === 'truth' || a.kind === 'dare');
    const deck = a.kind === 'truth' ? truths : dares;
    const base = a.kind === 'dare' ? 1000 : 0;
    // Older rooms have a single six-slot deal shared by both types.
    const split = m.order.length > 6;
    const first = split ? m.order[m.round + (base ? 6 : 0)] : m.order[m.round] + base;
    const pool = deck.map((_, i) => i + base).filter((i) => !m.order.includes(split ? i : i - base));
    const available = pool.filter((i) => !d.seen.includes(i));
    const index = !d.seen.includes(first)
      ? first
      : (fresh(available, 1, prior)[0] ??
        fresh(
          pool.filter((i) => deck[i - base] !== m.prompt),
          1,
          d.seen,
        )[0]);
    if (!d.seen.includes(index)) d.seen.push(index);
    d.kind = a.kind;
    m.prompt = deck[index - base];
    return;
  }
  if (a.type === 'pass') d.passed = true;
  else {
    check(a.type === 'done' && d.kind && typeof a.reply === 'string' && a.reply.length <= 240);
    d.reply = a.reply.trim();
    m.score++;
  }
  m.revealed = true;
}
function bluff(m: Match, seat: number, a: Move) {
  if (a.type === 'clue') {
    turn(m, seat);
    check(
      !m.clue &&
        Array.isArray(a.items) &&
        a.items.length === 2 &&
        ['0', '1'].includes(a.items[0]) &&
        typeof a.items[1] === 'string' &&
        a.items[1].length <= 120,
    );
    m.clue = a.items[0];
    m.prompt = a.items[1].trim();
    return;
  }
  check(seat !== m.turn && m.clue && a.type === 'answer' && ['0', '1'].includes(a.answer));
  m.answers[seat] = a.answer;
  m.answers[m.turn] = m.target;
  m.correct = a.answer === m.target;
  m.points[m.correct ? seat : m.turn]++;
  m.revealed = true;
}
export function partyMove(m: Match, seat: number, a: Move, person: string, prior: number[] = []) {
  if (m.id === 'dice') return dice(m, seat, a, person);
  if (m.id === 'picnic') return picnic(m, seat, a);
  if (m.id === 'dare') return truthOrDare(m, seat, a, prior);
  if (m.id === 'bluff') return bluff(m, seat, a);
  if (m.id === 'stars') {
    check(a.type === 'spin' && typeof a.hint === 'boolean');
    m.revealed = spin(m.sky!, seat, a.cell, a.from, a.hint);
    m.score++;
    if (a.hint) m.points[0]++;
    return;
  }
  check(a.type === 'answer' && typeof a.answer === 'string' && m.answers[seat] === null);
  const value = a.answer;
  if (m.id === 'pixel')
    check(value.length === 96 && /^[0-9AB]+$/.test(value) && /[1-9AB]/.test(value), 'Paint your half first.');
  else if (m.id === 'rank')
    check(value.length === 4 && value.split('').sort().join('') === '0123', 'Rank all four choices.');
  else
    check(m.id === 'notes' && value.trim() && value.length <= 240, 'Write a note of up to 240 characters.');
  m.answers[seat] = value.trim();
  if (m.answers.some((v) => v === null)) return;
  m.revealed = true;
  if (m.id === 'rank') m.score += m.answers[0]!.split('').filter((v, i) => v === m.answers[1]![i]).length;
  if (m.id === 'pixel') m.history.push(m.answers[m.turn]! + m.answers[1 - m.turn]!);
  if (m.id === 'notes') m.history.push(m.prompt, m.answers[0]!, m.answers[1]!);
}
