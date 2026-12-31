import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collections, collectionAt, countCards, relatedCollections, totalCards } from '../lib/collections';
import { makeCards, pickNext, type DrawState } from '../lib/prompt-picker';
import { roundsFor, samplesFor } from '../lib/game-samples';
import { guides } from '../lib/discovery';
import { playable } from '../lib/play-links';
const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/^(would you rather|who’s mo(st|re) likely to|truth — |dare — )/, '')
    .replace(/[^a-z0-9]/g, '');
test('The library provides 500 different prompts and original, accurately labelled rounds', () => {
  const existing = playable.flatMap((id) => [
    ...samplesFor(id),
    ...(roundsFor(id)?.groups.flatMap((group) => group.cards) ?? []),
  ]);
  const guideText = guides.flatMap((g) => g.sections.flatMap((s) => s.prompts ?? []));
  const used = new Set([...existing, ...guideText].map(normalise));
  assert.equal(totalCards, 500);
  assert.equal(collections.length, 9);
  assert.equal(collections.flatMap((c) => c.sections).length, 50);
  for (const item of collections) {
    assert.equal(collectionAt(item.slug), item);
    assert.equal(countCards(item), parseInt(item.title, 10));
    assert(item.description.length >= 110 && item.description.length <= 160, item.short);
    assert(item.faq.length >= 2);
    assert.equal(new Set(relatedCollections(item.game)).size, 3);
    assert(!relatedCollections(item.game).includes(item));
    for (const { heading, hint, cards } of item.sections) {
      assert(heading && hint);
      assert.equal(cards.length, 10, heading);
      for (const card of cards) {
        const key = normalise(card);
        assert(key && !used.has(key), card);
        assert.equal(card, card.trim());
        assert(card.length <= 152);
        if (item.game === 'rather') assert.match(card, /^Would you rather .+ or .+\?$/);
        else if (item.game === 'dare') assert.match(card, /^(?:Truth — .+\?|Dare — .+\.)$/);
        else if (item.game !== 'flags') assert(card.endsWith('?'), card);
        used.add(key);
      }
    }
  }
});
test('Shuffle covers each card once before restarting, and avoids the same first card', () => {
  for (const item of collections) {
    const cards = makeCards(item.sections);
    const pool = cards.map((c) => c.number);
    let state: DrawState = { history: [1], shown: [1] };
    for (let n = 1; n < cards.length; n++) state = pickNext(state, pool, (n * 0.621) % 1);
    assert.equal(new Set(state.history).size, cards.length, item.short);
    assert.deepEqual(
      state.shown.slice().sort((x, y) => x - y),
      pool,
    );
    const last = state.history.at(-1);
    const again = pickNext(state, pool, (last! - 1) / pool.length);
    assert.notEqual(again.history.at(-1), last);
    assert.equal(again.shown.length, 1);
  }
});
test('Truth and dare draw independently and previous does not reset the other pile', () => {
  const cards = makeCards(collections.find((c) => c.game === 'dare')!.sections);
  const [truths, dares] = ['Truth', 'Dare'].map((prefix) =>
    cards.filter((c) => c.text.startsWith(prefix + ' — ')).map((c) => c.number),
  );
  assert.equal(truths.length, 25);
  assert.equal(dares.length, 25);
  let state: DrawState = { history: [1], shown: [1] };
  for (let i = 0; i < 25; i++) state = pickNext(state, dares, 0.73);
  assert.deepEqual(new Set(state.shown), new Set([1, ...dares]));
  state.history.pop();
  state = pickNext(state, dares, 0.82);
  assert.equal(state.shown.length, 2);
  assert(state.shown.includes(1));
  assert.notEqual(pickNext(state, truths, 0).history.at(-1), 1);
});
