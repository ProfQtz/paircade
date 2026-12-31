import assert from 'node:assert/strict';
import test from 'node:test';
import { bingoIdea, bingoOrder } from '../lib/bingo';
import { stories } from '../lib/comic';
import { draw, know, likely, rather, sync } from '../lib/prompts';
import { trailers } from '../lib/trailers';

function uniqueCopy(cards: readonly string[], maxLength: number) {
  const seen = new Set<string>();
  for (const card of cards) {
    assert.equal(card, card.trim());
    assert(card.length <= maxLength, card);
    const key = card.toLowerCase().replace(/[^a-z0-9]/g, '');
    assert(key && !seen.has(key), `Empty or repeated text: ${card}`);
    seen.add(key);
  }
}

test('Each conversation deck has distinct, short cards that fit the game’s question stem', () => {
  uniqueCopy(rather.flat(), 72);
  uniqueCopy(likely, 80);
  uniqueCopy(sync, 72);
  uniqueCopy(
    know.map(({ q }) => q),
    80,
  );
  uniqueCopy(draw, 48);
  for (const pair of rather) {
    assert.equal(pair.length, 2);
    for (const option of pair) assert.match(option, /^[A-Z]/);
  }
  for (const line of likely) assert.match(line, /^[a-z].+\?$/);
  for (const line of sync) assert.match(line, /^Name .+\.$/);
  for (const { q, choices } of know) {
    assert.match(q, /\?$/);
    assert.equal(choices.length, 4);
    uniqueCopy(choices, 36);
  }
});

test('Comic and movie writing options are distinct across stories', () => {
  uniqueCopy(
    stories.map(({ title }) => title),
    28,
  );
  uniqueCopy(
    stories.flatMap(({ beats }) => beats.map((beat) => beat[1])),
    30,
  );
  uniqueCopy(
    trailers.map(({ title }) => title),
    28,
  );
  uniqueCopy(
    trailers.map(({ story }) => story),
    200,
  );
  uniqueCopy(
    trailers.flatMap(({ cues }) => cues),
    48,
  );
});

test('Bingo deals every date before recycling, one of each icon per board in either length', () => {
  const icons = Array.from({ length: 16 }, (_, i) => bingoIdea(4 * i).icon);
  assert.equal(new Set(icons).size, 16);
  assert.equal(bingoIdea(0).title, 'Blind portraits');
  assert.equal(bingoIdea(63).title, 'Mini golf');
  for (const size of [16, 32]) {
    const prior: number[] = [];
    while (prior.length < 256) {
      const order = bingoOrder(prior);
      assert.equal(order.length, 32);
      for (let start = 0; start < size; start += 16) {
        const board = order.slice(start, start + 16);
        assert.deepEqual(
          board.map((id) => bingoIdea(id).icon),
          icons,
        );
        const out = prior.length % 32 === 16;
        assert(board.every((id) => id % 4 >= 2 === out));
        prior.push(...board);
      }
    }
    assert.equal(new Set(prior).size, 256);
    uniqueCopy(
      prior.map((id) => bingoIdea(id).title),
      18,
    );
    uniqueCopy(
      prior.map((id) => bingoIdea(id).plan),
      104,
    );
    assert(!bingoOrder(prior).some((id) => prior.slice(-32).includes(id)));
  }
});
