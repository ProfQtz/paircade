import { freshIndices } from './rotation';
import type { Match, Move } from './games';
import { check, shuffled, normalise } from './common';
import { flags, showTell, showTellFollowUps, forbidden } from './social';
import { trailers } from './trailers';
import { newRink, shoot, type Rink, type Shot } from './rink';
import { similarity, colourCode } from './colour';

export const arcadeGames = [
  {
    id: 'curl',
    title: 'Pocket Curling',
    category: 'Classics',
    min: 6,
    rounds: 3,
    rules:
      'Drag or tap the ice to aim, then launch. Slide two stones each, taking turns. Knock the other stones aside. Score 3, 2 or 1 for each stone’s centre in the rings after all four shots. Highest score after three rounds wins.',
  },
  {
    id: 'flags',
    title: 'Red or Green?',
    category: 'Questions',
    min: 5,
    rounds: 8,
    rules:
      'Read a dating habit. Secretly vote red for a deal-breaker, beige for a harmless quirk or green for a keeper. Add a reason if you like. Compare your takes and score one point together for each match.',
  },
  {
    id: 'scoop',
    title: 'Sundae Stack',
    category: 'Classics',
    min: 3,
    rounds: 1,
    rules:
      'Take turns dropping scoops onto the cone. Tap when the moving scoop is above the top of your stack. Build eight layers together before you miss three times. Try slower mode if you like.',
  },
  {
    id: 'forbidden',
    title: 'Forbidden Words',
    category: 'Creative',
    min: 8,
    rounds: 6,
    rules:
      'Describe a secret word without using it, another name for it or the three forbidden words. Your partner gets three guesses, with a hint after each miss. Score 3, 2 or 1 together for a correct guess. Swap roles each round.',
  },
  {
    id: 'tides',
    title: 'Treasure Tides',
    category: 'Classics',
    min: 5,
    rounds: 7,
    rules:
      'Each of you has seven crew cards numbered 1 to 7. Secretly play one per island. The higher card takes the treasure. Both cards are used up. Tied treasure carries over, and a final tie splits the pot evenly. Most coins wins.',
  },
  {
    id: 'colour',
    title: 'Colour Crush',
    category: 'Creative',
    min: 6,
    rounds: 6,
    rules:
      'Give a hidden colour a creative name. Your partner uses your clue to mix a matching colour. Compare your swatches, then swap roles. Aim for the highest average match over six rounds.',
  },
  {
    id: 'show',
    title: 'Show & Tell',
    category: 'Questions',
    min: 8,
    rounds: 5,
    rules:
      'Each find something nearby that fits the prompt, or think of an object you remember. Describe it in secret. Reveal both picks, show them on your call if you like and swap stories. No camera required.',
  },
  {
    id: 'movie',
    title: 'Movie Mashup',
    category: 'Creative',
    min: 6,
    rounds: 3,
    rules:
      'You’re the two writers of a wildly unpredictable film. Each fill in two secret details. Your answers come together in a surprise trailer. Make three films and copy your trilogy to keep.',
  },
] as const;
type ArcadeId = (typeof arcadeGames)[number]['id'];
export const isArcade = (id: string): id is ArcadeId => arcadeGames.some((g) => g.id === id);
export const scoopShapes = {
  wide: { label: 'Wide', lean: 0, scale: 1.23, offset: 0, extra: 3 },
  slim: { label: 'Mini', lean: 0, scale: 0.79, offset: 0, extra: -2 },
  left: { label: 'Leans left', lean: 28, scale: 1, offset: -5, extra: 0 },
  right: { label: 'Leans right', lean: -28, scale: 1, offset: 5, extra: 0 },
};
type ScoopShape = keyof typeof scoopShapes;
export type ArcadeState = {
  rink?: Rink;
  tower?: {
    centres: number[];
    lives: number;
    last: number;
    perfect: number;
    shapes?: ScoopShape[];
    helping?: boolean;
  };
  bids?: { cards: number[][]; carry: number; pot: number };
  tries?: string[];
  // Only revealed rounds have captions. Older rooms can lack earlier entries.
  captions?: [string, string][];
};
export type ArcadeMove =
  Shot | { type: 'drop'; x: number } | { type: 'guess'; word: string } | { type: 'giveUp' };
export const flagNames = ['Red flag', 'Beige flag', 'Green flag'];
export const bidCards = [1, 2, 3, 4, 5, 6, 7];
export const islands = [
  'Pearl Cove',
  'Turtle Bay',
  'Sunset Cay',
  'Coral Reef',
  'Dolphin Sound',
  'Palm Point',
  'Moonlit Lagoon',
];
const treasures = [2, 4, 6, 8, 10, 12, 14];
export function arcadeOrder(id: ArcadeId, n: number, prior: number[]) {
  if (id === 'tides') return shuffled(treasures);
  const length = {
    flags: flags.length,
    show: showTell.length,
    movie: trailers.length,
    forbidden: forbidden.length,
    colour: 36,
    curl: 0,
    scoop: 0,
  }[id];
  return freshIndices(length,n,prior);
}
export function prepareArcade(m: Match) {
  const i = m.order[m.round];
  m.clue = '';
  m.target = '';
  m.options = [];
  m.prompt = '';
  switch (m.id) {
    case 'curl':
      m.rink = newRink();
      break;
    case 'flags':
      m.prompt = flags[i];
      break;
    case 'scoop':
      m.tower = { centres: [], lives: 3, last: -1, perfect: 0 };
      if (m.quick) {
        const shapes = Object.keys(scoopShapes) as ScoopShape[];
        m.tower.shapes = [...shuffled(shapes), ...shuffled(shapes)];
      }
      break;
    case 'show':
      m.prompt = showTell[i];
      break;
    case 'movie': {
      const script = trailers[i];
      m.prompt = script.genre;
      m.options = script.cues.slice();
      break;
    }
    case 'colour':
      m.target = [
        i * 10 + Math.floor(Math.random() * 10),
        40 + Math.floor(Math.random() * 56),
        32 + Math.floor(Math.random() * 47),
      ].join(',');
      break;
    case 'forbidden':
      m.target = forbidden[i].word;
      m.options = forbidden[i].banned.slice();
      m.tries = [];
      break;
    case 'tides': {
      m.bids ??= { cards: [[], []], carry: 0, pot: 0 };
      m.bids.pot = m.bids.carry + i;
      m.prompt = islands[m.round];
      break;
    }
  }
}
export function hideArcade(v: Match, seat: number) {
  if ((v.id === 'colour' || v.id === 'forbidden') && v.turn !== seat) {
    v.options = [];
    v.target = '';
  }
  if (v.id === 'movie') v.options = v.options.map((value, j) => (j < 2 === (seat === v.turn) ? value : ''));
}
export function landingZone(m: Match) {
  const { centres: c, shapes, helping } = m.tower!;
  const base = c.at(-1) ?? 50;
  if (!shapes || !c.length) return { centre: base, margin: 15 - c.length };
  const top = scoopShapes[shapes[c.length - 1]];
  const centre = base + top.offset;
  const margin = 15 - c.length + top.extra + (helping ? 4 : 0);
  return { centre, margin };
}
function drop(m: Match, seat: number, x: number) {
  const t = m.tower!;
  check(seat === m.turn && Number.isInteger(x) && x >= 0 && x <= 100, 'Wait for your turn.');
  const { centre, margin } = landingZone(m);
  const distance = Math.abs(x - centre);
  t.last = x;
  m.correct = distance <= margin;
  if (m.correct) {
    // The new scoop settles slightly towards the centre of the previous one.
    const settled = Math.round(centre + (x - centre) * 0.55);
    // Keep the full landing strip on screen even if both partners aim near the edge.
    t.centres.push(t.shapes ? Math.min(79, Math.max(21, settled)) : settled);
    if (distance <= 3) t.perfect++;
    m.score++;
  } else t.lives--;
  if (t.shapes) t.helping = distance <= 3;
  m.turn = 1 - seat;
  if (!t.lives || m.score === 8) m.finished = true;
}
export function readPair(raw: string): [string, string] {
  let pair;
  try {
    pair = JSON.parse(raw);
  } catch {
    check(false, 'Enter both parts first.');
  }
  check(
    Array.isArray(pair) && pair.length === 2 && pair.every((x) => typeof x === 'string'),
    'Check your answers.',
  );
  return [pair[0].trim(), pair[1].trim()];
}
function finishMovie(m: Match) {
  const script = trailers[m.order[m.round]];
  const values = [...readPair(m.answers[m.turn]!), ...readPair(m.answers[1 - m.turn]!)];
  const story = script.story.replace(/\{([0-3])\}/g, (_, n) => values[Number(n)]);
  m.history.push(script.title, script.genre, story);
}
function bid(m: Match) {
  const b = m.bids!;
  const [a, c] = m.answers.map(Number);
  b.cards[0].push(a);
  b.cards[1].push(c);
  b.carry = 0;
  if (a !== c) m.points[a > c ? 0 : 1] += b.pot;
  else if (m.round === 6) {
    m.points[0] += b.pot / 2;
    m.points[1] += b.pot / 2;
  } else b.carry = b.pot;
  m.history.push([a, c, b.pot].join(','));
}
function paired(m: Match, seat: number, answer: string) {
  check(typeof answer === 'string' && answer.length <= 450 && m.answers[seat] === null);
  if (m.id === 'tides') {
    check(/^[1-7]$/.test(answer) && !m.bids!.cards[seat].includes(+answer), 'Play an unused crew card.');
    m.answers[seat] = answer;
  } else {
    const [a, b] = readPair(answer);
    if (m.id === 'flags')
      check(flagNames.includes(a) && b.length <= 120, 'Pick a flag and keep your reason short.');
    else if (m.id === 'show') check(a && a.length <= 64 && b.length <= 160, 'Write what you found.');
    else check(m.id === 'movie' && a && b && a.length <= 60 && b.length <= 60, 'Fill in both details.');
    m.answers[seat] = JSON.stringify([a, b]);
  }
  if (m.answers.includes(null)) return;
  m.revealed = true;
  if (m.id === 'tides') return bid(m);
  if (m.id === 'movie') return finishMovie(m);
  const [[a, left], [b, right]] = m.answers.map((v) => readPair(v!));
  (m.captions ??= [])[m.round] = [left, right];
  if (m.id === 'flags') {
    m.correct = a === b;
    if (m.correct) m.score++;
    m.history.push(m.prompt, a, b);
  } else {
    m.clue = showTellFollowUps[m.order[m.round]];
    m.history.push(m.prompt, a, b);
  }
}

// Use the visible target, never the hidden deck order, to check a clue on either device.
function answerForms(word: string) {
  if (['snowman', 'snowmen', 'octopi'].includes(word)) return [word];
  if (/s$/.test(word) && !/(ss|us)$/.test(word)) return [word];
  if (/[^aeiou]y$/.test(word)) return [word, word.slice(0, -1) + 'ies'];
  return [word, word + (/(s|sh|ch|x|z)$/.test(word) ? 'es' : 's')];
}

const wordAnswers = new Map(
  forbidden.map(({ word, aliases }) => [word, [...new Set([word, ...aliases].flatMap(answerForms))]]),
);

export function blockedClue(clue: string, target: string, banned: string[]) {
  const answers = wordAnswers.get(target) ?? [target];
  const hit = forbiddenIn(clue, [...answers, ...banned]);
  if (hit) return hit;
  // A guess accepts "tooth brush" for "toothbrush". Check the same spelling
  // across whole words, without treating "car" as a clue inside "carpet".
  const tokens =
    clue
      .toLowerCase()
      .normalize('NFKC')
      .match(/[\p{L}\p{N}]+/gu) ?? [];
  return answers.find((answer) => {
    const goal = normalise(answer);
    return tokens.some((token, index) => {
      let combined = token;
      for (let j = index + 1; combined.length < goal.length && j < tokens.length; j++) combined += tokens[j];
      return combined === goal;
    });
  });
}

function forms(value: string) {
  const base = value.toLowerCase();
  const list = [
    base,
    base + 's',
    base + 'es',
    base + 'ed',
    base + 'ing',
    base.replace(/y$/, 'ies'),
    base.replace(/e$/, '') + 'ing',
    base.replace(/e$/, '') + 'ed',
  ];
  if (/^[^aeiou]*[aeiou][bdgmnprt]$/.test(base))
    list.push(base + base.slice(-1) + 'ing', base + base.slice(-1) + 'ed');
  if (base.endsWith('ie')) list.push(base.slice(0, -2) + 'ying');
  if (/ies$/.test(base)) list.push(base.slice(0, -3) + 'y');
  if (/(sh|ch|ss)es$/.test(base)) list.push(base.slice(0, -2));
  if (/s$/.test(base) && !/(ss|us)$/.test(base)) list.push(base.slice(0, -1));
  return list;
}
export function forbiddenIn(clue: string, terms: string[]) {
  const words =
    clue
      .toLowerCase()
      .normalize('NFKC')
      .match(/[\p{L}\p{N}]+/gu) ?? [];
  return terms.find((t) => {
    const parts = t.toLowerCase().split(' ');
    const variants = forms(parts.at(-1)!);
    return words.some((_, i) =>
      parts.every((p, j) => (j === parts.length - 1 ? variants.includes(words[i + j]) : words[i + j] === p)),
    );
  });
}
function describe(m: Match, seat: number, move: Move) {
  check(
    seat === m.turn &&
      !m.clue &&
      move.type === 'clue' &&
      Array.isArray(move.items) &&
      move.items.length === 1,
  );
  const s = move.items[0];
  check(
    typeof s === 'string' && s.trim() && s.length <= (m.id === 'colour' ? 64 : 120),
    'Please enter a short clue.',
  );
  if (m.id === 'colour') check(!/[#\p{N}]/u.test(s), 'Use words instead of a colour code.');
  else {
    const banned = blockedClue(s, m.target, m.options);
    check(!banned, 'Try another clue without “' + banned + '”.');
  }
  m.clue = s.trim();
}
function wordGuess(m: Match, seat: number, move: Move) {
  check(m.clue && seat !== m.turn, 'Wait for your partner’s clue.');
  const guesses = m.tries!;
  if (move.type === 'guess') {
    check(
      typeof move.word === 'string' && move.word.length <= 40 && normalise(move.word.trim()),
      'Type a guess.',
    );
    const g = normalise(move.word.trim());
    check(!guesses.some((a) => normalise(a) === g), 'You’ve tried that one. Have another go.');
    guesses.push(move.word.trim());
    const word = m.target;
    m.correct = (wordAnswers.get(word) ?? [word]).some((answer) => normalise(answer) === g);
    if (!m.correct && guesses.length < 3) {
      m.prompt = word.slice(0, guesses.length) + '·'.repeat(Math.max(0, word.length - guesses.length));
      return;
    }
  } else check(move.type === 'giveUp');
  if (m.correct) m.score += 4 - guesses.length;
  m.revealed = true;
  m.history.push(m.target, m.clue, String(m.correct ? 4 - guesses.length : 0));
}
export function arcadeMove(m: Match, seat: number, move: Move) {
  if (m.id === 'curl') {
    check(move.type === 'shoot');
    return shoot(m, seat, move);
  }
  if (m.id === 'scoop') {
    check(move.type === 'drop');
    return drop(m, seat, move.x);
  }
  if (m.id === 'colour' || m.id === 'forbidden') {
    if (move.type === 'clue') return describe(m, seat, move);
    if (m.id === 'forbidden') return wordGuess(m, seat, move);
    check(m.clue && seat !== m.turn && move.type === 'answer');
    const guess = colourCode(move.answer).join(',');
    m.answers[seat] = guess;
    m.answers[m.turn] = m.target;
    m.score += similarity(m.target, guess);
    m.revealed = true;
    m.history.push(m.clue, m.target, guess);
    return;
  }
  check(move.type === 'answer');
  paired(m, seat, move.answer);
}
