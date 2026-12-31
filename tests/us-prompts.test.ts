import assert from 'node:assert/strict';
import test from 'node:test';
import { notes } from '../lib/date-prompts3';
import { usPrompts } from '../lib/us-prompts';

const normalise = (text: string) => text.toLowerCase().replace(/[\s\p{P}]/gu, '');

test('Just Us prompts fit on small screens and are distinct across all seven decks and Love Notes', () => {
  const seen = new Set(notes.map(normalise));
  for (const [game, prompts] of Object.entries(usPrompts)) {
    assert(prompts.length >= 99, game);
    for (const prompt of prompts) {
      const key = normalise(prompt);
      assert(key && !seen.has(key), game + ' — ' + prompt);
      seen.add(key);
      assert.equal(prompt.trim(), prompt);
      assert(prompt.length <= 80, prompt);
      assert.match(prompt, /^[A-Z]/);
      assert(prompt.endsWith(game === 'finish' ? '…' : '?'), prompt);
    }
  }
});

test('Midnight Conversations has three equal bands from gentle openers to deeper questions', () => {
  const { midnight } = usPrompts;
  assert.equal(midnight.length, 99);
  assert.equal(midnight[0], 'What would make the next hour feel like time well spent?');
  assert.equal(midnight[33], 'How do you know when you need a change of pace?');
  assert.equal(midnight[66], 'Which part of your past self are you learning to be kind to?');
});
