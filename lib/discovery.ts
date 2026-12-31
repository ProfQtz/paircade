import type { Metadata } from 'next';
import { brandName, pageTitle } from './brand';
import { absolute } from './web-address';
import { info, type GameId } from './games';
import { playable, gamePath } from './play-links';
import { editions } from './length';
import { tipsA } from './play-tips-a';
import { tipsB } from './play-tips-b';
import { collections, collectionPath } from './collections';
import { toolsForTwo, toolPath } from './date-tools';
import { extraGuides } from './extra-guides';
import { dateGuides } from './date-guides';

export type Guide = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  hero: GameId;
  sections: readonly {
    heading: string;
    body: string;
    prompts?: readonly string[];
    picks: readonly { id: GameId; reason: string }[];
  }[];
  faq: readonly { question: string; answer: string }[];
};
export const guides: readonly Guide[] = [...dateGuides, ...extraGuides];
export const guidePath = (guide: Guide) => '/guides/' + guide.slug;
export const guideAt = (slug: string) => guides.find((guide) => guide.slug === slug);
// Offer a next date that fits the same setting or mood, independent of publication order.
type GuideSlug = (typeof dateGuides | typeof extraGuides)[number]['slug'];
const nextReads: Record<GuideSlug, [GuideSlug, GuideSlug, GuideSlug]> = {
  'long-distance-games': [
    'facetime-games-for-couples',
    'games-to-play-over-text',
    'virtual-date-night-ideas',
  ],
  'virtual-date-night-ideas': [
    'creative-virtual-date-ideas',
    'long-distance-games',
    'facetime-games-for-couples',
  ],
  'questions-for-couples': ['games-for-new-couples', 'games-to-play-over-text', 'romantic-games-for-couples'],
  'romantic-games-for-couples': [
    'questions-for-couples',
    'indoor-date-night-ideas',
    'creative-virtual-date-ideas',
  ],
  'co-op-games-for-two': [
    'two-player-browser-games',
    'online-board-games-for-two',
    'creative-virtual-date-ideas',
  ],
  'games-on-one-phone': [
    'indoor-date-night-ideas',
    'five-minute-games-for-couples',
    'games-for-couples-when-bored',
  ],
  'games-to-play-over-text': [
    'long-distance-games',
    'questions-for-couples',
    'five-minute-games-for-couples',
  ],
  'facetime-games-for-couples': [
    'virtual-date-night-ideas',
    'creative-virtual-date-ideas',
    'long-distance-games',
  ],
  'competitive-games-for-couples': [
    'two-player-browser-games',
    'online-board-games-for-two',
    'five-minute-games-for-couples',
  ],
  'online-board-games-for-two': [
    'competitive-games-for-couples',
    'co-op-games-for-two',
    'two-player-browser-games',
  ],
  'games-for-couples-when-bored': [
    'five-minute-games-for-couples',
    'games-on-one-phone',
    'competitive-games-for-couples',
  ],
  'indoor-date-night-ideas': [
    'games-on-one-phone',
    'romantic-games-for-couples',
    'online-board-games-for-two',
  ],
  'creative-virtual-date-ideas': [
    'virtual-date-night-ideas',
    'facetime-games-for-couples',
    'co-op-games-for-two',
  ],
  'games-for-new-couples': ['questions-for-couples', 'games-on-one-phone', 'games-to-play-over-text'],
  'two-player-browser-games': [
    'online-board-games-for-two',
    'co-op-games-for-two',
    'competitive-games-for-couples',
  ],
  'five-minute-games-for-couples': [
    'games-for-couples-when-bored',
    'games-for-new-couples',
    'games-to-play-over-text',
  ],
};
export const relatedGuides = (guide: Guide) =>
  nextReads[guide.slug as GuideSlug].map((slug) => guideAt(slug)!);
export const publicPaths = [
  '/',
  '/games',
  '/guides',
  ...playable.map(gamePath),
  ...guides.map(guidePath),
  '/couples',
  ...collections.map(collectionPath),
  '/tools',
  ...toolsForTwo.map(toolPath),
];
export const art = (id: GameId | 'sunset') => '/art/' + id + '.webp';

type Tips = { intro: string; tip: string; example: string };
const content: Partial<Record<GameId, Tips>> = { ...tipsA, ...tipsB };
export const gameTips = (id: GameId) => content[id]!;
export function minutes(id: GameId) {
  const min = info(id).min;
  const short = editions[id]?.min;
  return (short && short !== min ? short + '–' : '') + min + ' min';
}

// Group by the action two people take, so the next game suggestion is relevant
// even if the two games live on different shelves in the arcade.
export const shelves: { title: string; games: GameId[] }[] = [
  {
    title: 'Quizzes and questions',
    games: ['quiz', 'know', 'likely', 'rather', 'truths', 'dare', 'flags', 'rank', 'scale', 'show'],
  },
  {
    title: 'Love letters and memories',
    games: ['notes', 'letters', 'adore', 'little', 'capsule', 'remember', 'firsts', 'ourstory'],
  },
  {
    title: 'Conversations and date plans',
    games: ['midnight', 'finish', 'future', 'together', 'date', 'bucket', 'auction', 'bingo'],
  },
  {
    title: 'Drawing and storytelling',
    games: ['sprint', 'draw', 'pixel', 'comic', 'movie', 'story', 'colour', 'emoji'],
  },
  {
    title: 'Words and clues',
    games: ['rush', 'words', 'forbidden', 'balloon', 'sync', 'inside', 'mystery', 'world'],
  },
  {
    title: 'Co-op adventures',
    games: ['signals', 'express', 'manor', 'trail', 'island', 'dive', 'cafe', 'pet', 'house'],
  },
  {
    title: 'Sports for two',
    games: ['pool', 'penalty', 'putt', 'curl', 'bowling', 'hoops', 'darts', 'pong', 'arch', 'speed'],
  },
  {
    title: 'Board and card games',
    games: [
      'chess',
      'checkers',
      'four',
      'dots',
      'gin',
      'eights',
      'domino',
      'dice',
      'fleet',
      'clash',
      'cannon',
    ],
  },
  {
    title: 'Arcade and puzzles',
    games: ['gems', 'blocks', 'fruit', 'scoop', 'sweep', 'stars', 'garden', 'dig', 'tides', 'cup'],
  },
];
export function relatedGames(id: GameId) {
  const shelf = shelves.find((group) => group.games.includes(id))!.games;
  const i = shelf.indexOf(id);
  return [1, -1, 2, -2].map((delta) => shelf[(i + delta + shelf.length) % shelf.length]);
}
export function relatedGuide(id: GameId) {
  const inGuide = guides.find((g) => g.sections.some((section) => section.picks.some((p) => p.id === id)));
  if (inGuide) return inGuide;
  const fallback: Record<string, string> = {
    'Co-op': 'co-op-games-for-two',
    'Just Us': 'romantic-games-for-couples',
    Questions: 'questions-for-couples',
    Creative: 'virtual-date-night-ideas',
  };
  return guideAt(fallback[info(id).category] || 'long-distance-games')!;
}
export function meta(
  path: string,
  subject: string,
  description: string,
  image: GameId | 'sunset' = 'sunset',
): Metadata {
  const title = pageTitle(subject);
  const url = absolute(path);
  const photo = {
    url: absolute(art(image)),
    alt: image === 'sunset' ? brandName + ' date night arcade' : info(image).title + ' on ' + brandName,
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: brandName,
      locale: 'en_GB',
      title,
      description,
      url,
      images: [photo],
    },
    twitter: { card: 'summary_large_image', title, description, images: [photo] },
    robots: 'max-image-preview:large',
  };
}
export const homeMeta = meta(
  '/',
  'Online Games for Couples',
  'Play two-player games online or share a screen. Try couples quizzes, drawing challenges, co-op adventures and romantic games for your next date night.',
);
export const directoryMeta = meta(
  '/games',
  'Two-Player Games Online for Couples',
  'Browse two-player games by type and time. Learn the rules, try an example and start a game together on one screen or from different places.',
  'pool',
);
export const guidesMeta = meta(
  '/guides',
  'Date Night Ideas and Game Guides for Couples',
  'Find a date idea for tonight, from a quick game on one phone to a long-distance adventure. Get conversation starters and games you can play together.',
  'together',
);
export const guideMeta = (guide: Guide) =>
  meta(guidePath(guide), guide.metaTitle, guide.description, guide.hero);
const topics: Partial<Record<GameId, string>> = {
  sprint: 'Online Drawing Game for Two',
  rush: 'Two-Player Word Game',
  signals: 'Co-op Space Puzzle',
  pool: 'Online Pool for Two',
  penalty: 'Two-Player Football Game',
  putt: 'Mini Golf for Two',
  forbidden: 'Word Guessing Game',
  quiz: '25 Questions for Two',
  scale: 'Couples Guessing Game',
  pixel: 'Draw Together Online',
  letters: 'Letters for Your Partner',
  remember: 'Couples Memory Prompts',
  ourstory: 'A Book of Your Relationship',
  adore: 'A Couples Writing Game',
  midnight: 'Deep Couples Questions',
  future: 'Future Questions for Couples',
  little: 'A Gratitude Game for Couples',
  finish: 'A Couples Writing Game',
  capsule: 'Messages to Your Future Selves',
  firsts: 'A Couples Conversation Game',
  bucket: 'Date Ideas to Pick Together',
  together: 'Play from Afar',
  world: 'Geography Guessing Game',
  inside: 'Picture Clues for Two',
  pong: 'Two-Player Cup Pong',
  gems: 'Match Three for Two',
  mystery: 'Guess the Cat',
  fruit: 'Co-op Fruit Merge Game',
  words: 'Two-Player Word Search',
  hoops: 'Online Basketball for Two',
  blocks: 'Two-Player Block Puzzle',
  bowling: 'Online Bowling for Two',
  cannon: 'Turn-Based Artillery Game',
  fleet: 'Two-Player Naval Strategy',
  curl: 'Online Curling for Two',
  express: 'Co-op Train Mystery',
  clash: 'Two-Player Strategy Game',
  truths: 'Questions for Couples',
  movie: 'Make a Movie Trailer Together',
  trail: 'Co-op Puzzle Adventure',
  manor: 'Solve a Mystery Together',
  tides: 'Treasure Hunt for Two',
  cup: 'Two-Player Mini Games',
  colour: 'Colour Guessing Game',
  flags: 'Relationship Scenarios',
  rank: 'Couples Ranking Game',
  comic: 'Make a Comic Together',
  island: 'Co-op Island Adventure',
  arch: 'Online Archery for Two',
  stars: 'Two-Player Puzzle',
  cafe: 'Co-op Cooking Game',
  auction: 'Bid on Date Ideas',
  sync: 'Word Association for Two',
  dive: 'Co-op Ocean Adventure',
  garden: 'Two-Player Garden Game',
  speed: 'Two-Player Racing Game',
  pet: 'Raise a Virtual Pet Together',
  show: 'Couples Conversation Starters',
  dig: 'Fossil Hunting for Two',
  house: 'Design a Home Together',
  dice: 'Two-Player Dice Game',
  story: 'Write a Story Together',
  scoop: 'Ice Cream Stacking Game',
  notes: 'Write Each Other a Message',
  date: 'Plan a Date Together',
  rather: 'Play Online as a Couple',
  likely: 'Two-Player Voting Game',
  dare: 'Online Game for Couples',
  know: 'Quick 8-Question Couples Quiz',
  draw: 'Two-Player Drawing Game',
};
export function gameMeta(id: GameId) {
  const g = info(id);
  const title = topics[id]
    ? g.title + ' – ' + topics[id]
    : g.category === 'Questions'
      ? g.title + ' for Couples'
      : 'Play ' + g.title + ' Online for Two';
  return meta(gamePath(id), title, gameTips(id).intro, id);
}
export const missingMeta: Metadata = { title: pageTitle('Page not found'), robots: 'noindex' };
