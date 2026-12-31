import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Play } from '../app/play';
import { usIds, dateCode } from '../lib/us-info';
import { makePlayer, makeRoom, act, view, type Room } from '../lib/games';
import { existsSync } from 'node:fs';

const players = [makePlayer('Mira', 0, 0), makePlayer('Bea', 1, 1)];
function screen(raw: Room, seat: number) {
  const room = view(raw, seat);
  return renderToStaticMarkup(
    createElement(Play, { room, m: room.match!, local: false, seat, send() {}, busy: false }),
  );
}
test('Each Just Us game renders a distinct playable two-seat opening, with artwork and no score', () => {
  for (const id of usIds) {
    assert(existsSync('public/art/' + id + '.webp'), id);
    const r = makeRoom('GAME', players, id);
    assert.match(screen(r, 0), /usBadge/);
    if (r.match!.us!.setup) {
      assert(!screen(r, 1).includes('usForm'), id);
      act(r, 0, {
        type: 'usSetup',
        value: id === 'capsule' ? dateCode(Date.now() + 30 * 86400000) : 'The beach',
      });
    }
    for (const seat of [0, 1]) {
      const html = screen(r, seat);
      assert(html.includes('/art/' + id + '.webp'), id);
      assert(html.includes(id === 'bucket' ? 'usWishes' : 'usForm'), id);
      assert(!html.includes('0 / 5</span>'));
    }
  }
});
test('Unopened letters stay out of the page text on both screens', () => {
  const room = makeRoom('GAME', players, 'letters');
  for (const seat of [0, 1])
    act(room, seat, {
      type: 'answer',
      answer: JSON.stringify(['you need a lift', 'Hidden writing ' + seat]),
    });
  for (const seat of [0, 1]) {
    const html = screen(room, seat);
    assert(!html.includes('Hidden writing'));
    assert(html.includes('Open letter'));
  }
});
