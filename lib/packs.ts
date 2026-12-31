import type { GameId } from './games';
import { likely, know, rather } from './prompts';

// The three original decks and their expansions are organised in blocks of ten.
// Keep IDs stable so a saved game, a mixed game and a themed game refer to the same card.
type Pack = { name: string; cards: number[] };
function pack(name: string, ...blocks: number[]): Pack {
  return { name, cards: blocks.flatMap((block) => Array.from({ length: 10 }, (_, i) => block * 10 + i)) };
}
const packs: Partial<Record<GameId, Pack[]>> = {
  rather: [
    pack('Just us', 0, 5, 12, 15),
    pack('Out & about', 2, 4, 6, 7),
    pack('What if?', 1, 3, 8, 11),
    pack('Fun & games', 9, 10, 13, 14),
  ],
  likely: [
    pack('Daily chaos', 0, 4, 11, 15),
    pack('Date nights', 2, 6, 8, 13),
    pack('Adventures', 1, 5, 9, 10),
    pack('Showtime', 3, 7, 12, 14),
  ],
  know: [
    pack('Us together', 1, 6, 11),
    pack('Days out', 0, 4, 5),
    pack('Little habits', 2, 7, 10),
    pack('Make-believe', 3, 8, 9),
  ],
};
export const packsFor = (id: GameId) => packs[id] ?? [];
export const getPack = (id: GameId, name: unknown) => packsFor(id).find((p) => p.name === name);
export const packCounts: Partial<Record<GameId, number>> = {
  rather: rather.length,
  likely: likely.length,
  know: know.length,
};
