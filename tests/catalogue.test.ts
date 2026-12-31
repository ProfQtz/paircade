import { usIds } from '../lib/us-info';
import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import {
  browse,
  catalogue,
  defaults,
  endings,
  featured,
  isFavourite,
  modesFor,
  swapGroups,
  toggleFavourite,
  type Criteria,
} from '../lib/catalogue';
import { games, info, type GameId } from '../lib/games';
import { playlists, versus } from '../lib/night';

const ids = (category = 'All games', filters: Partial<Criteria> = {}, saved: string[] = []) =>
  browse(category, { ...defaults, ...filters }, saved).map((g) => g.id);
const archived: GameId[] = ['tic', 'rps', 'picnic', 'memory', 'bluff', 'hunt'];

test('catalogue has 78 unique cards led by ten editorial picks', () => {
  assert.equal(catalogue.length, 78);
  assert.equal(new Set(catalogue.flatMap(modesFor)).size, 80);
  assert.deepEqual(ids(), catalogue);
  assert.deepEqual(ids('Top 10'), [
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
  ]);
  assert.deepEqual(catalogue.slice(0, 10), featured);
  assert.equal(ids('Long games').length, 26);
  assert.deepEqual(ids('Just Us'), [...usIds, 'notes']);
  assert.deepEqual(ids('New games'), [
    ...usIds,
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
  ]);
});

test('all nine playlists remain selectable, with alternate modes and date activities grouped separately', () => {
  const choices = swapGroups.flatMap((g) => g.items.map((x) => x.id));
  assert.deepEqual(
    swapGroups.map((g) => g.items.length),
    [66, 12, 2, 2],
  );
  assert.equal(new Set(choices).size, 82);
  assert.deepEqual(new Set(choices), new Set([...catalogue.flatMap(modesFor), ...endings]));
  assert.equal(playlists.length, 9);
  for (const list of playlists) for (const id of list.games) assert.ok(choices.includes(id), list.title);
  assert.deepEqual(new Set(games.map((g) => g.id)), new Set([...choices, ...archived]));
  for (const id of archived) {
    assert.deepEqual(ids('All games', { query: info(id).title }), []);
    assert.deepEqual(ids('Favourites', {}, [id]), []);
    assert.ok(existsSync('public/art/' + id + '.webp'));
  }
});

test('filtering uses one playable mode per card and can find either name', () => {
  for (const id of [...catalogue, 'know', 'draw'] as GameId[]) {
    assert.ok(ids('All games', { query: info(id).title }).includes(id), info(id).title);
  }
  assert.deepEqual(ids('All games', { query: 'draw and guess' }), ['draw']);
  assert.deepEqual(ids('Co-op', { query: 'Couples Quiz Show' }), ['know']);
  assert.deepEqual(ids('All games', { query: 'do you know me', duel: true }), []);
  assert.deepEqual(ids('Long games', { query: 'do you know me' }), []);
  assert.deepEqual(ids('Top 10', { taps: true, query: 'sketch sprint' }), ['draw']);
  assert.ok(browse('All games', { ...defaults, quick: true }).every((game) => game.min <= 5));
  assert.ok(ids('All games', { duel: true }).every((id) => versus.includes(id)));
});

test('saved variants keep their launch preference and unliking clears only the paired modes', () => {
  const saved = ['tic', 'draw', 'know', 'quiz', 'notes', 'putt'];
  assert.ok(isFavourite('sprint', saved));
  assert.deepEqual(ids('Favourites', {}, saved), ['draw', 'putt', 'quiz']);
  assert.deepEqual(toggleFavourite('know', saved), ['tic', 'draw', 'notes', 'putt']);
  assert.deepEqual(toggleFavourite('sprint', saved), ['tic', 'know', 'quiz', 'notes', 'putt']);
  assert.deepEqual(toggleFavourite('draw', []), ['draw']);
});
