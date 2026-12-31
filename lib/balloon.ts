import { fresh } from './rotation';
import { check, shuffled } from './common';
import type { Match } from './games';

export const balloonGame = {
  id: 'balloon',
  title: 'Balloon Hangman',
  category: 'Classics',
  min: 12,
  rounds: 8,
  rules:
    'Take turns picking a secret phrase for your partner. Use a suggestion or write your own with a clue. Each wrong letter or wrong solution pops one of six balloons. You can trade one balloon for a letter once per phrase. Solve before the last one pops to save the remaining balloons. Your goal together is to save as many as possible over eight rounds.',
} as const;

// Each hand has three different themes. A rematch omits every previous suggestion.
const groups = [
  [
    'A date idea',
    'pottery class|chocolate tasting|rooftop picnic|stargazing|sunrise hike|salsa lesson|sunset cruise|bowling alley|midnight swim|pancake brunch|movie marathon|mini golf|couples massage|hot air balloon|ice skating|karaoke night|arcade games|potluck dinner|drive in cinema|escape room|ghost tour|comedy show|roller disco|paddle boarding',
  ],
  [
    'Something sweet',
    'sticky toffee pudding|banana split|chocolate mousse|lemon tart|strawberry milkshake|apple crumble|peach cobbler|carrot cake|salted caramel|cherry pie|birthday cake|hot chocolate|candy floss|ice cream sandwich|cinnamon roll|jelly beans|maple syrup|peanut butter|marshmallow|cookie dough|blueberry muffin|fortune cookie|chocolate brownie|pistachio gelato',
  ],
  [
    'On holiday',
    'lost luggage|window seat|private island|northern lights|sun cream|postcard|surfboard|snorkelling|ocean view|mountain cabin|passport|swimming pool|beach towel|departure gate|airport lounge|walking tour|reception desk|lighthouse|rocky coastline|waterfall|sightseeing|souvenir shop|campsite|room service',
  ],
  [
    'An animal',
    'red panda|humpback whale|jellyfish|flamingo|giant tortoise|snow leopard|border collie|hedgehog|honey badger|penguin|hummingbird|highland cow|gecko|sea otter|dolphin|butterfly|crocodile|raccoon|puffin|golden retriever|chameleon|kangaroo|capybara|firefly',
  ],
  [
    'Love and life',
    'inside joke|first kiss|matching socks|butterflies|love letter|slow dance|favourite song|warm hug|anniversary|goodnight text|secret admirer|pillow talk|first impression|bunch of roses|wedding bells|surprise party|long distance|double date|movie night|happy tears|cheesy pick up line|shared playlist|soul mate|forever and ever',
  ],
  [
    'At home',
    'blanket fort|television remote|fairy lights|house plant|toothbrush|air fryer|washing machine|doorbell|coffee table|bookshelf|fluffy slippers|alarm clock|bathroom mirror|vinyl record|fridge magnet|laundry basket|cat hair|scented candle|electric blanket|photo album|bubble bath|pillow fight|cup of tea|takeaway menu',
  ],
  [
    'A little disaster',
    'burnt toast|wrong train|bad haircut|food fight|spilled coffee|forgotten birthday|flat tyre|overslept|rainy picnic|parking ticket|wardrobe mishap|dropped phone|missing keys|awkward silence|leaky roof|dead battery|sunburn|snoring|tangled cables|traffic jam|autocorrect|wet socks|stuck zipper|broken umbrella',
  ],
  [
    'After dark',
    'full moon|street lamp|glow stick|shooting star|city lights|fireworks|candlelight|disco ball|constellation|midnight snack|bedtime story|sleepwalking|night owl|campfire|meteor shower|torchlight|lullaby|vampire|haunted house|milky way|telescope|night market|comet|lightning bolt',
  ],
];
const phrases = groups.flatMap(([clue, words]) =>
  words.split('|').map((word) => ({ word: word.toUpperCase(), clue })),
);
export function balloonOrder(prior: number[]) {
  const sets = groups.map((g, i) =>
    fresh(
      phrases.flatMap((p, k) => (p.clue === g[0] ? [k] : [])),
      3,
      prior,
    ),
  );
  const themes = shuffled(sets.map((_, i) => i));
  return themes.flatMap((_, i) =>
    [0, 1, 2].map((offset) => sets[themes[(i + offset) % themes.length]].pop()!),
  );
}
export type BalloonState = {
  setter: number;
  step: number;
  left: number;
  letters: string;
  hint: string;
  mask: string;
  message: string;
  log: { word: string; clue: string; left: number; setter: number }[];
};
export type BalloonMove = { type: 'balloon'; round: number; step: number } & (
  | { action: 'pick'; index: number }
  | { action: 'custom'; word: string; clue: string }
  | { action: 'guess'; letter: string }
  | { action: 'hint' }
  | { action: 'solve'; word: string }
);
export function prepareBalloon(m: Match) {
  m.turn = (m.starter + m.round) % 2;
  m.target = '';
  m.clue = '';
  m.options = m.order.slice(3 * m.round, 3 * m.round + 3).map((i) => phrases[i].word);
  m.balloon = {
    setter: m.turn,
    step: 0,
    left: 6,
    letters: '',
    hint: '',
    mask: '',
    message: '',
    log: m.balloon?.log ?? [],
  };
}
export function balloonClue(word: string) {
  return phrases.find((p) => p.word === word)?.clue;
}
export function hideBalloon(m: Match, seat: number) {
  if (seat !== m.balloon!.setter) {
    m.options = [];
    if (!m.revealed) m.target = '';
  }
}
export function cleanPhrase(raw: string) {
  return raw.trim().replace(/\s+/g, ' ').toUpperCase();
}
export function validPhrase(raw: string) {
  const word = cleanPhrase(raw);
  return (
    /^[A-Z ]{3,26}$/.test(word) &&
    word.replaceAll(' ', '').length >= 3 &&
    word.split(' ').every((w) => w.length <= 14)
  );
}
function mask(m: Match) {
  return m.target.replace(/[A-Z]/g, (l) => (m.balloon!.letters.includes(l) ? l : '_'));
}
export function moveBalloon(m: Match, seat: number, v: BalloonMove) {
  const s = m.balloon;
  check(s && !m.finished && !m.revealed && m.turn === seat && v.round === m.round && v.step === s.step);
  if (seat === s.setter) {
    check(v.action === 'custom' || v.action === 'pick');
    if (v.action === 'pick') {
      check(Number.isInteger(v.index) && v.index >= 0 && v.index < m.options.length);
      m.target = m.options[v.index];
      m.clue = balloonClue(m.target)!;
    } else {
      check(
        typeof v.word === 'string' && v.word.length <= 26 && validPhrase(v.word),
        'Use 3 to 26 letters and spaces. Up to 14 letters per word.',
      );
      check(
        typeof v.clue === 'string' && v.clue.trim().length > 0 && v.clue.length <= 48,
        'Write a short clue.',
      );
      m.target = cleanPhrase(v.word);
      m.clue = v.clue.trim();
    }
    m.turn = 1 - seat;
    m.options = [];
    s.mask = mask(m);
    s.step++;
    return;
  }
  check(m.target);
  let solved = false;
  if (v.action === 'guess') {
    const l = v.letter;
    check(typeof l === 'string' && /^[A-Z]$/.test(l) && !s.letters.includes(l), 'Pick an unused letter.');
    s.letters += l;
    const n = m.target.split(l).length - 1;
    if (!n) s.left--;
    s.message = n ? (n === 1 ? 'One ' + l + '!' : n + ' matches for ' + l + '!') : 'No ' + l + ' this time.';
  } else if (v.action === 'solve') {
    check(
      typeof v.word === 'string' && v.word.length <= 26 && validPhrase(v.word),
      'Enter a whole phrase using letters and spaces.',
    );
    const word = cleanPhrase(v.word);
    solved = word.replaceAll(' ', '') === m.target.replaceAll(' ', '');
    if (!solved) {
      s.left--;
      s.message = word + ' was a miss.';
    }
  } else {
    check(v.action === 'hint' && !s.hint && s.left > 1, 'No more hints for this phrase.');
    const missing = [...m.target].filter((l) => l !== ' ' && !s.letters.includes(l));
    s.hint = shuffled(missing)[0];
    s.left--;
    s.letters += s.hint;
    s.message = 'Hint revealed ' + s.hint + '.';
  }
  s.step++;
  s.mask = solved ? m.target : mask(m);
  if (!s.left || !s.mask.includes('_')) {
    m.revealed = true;
    m.correct = s.left > 0;
    m.score += s.left;
    s.log.push({ word: m.target, clue: m.clue, left: s.left, setter: s.setter });
  }
}
