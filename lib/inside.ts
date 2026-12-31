import { check } from './common';
import type { Match } from './games';
import { nextDeal } from './hidden20';

export const insideGame = {
  id: 'inside',
  title: 'Inside Joke',
  category: 'Co-op',
  min: 18,
  rounds: 8,
  rules:
    'Fill eight scrapbook pages together. Secretly pick two pictures, then link them with a single word your partner will recognise. No picture names or repeated clues. Your partner tries to find your picks. Earn one heart per match and one extra for a perfect page. Swap roles every page. After each pair of two-picture pages, try a pair with three pictures.',
} as const;

// Each sticker appears at most once per book.
export const stickers = [
  '🥐 Croissant',
  '🍳 Egg',
  '🍵 Tea',
  '🧇 Waffle',
  '🥓 Bacon',
  '🍯 Honey',
  '☕ Coffee',
  '🥯 Bagel',
  '🍕 Pizza',
  '🍟 Fries',
  '🥟 Dumpling',
  '🍜 Noodles',
  '🍔 Burger',
  '🌮 Taco',
  '🍣 Sushi',
  '🥪 Sandwich',
  '🍿 Popcorn',
  '🍰 Cake',
  '🍦 Ice cream',
  '🍪 Cookie',
  '🍫 Chocolate',
  '🍩 Doughnut',
  '🧁 Cupcake',
  '🍭 Lolly',
  '🍓 Berry',
  '🍊 Orange',
  '🍒 Cherry',
  '🍉 Melon',
  '🍎 Apple',
  '🍋 Lemon',
  '🥑 Avocado',
  '🍄 Mushroom',
  '🌊 Wave',
  '🏝️ Island',
  '⛺ Tent',
  '🏔️ Summit',
  '🌋 Volcano',
  '🐚 Shell',
  '🌵 Cactus',
  '🌻 Sunflower',
  '🌤️ Sun',
  '🌙 Moon',
  '✨ Sparkles',
  '🌈 Rainbow',
  '🌧️ Rain',
  '❄️ Snow',
  '🌪️ Tornado',
  '⚡ Lightning',
  '🐕 Dog',
  '🐱 Cat',
  '🐰 Rabbit',
  '🐾 Paws',
  '🐧 Penguin',
  '🦔 Hedgehog',
  '🦆 Duck',
  '🐝 Bee',
  '🦩 Flamingo',
  '🐼 Panda',
  '🐸 Frog',
  '🦋 Butterfly',
  '🦊 Fox',
  '🐢 Turtle',
  '🐻 Bear',
  '🐬 Dolphin',
  '🚲 Bike',
  '🚂 Train',
  '🛶 Canoe',
  '✈️ Plane',
  '🚀 Rocket',
  '🚕 Taxi',
  '⛵ Sailboat',
  '🛼 Skates',
  '🎢 Coaster',
  '🏟️ Stadium',
  '🏰 Castle',
  '🗼 Tower',
  '🎡 Big wheel',
  '🏠 Home',
  '🎪 Circus',
  '🏕️ Camp',
  '🎬 Film',
  '🎸 Guitar',
  '🎹 Piano',
  '🎤 Mic',
  '🎧 Music',
  '🎟️ Ticket',
  '🎨 Paint',
  '📷 Camera',
  '👑 Crown',
  '🧢 Cap',
  '🧦 Socks',
  '🧤 Gloves',
  '👠 Heels',
  '👓 Glasses',
  '👟 Trainers',
  '🧣 Scarf',
  '🧳 Suitcase',
  '🗺️ Map',
  '🎒 Backpack',
  '🧭 Compass',
  '🔭 Telescope',
  '🛎️ Bell',
  '⚓ Anchor',
  '🛟 Lifebuoy',
  '📚 Books',
  '🌹 Rose',
  '💌 Letter',
  '🕯️ Candle',
  '🎁 Gift',
  '🧸 Teddy',
  '💎 Gem',
  '🎀 Ribbon',
  '🛋️ Sofa',
  '🛏️ Bed',
  '🪴 Plant',
  '🧺 Basket',
  '🏮 Lantern',
  '🔑 Key',
  '🪞 Mirror',
  '🛁 Bath',
  '🎳 Bowling',
  '⚽ Football',
  '🎾 Tennis',
  '🏀 Hoop',
  '⛳ Golf',
  '🏆 Trophy',
  '🏸 Racket',
  '🏂 Snowboard',
  '🎮 Console',
  '🧩 Puzzle',
  '♟️ Chess',
  '🎲 Dice',
  '🪁 Kite',
  '🎈 Balloon',
  '🪄 Magic',
  '🧵 Thread',
  '📱 Phone',
  '⌚ Watch',
  '✏️ Pencil',
  '💻 Laptop',
  '⏰ Alarm',
  '📺 TV',
  '📻 Radio',
  '🧲 Magnet',
  '🤖 Robot',
  '👻 Ghost',
  '👽 Alien',
  '🦄 Unicorn',
  '🐉 Dragon',
  '🪐 Planet',
  '☄️ Comet',
  '🔥 Fire',
].map((item) => {
  const [symbol, ...name] = item.split(' ');
  return { symbol, name: name.join(' ') };
});

type Page = { clue: string; targets: number[]; guesses: number[]; by: number; gain: number };
export type InsideState = {
  step: number;
  ready: number;
  cards: number[];
  clue: string;
  targets: number[];
  book: Page[];
  result: boolean;
};
export type InsideMove = { type: 'inside'; step: number } & (
  | { action: 'write'; cards: number[]; clue: string }
  | { action: 'guess'; cards: number[] }
  | { action: 'next' }
);
export const linkCount = (round: number) => (round % 4 < 2 ? 2 : 3);

export function prepareInside(m: Match) {
  m.turn = m.starter;
  m.inside = {
    step: 0,
    ready: -1,
    cards: m.order.slice(0, 9),
    clue: '',
    targets: [],
    book: [],
    result: false,
  };
}

export function hideInside(m: Match, seat: number) {
  const s = m.inside!;
  if (s.clue && m.turn === seat && !s.result) m.inside = { ...s, targets: [] };
}

export function clueIssue(s: InsideState, raw: string) {
  const word = raw.normalize('NFKC').trim();
  if (!/^\p{L}[\p{L}\p{M}'’-]{0,29}$/u.test(word)) return 'Use one word of up to 30 letters.';
  const simple = (value: string) => value.toLowerCase().replace(/[\s'’-]/gu, '');
  // A hyphenated clue can include several picture names, including two-part
  // names such as ice cream. Only compare complete words, so tea allows team.
  const parts = word.toLowerCase().split(/['’-]+/u);
  const pictures = s.cards.map((i) => simple(stickers[i].name));
  for (let start = 0; start < parts.length; start++) {
    let part = '';
    for (let end = start; end < parts.length; end++) {
      part += parts[end];
      if (pictures.some((name) => part === name || part === name + 's'))
        return 'Keep the picture names secret.';
    }
  }
  if (s.book.some((p) => simple(p.clue) === simple(word))) return 'You used that clue already.';
  return '';
}

export function moveInside(m: Match, seat: number, v: InsideMove, local = false) {
  const s = m.inside;
  check(s && !m.finished && !m.revealed && s.step === v.step);
  if (v.action === 'next') {
    check(s.result);
    if (!nextDeal(s, seat, local)) return;
    m.round++;
    s.cards = m.order.slice(9 * m.round, 9 * m.round + 9);
    s.targets = [];
    s.clue = '';
    s.result = false;
    s.ready = -1;
    s.step++;
    // The guesser writes the next clue.
    return;
  }
  check(seat === m.turn && !s.result);
  check(
    Array.isArray(v.cards) &&
      v.cards.length === linkCount(m.round) &&
      new Set(v.cards).size === v.cards.length &&
      v.cards.every((i) => s.cards.includes(i)),
    'Choose the pictures on this page.',
  );
  if (v.action === 'write') {
    check(!s.clue && typeof v.clue === 'string' && v.clue.length <= 80);
    const issue = clueIssue(s, v.clue);
    check(!issue, issue);
    s.targets = v.cards.slice();
    s.clue = v.clue.normalize('NFKC').trim();
    m.turn = 1 - seat;
  } else {
    check(v.action === 'guess' && s.clue);
    const hits = v.cards.filter((i) => s.targets.includes(i)).length;
    const gain = hits + Number(hits === s.targets.length);
    m.score += gain;
    s.book.push({ clue: s.clue, by: 1 - seat, targets: s.targets, guesses: v.cards.slice(), gain });
    s.result = true;
    m.finished = m.round + 1 === (m.quick ? 4 : insideGame.rounds);
  }
  s.step++;
}
