import assert from 'node:assert/strict';
import test from 'node:test';
import { bucketIdeas, capsulePrompts, chapters, futurePrompts, openWhen } from '../lib/us-decks';

function unique(cards: string[], minimum: number, maxLength: number) {
  assert(cards.length >= minimum);
  const seen = new Set<string>();
  for (const text of cards) {
    const key = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    assert(key && !seen.has(key), 'Missing or repeated card: ' + text);
    seen.add(key);
    assert.equal(text.trim(), text);
    assert(text.length <= maxLength, text);
  }
}

test('Open When prompts complete the envelope label without repeating it', () => {
  unique(openWhen, 72, 60);
  for (const condition of openWhen) {
    assert.match(condition, /^[a-z]/);
    assert.doesNotMatch(condition, /^open when|[.?!…]$/i);
  }
});

test('Time Capsule, Our Future and Our Story offer distinct short questions', () => {
  assert(capsulePrompts.length >= 72);
  assert(futurePrompts.length >= 90);
  for (const question of futurePrompts) {
    assert.doesNotMatch(question, /\b(?:one|five|ten|1|5|10) years? (?:from now|ahead)\b/i);
  }
  unique(
    chapters.map((chapter) => chapter.title),
    6,
    28,
  );
  assert.equal(chapters.length, 6);
  for (const chapter of chapters) assert(chapter.prompts.length >= 18);
  const all = [...capsulePrompts, ...futurePrompts, ...chapters.flatMap((chapter) => chapter.prompts)];
  unique(all, 270, 90);
  for (const question of all) assert.match(question, /^[A-Z].+\?$/);
});

test('Our Bucket List keeps its choices distinct and compact for phone-sized screens', () => {
  unique(bucketIdeas, 180, 48);
  for (const idea of bucketIdeas) assert.match(idea, /^[A-Z].+\p{L}$/u);
});
