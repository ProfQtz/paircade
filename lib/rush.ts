import { freshIndices } from './rotation';
import { check } from './common';
import type { Match } from './games';

export const rushGame = {
  id: 'rush',
  title: 'Category Rush',
  category: 'Classics',
  min: 8,
  rounds: 5,
  rules:
    'Race to fill five categories with words starting with the same letter. You have 60 seconds. Star one answer to double it. A unique answer earns one point. Matching answers in the same row cancel out. Use each word only once. Check each other’s answers aloud or in chat and cross out any of your own that don’t fit. Highest score after five rounds wins.',
} as const;
export const rushSeconds = 60;
const alphabet = 'ABCDFGHLMNPRSTWE';
export const prompts = [
  [
    'An animal',
    'A person’s first name',
    'A place on a map',
    'A job',
    'A famous person',
    'A fictional character',
    'A pet name',
    'A city or town',
    'Something that grows',
    'A character in a film',
    'A shop or brand',
    'Something with legs',
    'A creature in a zoo',
    'Someone you might call',
    'A band or singer',
    'A place you could get lost',
    'A reason to wear a uniform',
    'Something in the sea',
    'Someone at a wedding',
    'A type of business',
    'Something in a garden',
    'A noisy neighbour',
    'A team name',
    'Something in a storybook',
    'A travel destination',
    'A name for a boat',
    'A place with a queue',
    'A person you admire',
    'A name for a new café',
    'A wild animal or plant',
  ],
  [
    'A food or drink',
    'Something in the fridge',
    'Something to order on a date',
    'A snack',
    'A flavour',
    'Something at a supermarket',
    'A pizza topping',
    'Something you could bake',
    'An ice cream flavour',
    'A breakfast food',
    'Something in a kitchen',
    'Something on a menu',
    'Something in a lunchbox',
    'A sweet treat',
    'Something you can chop',
    'A picnic essential',
    'A restaurant name',
    'A sandwich filling',
    'Something in a mug',
    'A food you can share',
    'Something for a barbecue',
    'A topping for toast',
    'Something served cold',
    'A food with a crunch',
    'Something to eat with a spoon',
    'Something at a buffet',
    'A secret ingredient',
    'Something to dip',
    'A midnight craving',
    'Something you can pour',
  ],
  [
    'Something at home',
    'Something in a suitcase',
    'Something in a park',
    'Something you can wear',
    'Something in a car',
    'Something in a bedroom',
    'Something on a desk',
    'Something you can buy',
    'Something at the beach',
    'Something in a hotel',
    'Something at a party',
    'Something in a bag',
    'Something under a bed',
    'Something at an airport',
    'Something in a museum',
    'Something you can rent',
    'Something in a bathroom',
    'Something in a toolbox',
    'Something at a concert',
    'A camping essential',
    'Something by a swimming pool',
    'Something in a classroom',
    'Something that needs charging',
    'Something at a funfair',
    'Something you can wrap',
    'Something in a gym',
    'Something in a junk drawer',
    'Something on a wall',
    'Something in a station',
    'Something in a photo booth',
  ],
  [
    'Something that moves',
    'Something with a smell',
    'Something expensive',
    'Something smaller than a phone',
    'Something that makes noise',
    'Something soft',
    'Something you can hold',
    'Something round',
    'Something colourful',
    'Something that gets wet',
    'Something you can break',
    'Something you can lose',
    'Something that lights up',
    'Something sticky',
    'Something you can fold',
    'Something you can ride',
    'Something that floats',
    'Something that makes a mess',
    'Something that spins',
    'Something you can paint',
    'Something heavy',
    'Something you can climb',
    'Something with a button',
    'Something you can fix',
    'Something you can throw',
    'Something that melts',
    'Something that scares people',
    'Something with a handle',
    'Something you can collect',
    'Something that comes in pairs',
  ],
  [
    'A terrible anniversary gift',
    'A date idea',
    'A compliment',
    'A reason to be late',
    'Something we could share',
    'A silly nickname',
    'An excuse to leave a party',
    'A bad first date topic',
    'Something worth a road trip',
    'A gift for your partner',
    'Something that makes you smile',
    'A way to spend a Sunday',
    'A reason to dress up',
    'A pet we could adopt',
    'A terrible place to propose',
    'A word for our relationship',
    'A song for a road trip',
    'A couples costume',
    'A reason to stay in bed',
    'A surprise for a rainy day',
    'Something to put in a love note',
    'An activity to try together',
    'A film for a cosy night',
    'A reason to call me',
    'A wedding disaster',
    'A bad place to fall asleep',
    'A way to make me laugh',
    'Something worth saving for',
    'A title for our sitcom',
    'A reason to dance',
  ],
];

// One prompt per group each round. A rematch changes both the letters and the whole deck.
export function rushOrder(prior: number[]) {
  const draw = (n: number, base: number) => freshIndices(n, rushGame.rounds, prior, base);
  const sets = [draw(alphabet.length, 0), ...prompts.map((group, i) => draw(group.length, 100 * (i + 1)))];
  return Array.from({ length: rushGame.rounds }, (_, i) => sets.map((group) => group[i])).flat();
}
export type Sheet = { words: string[]; star: number; seq: number };
type Round = { letter: string; rows: string[]; sheets: Sheet[]; removed: boolean[][]; points: number[] };
export type RushState = Round & {
  ready: boolean[];
  locked: boolean[];
  end: number;
  server: number;
  log: Round[];
};
export type RushMove = { type: 'rush'; round: number } & (
  | { action: 'ready' | 'timeout' }
  | { action: 'draft' | 'lock'; sheet: Sheet }
  | { action: 'correct'; player: number; row: number; remove: boolean }
);
export const emptySheet = (): Sheet => ({ words: Array(5).fill(''), star: -1, seq: 0 });
export function prepareRush(m: Match) {
  const [letter, ...ids] = m.order.slice(m.round * 6, m.round * 6 + 6);
  m.turn = (m.starter + m.round) % 2;
  m.rush = {
    letter: alphabet[letter],
    rows: ids.map((id, i) => prompts[i][id % 100]),
    sheets: [emptySheet(), emptySheet()],
    ready: [false, false],
    locked: [false, false],
    end: 0,
    server: 0,
    removed: [Array(5).fill(false), Array(5).fill(false)],
    points: [0, 0],
    log: m.rush?.log ?? [],
  };
}
export function hideRush(m: Match, seat: number, now: number) {
  const s = m.rush!;
  if (m.revealed) return;
  const playing = s.end > 0 && s.ready[seat];
  m.rush = {
    ...s,
    letter: playing ? s.letter : '',
    rows: playing ? s.rows : [],
    server: playing ? now : 0,
    sheets: s.sheets.map((sheet, i) => (seat === i ? sheet : emptySheet())),
  };
}
const key = (value: string) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]/g, '');
export function wordStatus(sheet: Sheet, i: number, letter: string) {
  const word = key(sheet.words[i]);
  if (!sheet.words[i].trim()) return 'Blank';
  if (!word.startsWith(letter.toLowerCase())) return 'Start with ' + letter;
  if (word.length < 2) return 'Too short';
  if (sheet.words.slice(0, i).some((w) => key(w) === word)) return 'Already used';
  return '';
}
export function rushResult(s: Round, seat: number, row: number) {
  const own = s.sheets[seat],
    other = s.sheets[1 - seat];
  if (s.removed[seat][row]) return { value: 0, label: 'Crossed out' };
  const invalid = wordStatus(own, row, s.letter);
  if (invalid) return { value: 0, label: invalid };
  if (
    !s.removed[1 - seat][row] &&
    !wordStatus(other, row, s.letter) &&
    key(own.words[row]) === key(other.words[row])
  )
    return { value: 0, label: 'Match' };
  const value = own.star === row ? 2 : 1;
  return { value, label: '+' + value };
}
function tally(m: Match) {
  const s = m.rush!;
  m.revealed = true;
  for (const player of [0, 1]) {
    const value = s.rows.reduce((n, _, i) => n + rushResult(s, player, i).value, 0);
    m.points[player] += value - s.points[player];
    s.points[player] = value;
  }
  s.log[m.round] = { letter: s.letter, rows: s.rows, sheets: s.sheets, removed: s.removed, points: s.points };
  if (m.round === rushGame.rounds - 1)
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}
function checked(sheet: Sheet, previous: Sheet) {
  check(
    sheet &&
      Array.isArray(sheet.words) &&
      sheet.words.length === 5 &&
      sheet.words.every((w) => typeof w === 'string' && w.length <= 36),
  );
  check(Number.isInteger(sheet.star) && sheet.star >= -1 && sheet.star <= 4);
  check(Number.isSafeInteger(sheet.seq) && sheet.seq > previous.seq);
  return { words: sheet.words.slice(), star: sheet.star, seq: sheet.seq };
}

export function moveRush(m: Match, seat: number, v: RushMove, now: number, local: boolean) {
  const s = m.rush!;
  check(s && !m.finished && v.round === m.round);
  if (v.action === 'correct') {
    check(m.revealed && (v.player === 0 || v.player === 1) && (local || seat === v.player));
    check(Number.isInteger(v.row) && v.row >= 0 && v.row < 5 && typeof v.remove === 'boolean');
    check(s.removed[v.player][v.row] !== v.remove && !wordStatus(s.sheets[v.player], v.row, s.letter));
    s.removed[v.player][v.row] = v.remove;
    m.ready = -1;
    tally(m);
    return;
  }
  check(!m.revealed && (!local || seat === m.turn));
  if (v.action === 'ready') {
    check(!s.ready[seat] && !s.end && !s.locked[seat]);
    s.ready[seat] = true;
    if (local || s.ready.every(Boolean)) s.end = now + 1000 * rushSeconds;
    return;
  }
  check(s.end > 0 && s.ready[seat]);
  if (now < s.end) {
    check((v.action === 'draft' || v.action === 'lock') && !s.locked[seat]);
    s.sheets[seat] = checked(v.sheet, s.sheets[seat]);
    if (v.action === 'draft') return;
    s.locked[seat] = true;
  } else if (local) s.locked[seat] = true;
  else s.locked = [true, true];
  if (s.locked.every(Boolean)) tally(m);
  else if (local) {
    s.end = 0;
    m.turn = 1 - seat;
  }
}
