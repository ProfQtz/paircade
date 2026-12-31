function game<const T extends string>(
  id: T,
  title: string,
  min: number,
  rounds: number,
  unit: string,
  rules: string,
) {
  return { id, title, min, rounds, unit, rules, category: 'Just Us' as const };
}
export const usGames = [
  game(
    'letters',
    'Open When…',
    12,
    3,
    'Letter',
    'Write three letters for different moments in your partner’s life. Choose an occasion or invent one, then seal your letter. After the third exchange, your partner’s letters save to Memories in this browser. Open them whenever you’re ready.',
  ),
  game(
    'remember',
    'Remember When',
    12,
    4,
    'Memory',
    'Take turns picking a moment or naming your own. Each describe that same moment in secret, then compare the little details you remember.',
  ),
  game(
    'ourstory',
    'Our Story',
    20,
    6,
    'Chapter',
    'Name your book together. Write your own side of six chapters, from your first spark to the next adventure. Turn the pages together and keep the book in Memories.',
  ),
  game(
    'adore',
    'Things I Love About You',
    8,
    5,
    'Note',
    'Choose a little stamp and tell your partner what makes them special. Exchange five surprise notes and save your collection.',
  ),
  game(
    'midnight',
    'Midnight Conversations',
    18,
    6,
    'Question',
    'Start with a warm-up, get a little closer and go deeper together. Take as long as you like. Either of you can skip a question and keep both answers private.',
  ),
  game(
    'future',
    'Our Future',
    10,
    3,
    'Year',
    'Travel one, five and ten years ahead. Leave a postcard from each future and compare the lives you picture together.',
  ),
  game(
    'little',
    'Little Things',
    8,
    5,
    'Thank you',
    'Notice an everyday kindness, thank your partner and add a little way you’d like to return the favour. Open your thank-you notes together.',
  ),
  game(
    'finish',
    'Unfinished Sentences',
    6,
    6,
    'Line',
    'Finish the same sentence privately. Reveal both endings side by side, then collect your favourite lines.',
  ),
  game(
    'capsule',
    'Time Capsule',
    8,
    1,
    'Capsule',
    'Pick a future date and each leave a message and prediction. The capsule unlocks at midnight UTC on that date. Keep this browser’s Memories to open it later.',
  ),
  game(
    'firsts',
    'First Impressions',
    10,
    4,
    'First',
    'Remember the beginning. Write what you thought back then and what you see now, then reveal both perspectives.',
  ),
  game(
    'bucket',
    'Our Bucket List',
    7,
    5,
    'Page',
    'Browse 30 ideas, six at a time. Each secretly pick as many as you like. Only mutual picks appear on your shared list.',
  ),
  game(
    'together',
    'If We Were Together Right Now',
    8,
    4,
    'Scene',
    'Imagine you could close the distance tonight. Choose a mood and describe each scene in secret. See where your imaginations take you.',
  ),
] as const;
export type UsId = (typeof usGames)[number]['id'];
export const usIds = usGames.map((g) => g.id);
export const isUs = (id: string): id is UsId => usIds.some((x) => x === id);
export const usInfo = (id: string) => usGames.find((g) => g.id === id);
export const cardsPerRound = (id: string) => (id === 'bucket' ? 6 : id === 'letters' ? 4 : 1);
export const stamps = ['A little heart', 'A lucky star', 'A wildflower', 'A love letter'];
export const settings = ['Cosy', 'Romantic', 'Playful', 'Adventurous', 'Surprise me'];
export const usLimit = 500;
export type Envelope = { from: number; label: string; body: string; day?: string };
export type UsPage = {
  heading: string;
  prompt: string;
  lines?: string[];
  matches?: string[];
  letters?: Envelope[];
  skipped?: boolean;
};
export type UsState = {
  pages: UsPage[];
  heading: string;
  setup?: 'moment' | 'book' | 'day';
  title?: string;
  day?: string;
};
export type UsSetup = { type: 'usSetup'; value: string };
export const dateCode = (t: number) => new Date(t).toISOString().slice(0, 10);
export const dayText = (day: string) =>
  new Date(day + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
export function realDay(day: unknown): day is string {
  if (typeof day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(day)) return false;
  const t = Date.parse(day + 'T00:00:00Z');
  return Number.isFinite(t) && dateCode(t) === day;
}
export function futureDay(day: unknown, now = Date.now()) {
  return realDay(day) && day > dateCode(now) && day <= dateCode(now + 3652 * 86400000);
}
