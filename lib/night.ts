import { isUs } from './us-info';
import { usSummary } from './just-us';
import { roundCount } from './length';
import { check } from './common';
import type { GameId, Match, Room } from './games';

export type Lineup = { id: string; games: GameId[]; quick?: boolean };
export const playlists: (Lineup & { title: string; desc: string; tone: string })[] = [
  {
    id: 'allies',
    title: 'Rivals to Allies',
    games: ['penalty', 'balloon', 'sweep'],
    tone: 'meadow',
    desc: 'Face off in a penalty shootout, then team up to save six balloons at a time and clear three minefields.',
  },
  {
    id: 'club',
    title: '30-Minute Date',
    games: ['rush', 'darts', 'eights'],
    tone: 'peach',
    desc: 'Race to think of five words, take aim at 301 and finish with three hands of Crazy Eights.',
  },
  {
    id: 'arcade',
    title: 'Arcade Night',
    games: ['sprint', 'pool', 'fleet'],
    tone: 'lagoon',
    desc: 'Guess live drawings, play a rack of pool and track down each other’s hidden boats.',
  },
  {
    id: 'hour',
    title: 'One Hour Date',
    games: ['draw', 'express', 'quiz'],
    tone: 'sunset',
    desc: 'Warm up with a sketch, solve a mystery on the night train, then face off in a quiz about each other.',
  },
  {
    id: 'romance',
    title: 'Romantic Evening',
    games: ['know', 'notes', 'date'],
    tone: 'blush',
    desc: 'Find out what they remember, trade secret notes and plan your next date.',
  },
  {
    id: 'laugh',
    title: 'Make Me Laugh',
    games: ['emoji', 'draw', 'movie'],
    tone: 'gold',
    desc: 'Give silly clues, draw each other a mystery and make a film together.',
  },
  {
    id: 'rivals',
    title: 'Competitive Couple',
    games: ['curl', 'four', 'dice'],
    tone: 'sky',
    desc: 'Take to the ice, outsmart each other and finish with a roll of the dice.',
  },
  {
    id: 'closer',
    title: 'Getting Closer',
    games: ['rather', 'scale', 'show'],
    tone: 'mint',
    desc: 'Compare your choices, read each other’s minds and share a story from home.',
  },
  {
    id: 'create',
    title: 'Creative Date',
    games: ['pixel', 'story', 'colour'],
    tone: 'lilac',
    desc: 'Draw a creature, write a story and put your colour chemistry to the test.',
  },
];
export const listInfo = (id: string) => playlists.find((x) => x.id === id)!;
export function validateList(input: Lineup, valid: (id: unknown) => boolean): Lineup {
  check(
    input &&
      listInfo(input.id) &&
      Array.isArray(input.games) &&
      input.games.length === 3 &&
      new Set(input.games).size === 3 &&
      input.games.every(valid),
    'Pick three different games.',
  );
  return { id: input.id, games: input.games.slice(), ...(input.quick === true ? { quick: true } : {}) };
}
export type Result = { id: GameId; winner: number | null; detail: string };
export type Night = Lineup & { key?: string; index: number; results: (Result | null)[] };
export type Tally = { lastKey?: string; wins: number[]; draws: number; together: number; recent: Result[] };
export const blankTally = (): Tally => ({ wins: [0, 0], draws: 0, together: 0, recent: [] });
export const versus: GameId[] = [
  'world',
  'pong',
  'gems',
  'mystery',
  'words',
  'hoops',
  'blocks',
  'bowling',
  'gin',
  'cannon',
  'domino',
  'penalty',
  'darts',
  'rush',
  'checkers',
  'eights',
  'pool',
  'chess',
  'fleet',
  'arch',
  'bingo',
  'speed',
  'clash',
  'dig',
  'auction',
  'putt',
  'cup',
  'garden',
  'quiz',
  'tic',
  'four',
  'memory',
  'dots',
  'curl',
  'dice',
  'rps',
  'hunt',
  'truths',
  'tides',
  'bluff',
];
export function result(m: Match, rounds: number): Result {
  const id = m.id;
  rounds = roundCount(m, rounds);
  if (isUs(id)) return { id, winner: null, detail: usSummary(m) };
  if (versus.includes(id)) {
    if (id === 'darts')
      return { id, winner: m.winner, detail: 301 - m.points[0] + ' – ' + (301 - m.points[1]) + ' left' };
    if (id === 'checkers') return { id, winner: m.winner, detail: m.checkers?.reason || '' };
    if (id === 'chess') return { id, winner: m.winner, detail: m.chess?.reason || '' };
    const line = id === 'tic' || id === 'four';
    const [a, b] = m.points;
    return { id, winner: line ? m.winner : a === b ? -1 : Number(b > a), detail: line ? '' : a + ' – ' + b };
  }
  const creative: Partial<Record<GameId, string>> = {
    inside: m.score + ' / ' + (m.quick ? 14 : 28) + ' hearts',
    fruit: m.score + ' juice',
    sweep: m.score + ' / 9 stars',
    balloon: m.score + ' / 48 balloons',
    sprint: m.points[0] + m.points[1] + ' / 10 solved · ' + m.score + ' stars',
    dive: m.score + ' / ' + rounds * 3 + ' stars',
    signals: m.score + ' / 30 stars',
    manor: m.score + ' / 24 stars',
    comic: m.score + ' / 8 expressions',
    pet: m.score + ' / ' + rounds * 3 + ' hearts',
    trail: m.score + ' / ' + rounds * 3 + ' stars',
    cafe: m.score + ' hearts · ' + (m.cafe?.served ?? 0) + ' served',
    house: m.score + (m.quick ? ' / 20 hearts' : ' / 30 hearts'),
    express: m.score + ' / 24 stars',
    island: m.island?.ending?.title || 'Castaway Cove',
    movie: '3 films',
    pixel: '2 creations',
    story: rounds + ' lines',
    notes: '10 notes',
    show: rounds + ' stories',
    stars: m.score + ' moves',
    colour: Math.round(m.score / rounds) + '% match',
  };
  const max: Partial<Record<GameId, number>> = {
    emoji: m.quick ? rounds * 2 : rounds,
    scale: rounds * 3,
    forbidden: rounds * 3,
    rank: rounds * 4,
    picnic: 8,
    scoop: 8,
  };
  return { id, winner: null, detail: creative[id] ?? m.score + ' / ' + (max[id] ?? rounds) };
}
export function record(r: Room, m: Match, rounds: number) {
  const t = (r.tally ??= blankTally());
  const x = result(m, rounds);
  t.lastKey = m.key;
  if (x.winner === null) t.together++;
  else if (x.winner < 0) t.draws++;
  else t.wins[x.winner]++;
  t.recent = [x, ...t.recent.slice(0, 39)];
  if (r.night) r.night.results[r.night.index] = x;
}
export type Ending = 'endNotes' | 'endPlan';
export const isEnding = (action: string): action is Ending => action === 'endNotes' || action === 'endPlan';
export type Decision = 'again' | 'advance' | 'lobby' | Ending;
export type Proposal = { by: number; action: Decision };
