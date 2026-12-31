import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { deferred } from '../app/deferred';
import { boardFor } from '../app/game-views';
import { Play } from '../app/play';
import { makeRoom, makePlayer, view } from '../lib/games';
import { playable } from '../lib/play-links';

test('A failed preview download can be retried, and overlapping requests reuse one download', async () => {
  let attempts = 0;
  const code = deferred(async () => {
    if (++attempts === 1) throw new Error('Simulated connection loss');
    return { text: 'Ready' };
  });
  const render = () =>
    renderToStaticMarkup(createElement(code.Ready, { subject: 'game', children: (module) => module.text }));
  assert.match(render(), /Loading game/);
  assert.equal(attempts, 0);
  await Promise.all([code.preload(), code.preload()]);
  assert.equal(attempts, 1);
  await Promise.all([code.preload(), code.preload()]);
  await code.preload();
  assert.equal(attempts, 2);
  assert.equal(render(), 'Ready');
});

test('Every playable game renders its score and opening board after warming the selected view', async () => {
  const players = [makePlayer('Mira', 0, 0), makePlayer('Bea', 1, 1)];
  const loaded = new Set();
  for (const id of playable) {
    const board = boardFor(id);
    if (board) {
      const module = await board.preload();
      assert(module && typeof module.Game === 'function' && typeof module.Score === 'function', id);
      loaded.add(module);
    }
    const game = makeRoom('GAME', players, id);
    for (const seat of [0, 1]) {
      const room = view(game, seat);
      const html = renderToStaticMarkup(
        createElement(Play, { room, m: room.match!, seat, local: false, busy: false, send() {} }),
      );
      assert(html.includes('class="play panel ' + id), id);
      assert(html.includes('class="matchBody"') && html.includes('class="matchTop"'), id);
      assert(!html.includes('Loading game'), id);
    }
  }
  // The 44 distinct boards and two collections, Arcade and Party, are loaded independently.
  assert.equal(loaded.size, 46);
});

test('The on-demand gallery still renders saved drawings and offers their postcard download', async () => {
  const { Gallery } = await import('../app/memory-gallery');
  const drawing = {
    game: 'draw',
    id: 'test-drawing',
    title: 'First sketch',
    when: Date.now(),
    kind: 'art',
    subtitle: 'My sketch',
    players: [makePlayer('Mira', 0, 0), makePlayer('Bea', 1, 1)],
    favourite: false,
    caption: '',
    blocks: [],
    drawing: [{ points: [10, 10, 120, 45], ink: 0, size: 2 }],
  } satisfies import('../lib/keepsake').Keepsake;
  const props = {
    cards: [drawing],
    select() {},
    async update() {},
    async remove() {},
    close() {},
  };
  assert.match(renderToStaticMarkup(createElement(Gallery, props)), /Saved drawing/);
  const html = renderToStaticMarkup(createElement(Gallery, { ...props, current: drawing }));
  assert.match(html, /First sketch/);
  assert.match(html, /Make postcard/);
});
