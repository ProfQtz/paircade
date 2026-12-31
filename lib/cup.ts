import { freshIndices } from './rotation';
import { roundCount } from './length';
import type { GameId, Match } from './games';
import { check, shuffled } from './common';

export const cupEvents = [
  'Postcard puzzle',
  'Secret stopwatch',
  'Love letters',
  'Shooting stars',
  'Heart count',
];
export const cupGame = {
  id: 'cup',
  title: 'Couples Cup',
  category: 'Classics',
  min: 20,
  rounds: 20,
  rules:
    'Play five different events over four laps. Each lap gets trickier. Have a go in private, then compare results. Win an event for two points or tie for one each. Only the stopwatch, star trail and heart count use a timer. You can start each challenge when you’re ready.',
} as const;
const covers: GameId[] = [
  'cafe',
  'house',
  'island',
  'garden',
  'quiz',
  'putt',
  'express',
  'curl',
  'picnic',
  'tides',
  'notes',
  'movie',
  'draw',
  'scoop',
  'show',
  'flags',
];
// Four difficulty bands. Each pair is drawn from a single bag of letter tiles.
const pairs = [
  ['ROSE', 'Flower with thorns', 'VASE', 'Where the bouquet goes'],
  ['FILM', 'Big screen story', 'SEAT', 'A place in the front row'],
  ['CAKE', 'Frosted birthday treat', 'FORK', 'Pronged utensil'],
  ['RAIN', 'Reason for an umbrella', 'BOOT', 'One half of a waterproof pair'],
  ['DATE', 'Evening for two', 'KISS', 'A peck on the cheek'],
  ['POOL', 'Place to swim', 'DIVE', 'Jump in head first'],
  ['BELL', 'It rings on a bike', 'RIDE', 'A trip on two wheels'],
  ['STAR', 'Twinkle in the sky', 'MOON', 'It can be full or new'],
  ['BEACH', 'Sandy spot', 'SHELL', 'An empty crab home'],
  ['TRAIN', 'It runs on rails', 'TRACK', 'A path of rails'],
  ['DANCE', 'Move to a beat', 'SHOES', 'They go on your feet'],
  ['TOAST', 'Bread with a crunch', 'HONEY', 'Bees make it'],
  ['STAGE', 'Where the actors stand', 'DRAMA', 'Play with a serious plot'],
  ['PIZZA', 'Cheesy circle', 'SLICE', 'One triangle of it'],
  ['SMILE', 'Show your teeth', 'PHOTO', 'A camera captures it'],
  ['RIVER', 'Water flowing to the sea', 'CANOE', 'Boat you paddle'],
  ['PICNIC', 'Outdoor meal', 'BASKET', 'Woven carrier'],
  ['COFFEE', 'An espresso is one', 'MUFFIN', 'Cake in a paper case'],
  ['TICKET', 'Admit one', 'CINEMA', 'Place with a big screen'],
  ['FLOWER', 'A single bloom', 'GARDEN', 'A place to grow it'],
  ['SUNSET', 'Evening sky show', 'ORANGE', 'Colour named for a fruit'],
  ['PLANET', 'World orbiting a star', 'SATURN', 'The one famous for rings'],
  ['PUZZLE', 'Something to solve', 'PIECES', 'Parts of a jigsaw'],
  ['WINTER', 'Coldest season', 'MITTEN', 'A glove with no fingers'],
  ['BLANKET', 'A layer of warmth', 'CUSHION', 'A soft square for the sofa'],
  ['POSTBOX', 'Where a letter goes in', 'POSTMAN', 'He brings the mail'],
  ['LANTERN', 'Lamp with a handle', 'CAMPING', 'Sleeping under canvas'],
  ['SUNRISE', 'Start of daylight', 'MORNING', 'Time before noon'],
  ['HOLIDAY', 'A break from work', 'LUGGAGE', 'Bags for the trip'],
  ['CUPCAKE', 'Small frosted treat', 'SPRINKLES', 'Tiny sugar decorations'],
  ['POPCORN', 'Cinema snack', 'TRAILER', 'A peek at the next film'],
  ['BALLOON', 'Floating party decoration', 'CANDLES', 'Blow them out on your birthday'],
];
export type CupTrial =
  | { kind: 'puzzle'; art: string; cols: number; rows: number; tiles: number[] }
  | { kind: 'clock'; target: number }
  | { kind: 'words'; bag: string[]; clues: string[]; lengths: number[] }
  | { kind: 'stars'; path: number[] }
  | { kind: 'hearts'; icons: number[]; cols: number };
export type CupState = {
  trial: CupTrial;
  log: { winner: number; comeback?: boolean; scores: string[]; solution: string }[];
};
const indices = (n: number) => Array.from({ length: n }, (_, i) => i);
export const lapOf = (round: number) => Math.floor(round / 5);
export function cupOrder(prior: number[]) {
  const decks = freshIndices(covers.length, 4, prior, pairs.length);
  return indices(4).flatMap((i) => [decks[i], freshIndices(8, 1, prior, i * 8)[0]]);
}
function words(m: Match) {
  return pairs[m.order[2 * lapOf(m.round) + 1]];
}
function makeTrial(m: Match): CupTrial {
  const lap = lapOf(m.round);
  switch (m.round % 5) {
    case 0: {
      const cols = [3, 4, 4, 5][lap],
        rows = [2, 2, 3, 3][lap];
      // A single cycle gives each player a board with no correct squares at the start.
      const cycle = shuffled(indices(cols * rows)),
        tiles = cycle.slice();
      cycle.forEach((slot, i) => (tiles[slot] = cycle[(i + 1) % cycle.length]));
      return { kind: 'puzzle', cols, rows, tiles, art: covers[m.order[lap * 2] - pairs.length] };
    }
    case 1:
      return { kind: 'clock', target: 5000 + lap * 2000 + Math.floor(Math.random() * 4) * 500 };
    case 2: {
      const [a, c, b, d] = words(m);
      return {
        kind: 'words',
        bag: shuffled((a + b).split('')),
        clues: [c, d],
        lengths: [a.length, b.length],
      };
    }
    case 3:
      return { kind: 'stars', path: shuffled(indices(9)).slice(0, 5 + lap) };
    default: {
      const cols = 6 + lap,
        total = cols * (cols - 1);
      const hearts = Math.floor(total * (0.26 + 0.29 * Math.random()));
      return {
        kind: 'hearts',
        cols,
        icons: shuffled(indices(total).map((i) => (i < hearts ? 0 : 1 + (i % 3)))),
      };
    }
  }
}
export function prepareCup(m: Match) {
  m.cup = { trial: makeTrial(m), log: m.cup?.log ?? [] };
}
export function swapTiles(initial: number[], moves: number[]) {
  const tiles = initial.slice();
  for (let i = 0; i < moves.length; i += 2) {
    const a = moves[i],
      b = moves[i + 1];
    check(b !== undefined && a !== b && a < tiles.length && b < tiles.length);
    [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
  }
  return tiles;
}
export const swapLimit = (n: number) => n + 2;
export function aligned(items: number[]) {
  return items.filter((v, i) => i === v).length;
}
function trialScore(m: Match, value: string) {
  check(typeof value === 'string' && value.length <= 140);
  let a: number[] = [];
  try {
    a = JSON.parse(value);
  } catch {
    check(false, 'Try that event again.');
  }
  check(Array.isArray(a) && a.length > 0 && a.every((i) => Number.isInteger(i) && i >= 0));
  const t = m.cup!.trial;
  switch (t.kind) {
    case 'puzzle': {
      const n = t.tiles.length;
      check(a.length <= swapLimit(n) * 2);
      const placed = aligned(swapTiles(t.tiles, a)),
        swaps = a.length / 2;
      return {
        rank: placed * (swapLimit(n) + 1) - swaps,
        score: placed + ' / ' + n + ' placed · ' + swaps + (swaps === 1 ? ' swap' : ' swaps'),
        solution: 'Every piece in place',
      };
    }
    case 'clock': {
      check(a.length === 1 && a[0] <= 20000);
      return {
        rank: -Math.abs(a[0] - t.target),
        score: (a[0] / 1000).toFixed(3) + ' s',
        solution: 'Target · ' + t.target / 1000 + ' seconds',
      };
    }
    case 'words': {
      check(a.length <= t.bag.length && new Set(a).size === a.length && a.every((i) => i < t.bag.length));
      const [first, , second] = words(m),
        answer = first + second,
        correct = a.filter((v, i) => t.bag[v] === answer[i]).length;
      return {
        rank: correct,
        score: correct + ' / ' + answer.length + ' letters',
        solution: first + ' + ' + second,
      };
    }
    case 'stars': {
      check(a.length <= t.path.length && a.every((i) => i < 9) && new Set(a).size === a.length);
      const correct = a.filter((v, i) => v === t.path[i]).length;
      return {
        rank: correct,
        score: correct + ' / ' + t.path.length + ' in order',
        solution: t.path.map((v) => v + 1).join(' → '),
      };
    }
    case 'hearts': {
      check(a.length === 1 && a[0] <= t.icons.length);
      const n = t.icons.filter((v) => v === 0).length;
      return { rank: -Math.abs(n - a[0]), score: a[0] + ' guessed', solution: 'There were ' + n + ' hearts' };
    }
  }
}
export function answerCup(m: Match, seat: number, value: string) {
  check(m.answers[seat] === null);
  const mine = trialScore(m, value);
  m.answers[seat] = value;
  const other = m.answers[1 - seat];
  if (other === null) return;
  const theirs = trialScore(m, other);
  const winner = mine.rank === theirs.rank ? -1 : mine.rank > theirs.rank ? seat : 1 - seat;
  const scores = seat === 0 ? [mine.score, theirs.score] : [theirs.score, mine.score];
  const previous = m.cup!.log[m.round - cupEvents.length];
  const comeback = !!m.quick && winner >= 0 && previous?.winner === 1 - winner;
  m.cup!.log.push({ winner, ...(comeback ? { comeback: true } : {}), scores, solution: mine.solution });
  m.revealed = true;
  for (let i = 0; i < 2; i++) m.points[i] += winner < 0 ? 1 : winner === i ? 2 : 0;
  if (comeback) m.points[winner]++;
  if (m.round + 1 === roundCount(m))
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}
export function cupTotals(cup: CupState) {
  return cupEvents.map((event, i) => {
    const points = [0, 0];
    cup.log.forEach(({ winner, comeback }, round) => {
      if (round % cupEvents.length === i)
        points.forEach((p, k) => (points[k] = p + (winner < 0 ? 1 : winner === k ? (comeback ? 3 : 2) : 0)));
    });
    return { event, points };
  });
}
