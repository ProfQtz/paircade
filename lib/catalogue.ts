import { isUs, usIds } from './us-info';
import { info, type GameId } from './games';
import { editions, variantInfo } from './length';
import { versus } from './night';

// Browsing order is independent of the registry used for room recovery and memories.
export const featured: GameId[] = [
  'sprint',
  'rush',
  'signals',
  'pool',
  'penalty',
  'putt',
  'forbidden',
  'quiz',
  'scale',
  'pixel',
];
export const openBoards: GameId[] = ['pong', 'gems', 'fruit', 'hoops', 'blocks', 'bowling', 'cannon'];
export const newest: GameId[] = [
  'world',
  'inside',
  'pong',
  'gems',
  'mystery',
  'fruit',
  'words',
  'hoops',
  'blocks',
  'bowling',
  'gin',
  'cannon',
];
export const catalogue: GameId[] = [
  ...featured,
  ...usIds,
  ...newest,
  'fleet',
  'curl',
  'balloon',
  'express',
  'clash',
  'eights',
  'darts',
  'four',
  'truths',
  'movie',
  'trail',
  'manor',
  'tides',
  'cup',
  'dare',
  'sweep',
  'colour',
  'flags',
  'rank',
  'chess',
  'comic',
  'island',
  'likely',
  'domino',
  'arch',
  'stars',
  'rather',
  'cafe',
  'auction',
  'sync',
  'checkers',
  'dive',
  'emoji',
  'garden',
  'speed',
  'bingo',
  'pet',
  'show',
  'dig',
  'house',
  'dice',
  'story',
  'dots',
  'scoop',
];
const families: GameId[][] = [
  ['sprint', 'draw'],
  ['quiz', 'know'],
];
export const modesFor = (id: GameId) => families.find((group) => group.includes(id)) ?? [id];
export const endings = ['notes', 'date'] as const;
export type Activity = (typeof endings)[number];
const alphabetical = (ids: readonly GameId[]) =>
  ids.map(info).sort((a, b) => a.title.localeCompare(b.title, 'en'));
export const swapGroups = [
  { title: 'Games', items: alphabetical(catalogue.filter((id) => !isUs(id))) },
  { title: 'Just Us', items: alphabetical(usIds) },
  { title: 'Short modes', items: alphabetical(families.flatMap((group) => group.slice(1))) },
  { title: 'Date activities', items: alphabetical(endings) },
];

const teamGames = [
  'inside',
  'fruit',
  'sweep',
  'balloon',
  'comic',
  'house',
  'scoop',
  'forbidden',
  'movie',
  'colour',
  'pixel',
  'stars',
  'rank',
  'story',
  'scale',
  'sync',
  'emoji',
  'draw',
  'know',
];
export const defaults = { quick: false, duel: false, taps: false, query: '' };
export type Criteria = typeof defaults;
// Optional text, e.g. a reason for a flag, never prevents a tap-only game.
const needsText: GameId[] = [
  ...usIds.filter((id) => id !== 'bucket'),
  'inside',
  'rush',
  'sprint',
  'forbidden',
  'colour',
  'movie',
  'notes',
  'truths',
  'scale',
  'sync',
];
const searchable = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
export function matches(
  g: Pick<ReturnType<typeof info>, 'id' | 'title'> & { min: number },
  criteria: Criteria,
) {
  const aliases: Partial<Record<GameId, string>> = {
    world: ' geography travel map location pin city postcard landmarks',
    inside: ' clue pictures secret word association scrapbook',
    pong: ' cup pong toss table',
    gems: ' match three match 3 swap stones jewels',
    mystery: ' guess who animal cats deduction yes no',
    fruit: ' fruit drop melon merge puzzle',
    words: ' word hunt letter grid swipe trace spelling',
    hoops: ' basketball shoot dunk',
    blocks: ' block puzzle lines shapes',
    bowling: ' ten pin strike alley',
    gin: ' card game runs cards',
    cannon: ' artillery tanks battle wind',
    penalty: ' football soccer penalties goalkeeper goal keeper shootout',
    balloon: ' guess the word secret phrase letters word game',
    domino: ' dominos double six draw tiles',
    sweep: ' mines flags puzzle mine sweeper',
    rush: ' categories word game letter race stop',
    checkers: ' draughts drafts',
    eights: ' card game wild cards 8s',
    darts: ' pub game bullseye',
    sprint: ' drawing draw guess sketch live doodle',
    draw: ' drawing draw guess sketch sprint easy',
    know: ' couples quiz show short',
    pool: ' billiards',
    fleet: ' naval sea battle ships',
    chess: ' checkmate',
  };
  const title = searchable(
    g.title +
      (aliases[g.id] ?? '') +
      (isUs(g.id) || g.id === 'notes' ? ' just us' : '') +
      (g.id === 'letters' ? ' letters mail' : ''),
  );

  const query = searchable(criteria.query);
  return (
    (!criteria.quick || g.min <= 5) &&
    (!criteria.duel || versus.includes(g.id)) &&
    (!criteria.taps || !needsText.includes(g.id)) &&
    (!criteria.query.trim() || (query ? title.includes(query) : g.title.includes(criteria.query.trim())))
  );
}

export const isFavourite = (id: GameId, saved: string[]) => modesFor(id).some((mode) => saved.includes(mode));

export function toggleFavourite(id: GameId, saved: string[]) {
  const family = modesFor(id);
  return isFavourite(id, saved)
    ? saved.filter((item) => !family.some((mode) => mode === item))
    : [...saved, id];
}

export function browse(category: string, criteria: Criteria = defaults, faves: string[] = []) {
  const pool: GameId[] = category === 'Just Us' ? [...usIds, 'notes'] : catalogue;
  return pool.flatMap((parent) => {
    // A single mode must satisfy every constraint. Show its own time, title and launch action.
    const group = modesFor(parent);
    const launch = (id: GameId) => variantInfo(info(id), category !== 'Long games');
    const eligible = group.filter((id) => {
      const g = launch(id);
      return (
        (category === 'All games' ||
          category === g.category ||
          (category === 'Just Us' && id === 'notes') ||
          (category === 'New modes' && !!editions[id]) ||
          (category === 'Top 10' && featured.includes(parent)) ||
          (category === 'Long games' && g.min >= 20) ||
          (category === 'New games' && (newest.includes(id) || isUs(id))) ||
          (category === 'Co-op' && teamGames.includes(id)) ||
          (category === 'Favourites' && isFavourite(id, faves))) &&
        matches(g, criteria)
      );
    });
    const preferred =
      category === 'Favourites' && !criteria.query ? eligible.find((id) => faves.includes(id)) : undefined;
    const selected = preferred ?? eligible[0];
    return selected ? [launch(selected)] : [];
  });
}
