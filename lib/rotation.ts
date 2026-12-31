import { usIds, isUs, cardsPerRound } from './us-info';
import type { GameId, Match } from './games';
import { shuffled } from './common';

// Only stable, numeric content IDs. Keep the two players' merged history inside the room.
export const rotatingGames = [
  ...usIds,
  'rather',
  'likely',
  'know',
  'quiz',
  'draw',
  'sync',
  'dare',
  'rank',
  'notes',
  'flags',
  'show',
  'movie',
  'forbidden',
  'scale',
  'emoji',
  'story',
  'date',
  'truths',
  'pixel',
  'sprint',
  'rush',
  'balloon',
  'comic',
  'inside',
  'world',
  'words',
  'auction',
  'bingo',
  'house',
  'cup',
] as const satisfies readonly GameId[];
export type Recent = Partial<Record<GameId, number[]>>;
const maxCards = 512;
const uniqueLast = (values: number[]) => [...new Set(values.reverse())].slice(0, maxCards).reverse();

export function cleanRecent(raw: unknown): Recent {
  const out: Recent = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const id of rotatingGames) {
    const list = (raw as Recent)[id];
    if (!Array.isArray(list)) continue;
    const safe = list.slice(-maxCards).filter((i) => Number.isInteger(i) && i >= 0 && i < 5000);
    if (safe.length) out[id] = uniqueLast(safe);
  }
  return out;
}

export function remember(history: Recent, id: GameId, played: number[]): Recent {
  if (!played.length) return history;
  return { ...history, [id]: uniqueLast([...(history[id] ?? []), ...played]) };
}

// Interleave newest-first so a long history on one phone doesn't bury last night's game on the other.
export function mergeRecent(host: Recent = {}, guest: Recent = {}): Recent {
  const out: Recent = {};
  for (const id of rotatingGames) {
    const a = host[id] ?? [],
      b = guest[id] ?? [];
    const ids = new Set<number>();
    for (let i = 1; i <= Math.max(a.length, b.length); i++) {
      if (i <= a.length) ids.add(a[a.length - i]);
      if (i <= b.length) ids.add(b[b.length - i]);
    }
    if (ids.size) out[id] = [...ids].slice(0, maxCards).reverse();
  }
  return out;
}

// Finish unseen cards first. At the end of a deck, mix the oldest cards back in,
// keeping at least the last deal out of circulation whenever the pool permits.
export function fresh(pool: number[], count: number, prior: number[]) {
  const available = new Set(pool);
  const used = [...new Set(prior.filter((i) => available.has(i)))];
  for (const i of used) available.delete(i);
  const next = shuffled([...available]).slice(0, count);
  if (next.length === count) return next;
  const need = count - next.length;
  const window = Math.max(
    need,
    Math.min(used.length - count, Math.max(count * 2, Math.ceil(pool.length / 4))),
  );
  return next.concat(shuffled(used.slice(0, window)).slice(0, need));
}
export function freshIndices(length: number, n: number, prior: number[], base = 0) {
  return fresh(
    Array.from({ length }, (_, i) => base + i),
    n,
    prior,
  );
}

// Stage and twist indices are local to their own sub-decks in saved matches.
export function cardIds(id: GameId, order: number[]) {
  if (id === 'date') return order.map((v, i) => 1000 * Math.floor(i / 4) + v);
  if (id === 'story') return order.map((v, i) => (i === 0 ? v : 1000 + v));
  return order;
}

// Never send a hidden answer or the rest of the deal to a player. Secret rounds
// count only once both players can see the result. Unplayed rounds stay fresh.
export function shown(m: Match): number[] {
  const through = m.round + 1;
  const done = m.round + Number(m.revealed || m.finished);
  if (isUs(m.id)) return m.order.slice(0, through * cardsPerRound(m.id));
  switch (m.id) {
    case 'rather':
    case 'likely':
    case 'know':
    case 'quiz':
    case 'sync':
    case 'rank':
    case 'notes':
    case 'flags':
    case 'show':
    case 'scale':
    case 'truths':
      return m.order.slice(0, through);
    case 'dare':
      return m.dare?.seen.slice() ?? [];
    case 'date':
      return cardIds(m.id, m.order.slice(0, through * 4));
    case 'story':
      return [
        ...new Set([
          ...cardIds(m.id, m.order.slice(0, through + 1)),
          ...(m.storyChoices ?? []).map((i) => 1000 + i),
        ]),
      ];
    case 'comic':
      return m.order.slice(0, 1);
    case 'inside':
      return m.order.slice(0, through * 9);
    case 'bingo':
      return m.order.slice(0, m.round >= 12 ? 32 : 16);
    case 'cup':
      return m.order.slice(
        0,
        Math.floor(m.round / 5) * 2 + 1 + Number(m.round % 5 > 2 || (m.round % 5 === 2 && m.revealed)),
      );
    case 'auction':
      return m.order.slice(0, through * 3);
    case 'pixel':
      return m.order.slice(0, done).concat(m.order.slice(2, 2 + done));
    case 'sprint':
    case 'balloon':
      return m.order.slice(0, done * 3);
    case 'rush':
      return m.order.slice(0, done * 6);
    case 'draw':
    case 'forbidden':
    case 'movie':
    case 'emoji':
    case 'house':
    case 'world':
    case 'words':
      return m.order.slice(0, done);
    default:
      return [];
  }
}
