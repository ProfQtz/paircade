import type { Match } from './games';
import { check, shuffled } from './common';

export const turnsPerGlen = 4;
export const glens = [
  [
    'Berry Hollow',
    'Which animal would be our perfect picnic guest?',
    'What would you sneak into my picnic basket?',
  ],
  [
    'Sunflower Vale',
    'What would our team mascot look like?',
    'If we opened a farm together, what would we grow?',
  ],
  [
    'Misty Falls',
    'If we got lost on a walk, which of us would find the way home?',
    'What would be in our dream treehouse?',
  ],
  ['Maple Ridge', 'What’s your cosiest memory of us?', 'Which of us is most likely to befriend a squirrel?'],
  [
    'Snowbell Woods',
    'Snowed in for the weekend, what would we do first?',
    'What snack would you bring on a snowy adventure?',
  ],
  [
    'Firefly Haven',
    'If we were on the same team, what would our victory dance be?',
    'Which critter plays most like your partner?',
  ],
];
export const clashGame = {
  id: 'clash',
  title: 'Critter Clash',
  category: 'Classics',
  min: 25,
  rounds: glens.length * turnsPerGlen,
  rules:
    'Each glen lasts four turns. Each turn, secretly send a different critter to one of three clearings. Its power stays there, even after you play another card. Cards that reward being ahead or behind check the board before either player moves. After four turns, the stronger side in each clearing wins its berries. Split a tied clearing equally. Empty ones score nothing. Get six fresh cards for each of six glens. Most berries wins!',
} as const;

export const critters = [
  {
    name: 'Fox',
    power: 2,
    rule: '+4 if you meet',
    tip: 'Gains 4 extra power if you both pick the same clearing this turn.',
  },
  {
    name: 'Bunny',
    power: 3,
    rule: '+2 if you dodge',
    tip: 'Gains 2 extra power if you pick different clearings this turn.',
  },
  { name: 'Bear', power: 4, rule: 'Always 4', tip: 'Adds 4 power anywhere, whatever your rival plays.' },
  {
    name: 'Owl',
    power: 2,
    rule: '+4 if behind',
    tip: 'Gains 4 extra power if you start behind in this clearing.',
  },
  {
    name: 'Otter',
    power: 3,
    rule: '+2 if ahead',
    tip: 'Gains 2 extra power if you start ahead in this clearing.',
  },
  {
    name: 'Frog',
    power: 2,
    rule: '+2 per other lead',
    tip: 'Gains 2 extra power for each other clearing where you start ahead.',
  },
  {
    name: 'Mouse',
    power: 2,
    rule: '+1 to both others',
    tip: 'Adds 2 power here and 1 to each of the other two clearings.',
  },
  {
    name: 'Cat',
    power: 2,
    rule: '+1 per turn past',
    tip: 'Gains 1 extra power for each completed turn in this glen. Up to 5 power.',
  },
];
export const clearings = ['Pines', 'Lake', 'Peak'];
type Decision = { card: number; spot: number };
type Played = Decision & { gain: number[]; reason: string };
export type ClashState = {
  rewards: number[];
  powers: number[][];
  hands: number[][];
  last: Played[];
  question: string;
  log: { title: string; points: number[] }[];
};
export const glenOf = (m: Match) => Math.floor(m.round / turnsPerGlen);
export const turnInGlen = (m: Match) => m.round % turnsPerGlen;
export function prepareClash(m: Match) {
  if (turnInGlen(m) === 0) {
    const old = m.clash;
    const rest = shuffled([2, 3, 4, 5, 6, 7]);
    // First deal introduces the head-to-head pair. Each new glen
    // changes at least one card compared with the previous deal.
    const cards = old
      ? shuffled(critters.map((_, i) => i)).slice(0, 6)
      : [0, 1, 2, ...rest.filter((i) => i !== 2).slice(0, 3)];
    if (old) {
      // Avoid a repeat if the deal happens to contain the same six cards.
      const previous = m.options.map(Number);
      if (cards.every((i) => previous.includes(i)))
        cards[5] = critters.findIndex((_, i) => !previous.includes(i));
    }
    m.options = cards.map(String);
    const glen = glens[glenOf(m)];
    m.clash = {
      rewards: shuffled([4, 6, 8]),
      powers: [
        [0, 0, 0],
        [0, 0, 0],
      ],
      hands: [cards, cards.slice()],
      last: [],
      question: shuffled(glen.slice(1))[0],
      log: old?.log ?? [],
    };
  } else {
    m.clash!.last = [];
  }
}

export function clashPower(m: Match, seat: number, choice: Decision, opposingSpot: number): Played {
  const { powers } = m.clash!;
  const { card, spot } = choice;
  const lead = powers[seat].map((n, i) => n - powers[1 - seat][i]);
  const otherLeads = lead.filter((n, i) => i !== spot && n > 0).length;
  const meet = spot === opposingSpot;
  const bonus = [
    meet ? 4 : 0,
    meet ? 0 : 2,
    0,
    lead[spot] < 0 ? 4 : 0,
    lead[spot] > 0 ? 2 : 0,
    otherLeads * 2,
    0,
    turnInGlen(m),
  ][card];
  const gain = clearings.map((_, i) => (i === spot ? critters[card].power + bonus : card === 6 ? 1 : 0));
  const reason = [
    meet ? 'Met a rival +4' : 'No rival here',
    meet ? 'Met a rival' : 'Dodged +2',
    'Steady power',
    bonus ? 'Behind +4' : 'Wasn’t behind',
    bonus ? 'Ahead +2' : 'Wasn’t ahead',
    bonus ? 'Other leads +' + bonus : 'No other leads',
    '+1 to both others',
    bonus ? 'Time bonus +' + bonus : 'Opening move',
  ][card];
  return { ...choice, gain, reason };
}
export function clashAward(s: ClashState, seat: number, spot: number) {
  const own = s.powers[seat][spot],
    other = s.powers[1 - seat][spot];
  return own > other ? s.rewards[spot] : own === other && own > 0 ? s.rewards[spot] / 2 : 0;
}

function decision(answer: string): Decision {
  return { card: Number(answer[0]), spot: Number(answer[1]) };
}

export function answerClash(m: Match, seat: number, value: string) {
  const s = m.clash;
  check(s && !m.finished && !m.revealed && m.answers[seat] === null, 'You already picked this turn.');
  check(
    typeof value === 'string' && /^[0-7][0-2]$/.test(value) && s.hands[seat].includes(decision(value).card),
    'Choose an available critter and a clearing.',
  );
  m.answers[seat] = value;
  if (m.answers.includes(null)) return;
  // Resolve both effects from the same pre-turn positions before making
  // any changes to the shared board, even when submissions arrive together.
  const choices = m.answers.map((a) => decision(a!));
  s.last = choices.map((c, i) => clashPower(m, i, c, choices[1 - i].spot));
  s.last.forEach(({ card, gain }, i) => {
    s.hands[i] = s.hands[i].filter((c) => c !== card);
    s.powers[i] = s.powers[i].map((v, j) => v + gain[j]);
  });
  m.revealed = true;
  if (turnInGlen(m) === turnsPerGlen - 1) {
    const points = [0, 1].map((i) => clearings.reduce((sum, _, j) => sum + clashAward(s, i, j), 0));
    s.log.push({ title: glens[glenOf(m)][0], points });
    points.forEach((p, i) => (m.points[i] += p));
    if (m.round === clashGame.rounds - 1)
      m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  }
}
export function hideClash(_m: Match, _seat: number) {
  // Both starting hands and the remaining cards are public. Only m.answers
  // contains a pending choice and view() masks it until both players commit.
}
