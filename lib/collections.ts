import type { GameId } from './games';
import { funny } from './rounds-funny';
import { party } from './rounds-party';
import { quizRounds } from './rounds-quiz';
import { talk } from './rounds-talk';

export type PromptSection = { heading: string; hint: string; cards: readonly string[] };
export type Collection = {
  slug: string;
  title: string;
  short: string;
  description: string;
  intro: string;
  how: string;
  game: GameId;
  sections: readonly PromptSection[];
  faq: readonly { question: string; answer: string }[];
};
const [deep, first, distance] = talk;
const [likely, dare, flags] = party;
const [know, choices] = quizRounds;
export const themes: { title: string; description: string; items: Collection[] }[] = [
  {
    title: 'Start with a laugh',
    description: 'Choose a ridiculous dilemma, nominate each other or give your best performance in a dare.',
    items: [funny, likely, dare],
  },
  {
    title: 'Get to know each other',
    description:
      'Start with stories from before you met. On a quiet night, try one of the deeper questions and give it time.',
    items: [first, know, deep],
  },
  {
    title: 'Compare your answers',
    description:
      'Plan a date from your shared favourites, debate a tricky situation or see what your partner misses most between visits.',
    items: [choices, flags, distance],
  },
];
export const collections: readonly Collection[] = themes.flatMap((t) => t.items);
export const featuredCollections: readonly Collection[] = [funny, deep, know];
export const collectionPath = (item: Collection) => '/couples/' + item.slug;
export const collectionAt = (slug: string) => collections.find((c) => c.slug === slug);
export const collectionFor = (id: GameId) => collections.find((c) => c.game === id);
export const countCards = (item: Collection) =>
  item.sections.reduce((sum, part) => sum + part.cards.length, 0);
export const totalCards = collections.reduce((sum, c) => sum + countCards(c), 0);
export const collectionHeading = totalCards + ' Questions, Dares and Dilemmas for Couples';
const complementary: Partial<Record<GameId, Collection[]>> = {
  rather: [choices, likely, flags],
  likely: [know, funny, dare],
  dare: [funny, likely, distance],
  show: [choices, funny, deep],
  know: [likely, first, deep],
  midnight: [distance, know, flags],
  quiz: [funny, first, know],
  flags: [deep, likely, choices],
  together: [deep, dare, know],
};
export const relatedCollections = (id: GameId) => complementary[id] ?? [];
export function collectionsForGuide(slug: string) {
  switch (slug) {
    case 'games-to-play-over-text':
    case 'facetime-games-for-couples':
    case 'long-distance-games':
      return [distance, know, funny];
    case 'indoor-date-night-ideas':
    case 'creative-virtual-date-ideas':
    case 'virtual-date-night-ideas':
      return [dare, choices, likely];
    case 'romantic-games-for-couples':
      return [deep, distance, know];
    case 'games-for-new-couples':
    case 'questions-for-couples':
      return [deep, first, flags];
    case 'online-board-games-for-two':
    case 'two-player-browser-games':
    case 'co-op-games-for-two':
      return [know, choices, flags];
    case 'five-minute-games-for-couples':
      return [choices, likely, first];
    default:
      return [likely, funny, dare];
  }
}
