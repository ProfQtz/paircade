import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import {
  plans,
  settings,
  moods,
  fits,
  spinTarget,
  squares,
  wins,
  bingoCard,
  shuffled,
} from '../lib/date-planner';
import { guides, guideAt, relatedGuide } from '../lib/discovery';
import { playlists } from '../lib/night';
import { playable } from '../lib/play-links';
import { toolsForTwo, toolById } from '../lib/date-tools';
import { collectionFor } from '../lib/collections';

test('All 192 planner filter combinations can return three different dates', () => {
  assert.equal(plans.length, 54);
  assert.equal(new Set(plans.map((p) => p.title)).size, 54);
  for (const place of ['', ...settings])
    for (const mood of ['', ...moods])
      for (const min of [15, 30, 60, 90])
        for (const cost of [0, 10, 30]) {
          const valid = plans.filter((p) => fits(p, place, mood, min, cost));
          assert(valid.length >= 3, [place, mood, min, cost].join(','));
          assert(
            valid.every(
              (p) =>
                (!place || p.place === place) && (!mood || p.mood === mood) && p.cost <= cost && p.min <= min,
            ),
          );
        }
});
test('Wheel stops at the chosen sector for every wheel size and cumulative angle', () => {
  for (let n = 2; n <= 8; n++) {
    let position = 0;
    for (let i = 0; i < n * 4; i++) {
      const index = i % n,
        next = spinTarget(position, index, n);
      assert(next - position >= 1439);
      assert.equal(Math.floor((360 - (next % 360)) / (360 / n)), index);
      position = next;
    }
  }
});
test('Each bingo theme has distinct options, a free centre, rows, columns and diagonals', () => {
  for (const deck of Object.values(squares)) {
    assert.equal(deck.length, new Set(deck).size);
    for (let i = 0; i < 20; i++) {
      const card = bingoCard(deck);
      assert.equal(card[12], 'Free heart');
      assert.equal(new Set(card).size, 25);
    }
    assert.deepEqual(
      shuffled(deck, () => 0.999),
      deck,
    );
  }
  assert.equal(wins([]).length, 0);
  for (const line of [
    [0, 6, 18, 24],
    [4, 8, 16, 20],
    [2, 7, 17, 22],
    [10, 11, 13, 14],
    [0, 1, 2, 3, 4],
  ])
    assert.equal(wins(line).length, 1);
  assert.equal(wins(Array.from({ length: 25 }, (_, i) => i)).length, 12);
});
test('Each game has a matching editorial guide and all playlists have a route in a guide', () => {
  assert.equal(guides.length, 16);
  const picks = guides.flatMap((g) => g.sections.map((s) => s.picks.map((p) => p.id)));
  assert.deepEqual(new Set(picks.flat()), new Set(playable));
  for (const id of playable) {
    assert(
      relatedGuide(id).sections.some((s) => s.picks.some((p) => p.id === id)),
      id,
    );
    assert(statSync('public/art/small/' + id + '.webp').size > 0, id);
  }
  for (const list of playlists) {
    assert(
      picks.some((ids) => ids.join(',') === list.games.join(',')),
      list.title,
    );
    for (const id of list.games) assert(statSync('public/art/deck/' + id + '.webp').size < 15000, id);
  }
  assert.equal(toolsForTwo.length, 8);
  for (const t of toolsForTwo) {
    assert(collectionFor(t.rounds));
    assert(t.more.every((other) => other !== t.id && toolById(other)));
    assert(t.guides.every((g) => guideAt(g)));
    assert(t.games.every((g) => playable.includes(g)));
  }
});
