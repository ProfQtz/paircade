import { catalogue, endings, modesFor } from './catalogue';
import { info, type GameId } from './games';
import { playlists } from './night';

// The registry also contains retired games for loading past dates. Only promote
// titles a visitor can still choose, including the individual short modes.
export const playable = [...catalogue.flatMap(modesFor), ...endings];
export type Playable = (typeof playable)[number];

export function slugify(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
export const gameSlug = (id: GameId) => slugify(info(id).title);
export const gamePath = (id: GameId) => '/games/' + gameSlug(id);
export const gameAt = (slug: string) => playable.find((id) => gameSlug(id) === slug);
export const launchPath = (id: GameId, full = false) => '/#play=' + id + (full ? '&mode=full' : '');
export const playlistPath = (id: string) => '/#playlist=' + id;

export function readLaunch(hash: string) {
  const args = new URLSearchParams(hash.replace(/^#/, ''));
  const game = playable.find((id) => id === args.get('play'));
  const playlist = playlists.find((list) => list.id === args.get('playlist'));
  if (game) return { game, full: args.get('mode') === 'full' };
  if (playlist) return { playlist };
  return null;
}
