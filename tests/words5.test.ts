import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makeRoom, view } from '../lib/games';
import { blockedClue, prepareArcade } from '../lib/arcade';
import { forbidden } from '../lib/social';
import { scaleGiveaway } from '../lib/extras';

const room = (id: 'forbidden' | 'story') =>
  makeRoom(
    'TESTGAME',
    [
      { name: 'Lou', avatar: 0 },
      { name: 'Sam', avatar: 1 },
    ],
    id,
  );

function card(word: string) {
  const r = room('forbidden');
  r.match!.order[0] = forbidden.findIndex((c) => c.word === word);
  prepareArcade(r.match!);
  return r;
}

test('All Forbidden Words aliases trigger the live warning and are blocked before the reveal', () => {
  for (const entry of forbidden) {
    const r = card(entry.word);
    const m = view(r, 0).match!;
    assert.deepEqual(m.order, []);
    assert.equal(view(r, 1).match!.target, '');
    assert.deepEqual(view(r, 1).match!.options, []);
    for (const alias of [entry.word, ...entry.aliases, ...entry.banned]) {
      const text = 'Imagine a ' + alias.toUpperCase() + '!';
      assert.ok(blockedClue(text, m.target, m.options), text);
      assert.throws(() => act(r, 0, { type: 'clue', items: [text] }), /another clue/);
    }
    assert.equal(r.match!.clue, '');
  }
  assert.equal(blockedClue('You can nap on the couch', 'sofa', []), 'couch');
  assert.equal(blockedClue('An evening on the coast', 'sofa', []), undefined);
});

test('Regular and irregular plurals score correctly, malformed plurals never score', () => {
  for (const [target, plural, typo] of [
    ['torch', 'torches', 'torchs'],
    ['compass', 'compasses', 'compasss'],
    ['snowman', 'snowmen', 'snowmans'],
    ['scarf', 'scarves', 'scarfes'],
    ['sofa', 'couches', 'couchs'],
    ['library', 'libraries', 'librarys'],
    ['toothbrush', 'toothbrushes', 'toothbrushs'],
    ['suitcase', 'travel cases', 'travel casees'],
    ['umbrella', 'brollies', 'brollys'],
    ['trainers', 'sneakers', 'trainerss'],
  ]) {
    const r = card(target);
    const m = view(r, 0).match!;
    assert.ok(blockedClue('Find the ' + plural, m.target, m.options));
    act(r, 0, { type: 'clue', items: ['Imagine our weekend together'] });
    const first = structuredClone(r);
    act(first, 1, { type: 'guess', word: plural });
    assert.equal(first.match!.score, 3, plural);
    act(r, 1, { type: 'guess', word: typo });
    assert.equal(r.match!.score, 0, typo);
    assert(!r.match!.revealed);
    act(r, 1, { type: 'guess', word: 'The ' + plural.toUpperCase() + '!' });
    assert.equal(r.match!.score, 2, plural);
  }
});

test('Story Swap accepts pasted multiline entries and stores one line per turn', () => {
  const r = room('story');
  const m = r.match!;
  for (const separator of ['\n', '\r\n', '\r', '\t', ' \n  ', '\u2028', '\u2029', '\n\n']) {
    const word = m.target,
      n = m.history.length;
    const line = 'A ' + word + '.' + separator + 'Then we ran!\n';
    assert.throws(() => act(r, m.turn, { type: 'write', line: 'Nope\n' + word + 'less' }), /surprise word/);
    assert.throws(() => act(r, m.turn, { type: 'write', line: word + '\u0000' }), /plain text/);
    assert.throws(() => act(r, m.turn, { type: 'write', line: word + '\n'.repeat(170) }), /170/);
    act(r, m.turn, { type: 'write', line });
    assert.equal(m.history[n], 'A ' + word + '. Then we ran!');
  }
  assert(m.finished);
});

test('On My Scale warns about direct answers without treating a natural phrase as one', () => {
  assert(scaleGiveaway('The secret number is seven!', '7'));
  assert(scaleGiveaway('Two', '2'));
  assert(scaleGiveaway('it’s Ten.', '10'));
  assert(!scaleGiveaway('a table for two', '2'));
  assert(!scaleGiveaway('one', '2'));
});
