import { fresh, freshIndices } from './rotation';
import { truthTopics } from './topics';
import type { Match, Move } from './games';
import { check, shuffled, normalise } from './common';
import { dateDeck } from './date-deck';
import { scale, tales, twists, emojiDeck, palette } from './extra-decks';

export const extraGames = [
  {
    id: 'date',
    title: 'Date Night Draft',
    category: 'Questions',
    min: 5,
    rounds: 5,
    rules:
      'Plan your next video date in five picks. Choose in secret. If you disagree, the deciding vote alternates each round. Copy your finished plan to keep it.',
  },
  {
    id: 'hunt',
    title: 'Heart Hunt',
    category: 'Classics',
    min: 8,
    rounds: 3,
    rules:
      'Hide a heart on your own map. Then search your partner’s map. Each miss tells you how many horizontal and vertical steps away the heart is. You both get a guess each turn. Find it first to score. If you both find it, you both score.',
  },
  {
    id: 'truths',
    title: 'Two Truths & a Lie',
    category: 'Questions',
    min: 10,
    rounds: 4,
    rules:
      'Write two true things about yourself and one convincing lie. We shuffle them for your partner. Spot the lie to score, or the storyteller wins the point. Swap roles each round.',
  },
  {
    id: 'emoji',
    title: 'Emoji Charades',
    category: 'Creative',
    min: 5,
    rounds: 6,
    rules:
      'Describe a secret phrase with up to five emoji. Your partner has four possible answers. Swap roles after each guess and get as many right together as you can.',
  },
  {
    id: 'dots',
    title: 'Dots & Boxes',
    category: 'Classics',
    min: 5,
    rounds: 1,
    rules:
      'Tap a gap between two dots to draw a line. Close a box to claim it and take another turn. One line can complete two boxes. The most boxes wins.',
  },
  {
    id: 'scale',
    title: 'On My Scale',
    category: 'Questions',
    min: 8,
    rounds: 6,
    rules:
      'You get a secret number on a scale from 1 to 10. Give an example that fits that spot without saying the number. Your partner guesses where it belongs. Score 3 for an exact guess, 2 for one away or 1 for two away.',
  },
  {
    id: 'story',
    title: 'Story Swap',
    category: 'Creative',
    min: 8,
    rounds: 8,
    rules:
      'Take turns adding a sentence to your story. Work the surprise word into each line. After eight lines, read your masterpiece and copy it to keep.',
  },
  {
    id: 'rps',
    title: 'Rock Paper Scissors',
    category: 'Classics',
    min: 2,
    rounds: 5,
    rules:
      'Pick your move in secret. Rock beats scissors, scissors beat paper and paper beats rock. Win a throw for one point. Ties score nothing. The highest score after five throws wins.',
  },
] as const;
export const throws = ['Rock', 'Paper', 'Scissors'];
export const gestures = ['✊', '✋', '✌️'];
type ExtraId = (typeof extraGames)[number]['id'];
export const isExtra = (id: string): id is ExtraId => extraGames.some((g) => g.id === id);
export const versus = (id: string) => ['hunt', 'rps', 'truths', 'dots'].includes(id);
export type Hunt = { step: number; hiding: number[]; trails: { cell: number; distance: number }[][] };

function drawIndices(deck: unknown[], n: number, skip: number[]) {
  return freshIndices(deck.length, n, skip);
}
export function extraOrder(id: ExtraId, n: number, prior: number[]) {
  if (id === 'emoji' || id === 'scale') return drawIndices(id === 'scale' ? scale : emojiDeck, n, prior);
  if (id === 'truths') return drawIndices(truthTopics, n, prior);
  if (id === 'story')
    return [
      ...drawIndices(tales, 1, prior),
      ...freshIndices(twists.length, n, prior, 1000).map((i) => i - 1000),
    ];
  if (id === 'date')
    return dateDeck.flatMap((stage, i) =>
      freshIndices(stage.options.length, 4, prior, i * 1000).map((index) => index - i * 1000),
    );
  return [];
}

export function prepareExtra(m: Match, prior: number[] = []) {
  const i = m.order[m.round];
  m.clue = '';
  m.target = '';
  m.options = [];
  m.prompt = m.id === 'truths' ? (truthTopics[i] ?? '') : '';
  m.winner = -1;
  if (m.id === 'emoji') {
    if (m.quick) m.tries = [];
    m.target = emojiDeck[i];
    m.options = shuffled([
      m.target,
      ...shuffled(emojiDeck.filter((_, j) => !m.order.includes(j))).slice(0, 3),
    ]);
  }
  if (m.id === 'scale') {
    m.target = String(1 + Math.floor(Math.random() * 10));
    m.options = scale[i];
  }
  if (m.id === 'date') {
    const stage = dateDeck[m.round];
    m.prompt = stage.question;
    m.options = m.order.slice(m.round * 4, m.round * 4 + 4).map((index) => stage.options[index]);
  }
  if (m.id === 'rps') m.options = throws;
  if (m.id === 'dots') {
    const side = m.quick ? 3 : 4;
    m.board = Array(2 * side * (side + 1)).fill(-1);
    m.boxes = Array(side * side).fill(-1);
    if (m.quick) {
      // Six neutral lines, with no free captures for the starting player.
      let seeded = 0;
      for (const edge of shuffled(m.board.map((_, index) => index))) {
        const trap = m.boxes.some((_, box) => {
          const edges = edgesOf(box, side);
          return edges.includes(edge) && edges.filter((e) => m.board[e] === 2).length >= 2;
        });
        if (trap) continue;
        m.board[edge] = 2;
        if (++seeded === 6) break;
      }
    }
  }
  if (m.id === 'hunt') m.hunt = { step: 0, hiding: [-1, -1], trails: [[], []] };
  if (m.id === 'story') {
    m.prompt = tales[i];
    m.target = twists[m.order[1]];
    if (m.quick) dealTwists(m, prior);
  }
}

// Horizontal edges come first, then vertical edges, each in row-major order.
export function edgesOf(box: number, side = 4) {
  const row = Math.floor(box / side);
  const left = side * (side + 1) + row * (side + 1) + (box % side);
  return [box, box + side, left, left + 1];
}
export function placeEdge(m: Match, seat: number, edge: number) {
  check(m.board[edge] === -1, 'Choose an empty line.');
  m.board[edge] = seat;
  let taken = false;
  m.boxes.forEach((owner, i) => {
    if (owner === -1 && edgesOf(i, m.quick ? 3 : 4).every((e) => m.board[e] !== -1)) {
      m.boxes[i] = seat;
      m.points[seat]++;
      taken = true;
    }
  });
  if (!taken) m.turn = 1 - seat;
  if (!m.boxes.includes(-1)) {
    m.finished = true;
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  }
}

export function hideExtra(v: Match, seat: number) {
  if (['truths', 'scale', 'emoji'].includes(v.id) && seat !== v.turn) v.target = '';
  if (v.id === 'emoji' && (!v.clue || (v.quick && !v.tries?.length))) v.options = [];
  if (v.hunt) {
    v.hunt = { ...v.hunt, hiding: [-1, -1], trails: v.hunt.trails.map((t, i) => (seat === i ? t : [])) };
  }
}
function validLine(a: unknown, max: number): a is string {
  return typeof a === 'string' && !!a.trim() && a.length <= max && !/[\u0000-\u001f\u007f]/.test(a);
}
function giveClue(m: Match, seat: number, items: string[]) {
  check(m.turn === seat && !m.clue && Array.isArray(items));
  if (m.id === 'truths') {
    check(items.length === 3 && items.every((s) => validLine(s, 95)), 'Fill in all three statements.');
    const opts = items.map((s) => s.trim());
    check(
      new Set(opts.map(normalise)).size === 3 && opts.every((s) => normalise(s)),
      'Write three different statements.',
    );
    m.target = opts[2];
    m.options = shuffled(opts);
    m.clue = 'ready';
    return;
  }
  if (m.id === 'emoji') {
    check(
      items.length > 0 && items.length <= 5 && items.every((s) => palette.includes(s)),
      'Choose up to five emoji.',
    );
    m.clue = items.join(' ');
    return;
  }
  check(m.id === 'scale' && items.length === 1 && validLine(items[0], 80), 'Give a short example.');
  check(!/\p{N}/u.test(items[0]), 'Keep numbers out of your clue.');
  check(!scaleGiveaway(items[0], m.target), 'That gives away your number. Try an example instead.');
  m.clue = items[0].trim();
}

// Flag direct disclosures without discouraging clues such as “a table for two”.
export function scaleGiveaway(line: string, target: string) {
  const words = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const direct = line
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .match(
      /^(?:(?:(?:my|the) )?(?:secret )?(?:number|target|answer)(?: is)?[ :]+|it['’]s |it is )?([a-z]+)\b[.!?]*$/,
    );
  return !!direct && direct[1] === words[Number(target)];
}

export function hasWord(line: string, word: string) {
  return line
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .includes(word.toLowerCase());
}
function dealTwists(m: Match, prior: number[]) {
  m.clue = '';
  m.options = [];
  if (m.round + 2 >= m.order.length) return;
  // Keep all three suggestions new, reserving future turns' main words.
  const offered = (m.storyChoices ??= []);
  const pool = twists.flatMap((_, i) => (m.order.slice(1).includes(i) || offered.includes(i) ? [] : [i]));
  const choices = shuffled([
    m.order[m.round + 2],
    ...fresh(
      pool,
      2,
      prior.map((i) => i - 1000),
    ),
  ]);
  offered.push(...choices);
  m.options = choices.map((i) => twists[i]);
}

export function storyIdeas(m: Match) {
  const word = m.target;
  const lines = [
    [
      '“Whatever happens, don’t mention the ' + word + ',” you whispered.',
      'We found a note in my pocket that just said “Bring the ' + word + '.”',
      'We exchanged a look. Neither of us had packed the ' + word + '.',
      '“I thought you said this was a normal date,” I said, pointing at the ' + word + '.',
    ],
    [
      'The waiter took one look at the ' + word + ' and quietly locked the door.',
      'My phone rang. “We know what you did with the ' + word + '.”',
      'You whispered, “Remember our first date?” and pointed at the ' + word + '.',
      'A tiny voice behind us asked if we had a licence for the ' + word + '.',
    ],
    [
      'You grabbed my hand, shouted “Operation ' + word + '!” and ran.',
      'Just then, the ' + word + ' started playing our song.',
      'We tried to look innocent, but the ' + word + ' gave us away.',
      'We had thirty seconds, one dance move and the ' + word + '.',
    ],
    [
      'That’s how we ended up slow dancing under a sign that read “Beware of the ' + word + '”.',
      'We still celebrate the anniversary, but the ' + word + ' is banned from our dates.',
      'You kissed me and said, “Next time, I’m choosing the ' + word + '.”',
      'We went home laughing. The ' + word + ' followed us all the way.',
    ],
  ][m.round];
  const seed = (m.prompt.length + word.length + m.history.join('').length) % lines.length;
  return [lines[seed], lines[(seed + 1) % lines.length]];
}

function writeLine(m: Match, seat: number, line: string, prior: number[]) {
  check(m.id === 'story' && seat === m.turn);
  check(typeof line === 'string' && line.length <= 170, 'Write up to 170 characters.');
  const sentence = line.replace(/[ \t\r\n\u2028\u2029]+/g, ' ').trim();
  check(validLine(sentence, 170), 'Write a short sentence in plain text.');
  check(hasWord(sentence, m.target), 'Include the surprise word in your sentence.');
  m.history.push(sentence);
  if (m.history.length === m.order.length - 1) {
    m.finished = true;
    return;
  }
  m.round++;
  m.turn = 1 - seat;
  if (m.quick && m.clue) m.order[m.round + 1] = twists.indexOf(m.clue);
  m.target = twists[m.order[m.round + 1]];
  if (m.quick) dealTwists(m, prior);
}
export const coordinate = (cell: number) => 'ABCDE'[Math.floor(cell / 5)] + (1 + (cell % 5));
function huntPair(m: Match, seat: number, answer: string, step?: number) {
  const h = m.hunt!;
  const cell = Number(answer);
  check(step === h.step && String(cell) === answer && Number.isInteger(cell) && cell >= 0 && cell < 25);
  check(!h.trails[seat].some((g) => g.cell === cell), 'Try a different square.');
  m.answers[seat] = answer;
  if (m.answers.includes(null)) return;
  const guesses = m.answers.map(Number);
  if (h.step === 0) h.hiding = guesses;
  else {
    const distances = guesses.map((c, i) => {
      const target = h.hiding[1 - i];
      const distance =
        Math.abs((target % 5) - (c % 5)) + Math.abs(Math.floor(target / 5) - Math.floor(c / 5));
      h.trails[i].push({ cell: c, distance });
      if (distance === 0) m.points[i]++;
      return distance;
    });
    if (distances.includes(0)) {
      m.revealed = true;
      m.winner = distances.every((d) => d === 0) ? -1 : distances.indexOf(0);
      return;
    }
  }
  h.step++;
  m.answers = [null, null];
}

// Accept punctuation and missing articles, e.g. “kiss under stars”.
function phraseKey(text: string) {
  return normalise(
    text
      .toLowerCase()
      .replace(/\b(the|a|an)\b/g, ' ')
      .replace(/&/g, ' and ')
      .trim(),
  );
}
export function extraMove(m: Match, seat: number, move: Move, prior: number[] = []) {
  if (m.id === 'emoji' && m.quick && move.type !== 'clue') {
    check(seat !== m.turn && m.clue && !m.revealed && m.tries);
    if (m.tries.length === 0) {
      if (move.type === 'giveUp') {
        m.tries.push('');
        return;
      }
      check(move.type === 'guess' && validLine(move.word, 80) && phraseKey(move.word), 'Enter a phrase.');
      const guess = move.word.trim();
      if (phraseKey(guess) !== phraseKey(m.target)) {
        m.tries.push(guess);
        return;
      }
      m.answers[m.turn] = m.target;
      m.answers[seat] = guess;
      m.correct = true;
      m.score += 2;
      m.revealed = true;
      return;
    }
    check(move.type === 'answer', 'Choose one of the four hints.');
  }
  if (move.type === 'twist') {
    check(
      m.id === 'story' && m.quick && seat !== m.turn && !m.clue && m.options.includes(move.word),
      'Choose the next twist while your partner writes.',
    );
    m.clue = move.word;
    return;
  }
  if (move.type === 'write') {
    writeLine(m, seat, move.line, prior);
    return;
  }
  if (move.type === 'clue') {
    giveClue(m, seat, move.items);
    return;
  }
  check(move.type === 'answer' && m.answers[seat] === null);
  const answer = move.answer;
  check(typeof answer === 'string' && !!answer);
  if (m.id === 'hunt') {
    huntPair(m, seat, answer, move.step);
    return;
  }
  if (m.id === 'date' || m.id === 'rps') {
    check(m.options.includes(answer));
    m.answers[seat] = answer;
    if (m.answers.includes(null)) return;
    m.correct = m.answers[0] === m.answers[1];
    if (m.id === 'date') {
      m.history.push(m.answers[m.turn]!);
      if (m.correct) m.score++;
    } else if (!m.correct) {
      const [a, b] = m.answers.map((s) => throws.indexOf(s!));
      m.winner = (a - b + 3) % 3 === 1 ? 0 : 1;
      m.points[m.winner]++;
    }
  } else {
    check(m.clue && seat !== m.turn && ['scale', 'emoji', 'truths'].includes(m.id));
    check(m.id === 'scale' ? /^(?:[1-9]|10)$/.test(answer) : m.options.includes(answer));
    m.answers[m.turn] = m.target;
    m.answers[seat] = answer;
    m.correct = m.target === answer;
    if (m.id === 'scale') m.score += scalePoints(m);
    if (m.id === 'emoji' && m.correct) m.score++;
    if (m.id === 'truths') {
      m.winner = m.correct ? seat : m.turn;
      m.points[m.winner]++;
    }
  }
  m.revealed = true;
}
export function scalePoints(m: Match) {
  return Math.max(0, 3 - Math.abs(Number(m.target) - Number(m.answers[1 - m.turn])));
}
