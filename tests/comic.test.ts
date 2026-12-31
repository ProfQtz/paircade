import assert from 'node:assert/strict';
import test from 'node:test';
import { act, makeRoom, makePlayer, view, GameError, onlineMove, type Room } from '../lib/games';
import { comicGame, stories, settings, comicLimit } from '../lib/comic';
import { filterCards, gameCard } from '../lib/keepsake';

const pair = () => makeRoom('COMIC222', [makePlayer('Dot', 5, 0), makePlayer('Mint', 3, 1)], 'comic');
function submit(r: Room, seat: number, value: unknown) {
  onlineMove(r, seat, { type: 'answer', answer: JSON.stringify(value) });
}
const lead = { setting: 0, book: 0, mood: 4, line: ' Date    on   the moon? ' };
const second = { guess: 4, mood: 3, line: 'Only if there’s cake.' };
test('Comic Chemistry shares the first speech bubble but never leaks its expression before the reply', () => {
  const r = pair();
  assert.throws(() => submit(r, 1, second), GameError);
  submit(r, 0, lead);
  const m = view(r, 1).match!;
  assert.deepEqual(m.answers, [null, null]);
  assert.deepEqual(m.comic, { log: [], book: 0, setup: { setting: 0, opening: 'Date on the moon?' } });
  assert.deepEqual(view(r, 0).match!.answers, ['4', null]);
  assert.equal(gameCard(r), null);
  assert.throws(() => submit(r, 0, second), GameError);
  assert.throws(() => onlineMove(r, 1, { type: 'next' }), GameError);
  const restored = JSON.parse(JSON.stringify(r));
  submit(restored, 1, second);
  assert.deepEqual(view(restored, 1).match, view(restored, 0).match);
  assert.equal(restored.match.score, 1);
  assert.deepEqual(restored.match.comic.log[0].faces, [4, 3]);
  assert.equal(gameCard(restored), null);
});
test('Corrupt input, oversized speech and invalid settings cannot change a panel', () => {
  const r = pair();
  for (const input of [
    null,
    {},
    { ...lead, line: '\n ' },
    { ...lead, line: '\ud800' },
    { ...lead, line: 'x'.repeat(37) },
    { ...lead, book: -1 },
    { ...lead, setting: 8 },
    { ...lead, mood: 1.5 },
    { ...lead, mood: '1' },
  ])
    assert.throws(() => submit(r, 0, input), GameError);
  assert.equal(r.match!.comic!.setup, undefined);
  submit(r, 0, lead);
  assert.throws(() => submit(r, 1, { ...second, guess: 6 }), GameError);
  submit(r, 1, { ...second, guess: 3 });
  assert.equal(r.match!.score, 0);
  assert.throws(() => submit(r, 1, second), GameError);
  onlineMove(r, 1, { type: 'next' });
  assert.equal(r.match!.round, 0);
  onlineMove(r, 0, { type: 'next' });
  assert.throws(() => submit(r, 1, { ...lead, book: 2 }), GameError);
});
test('Every suggested pair of lines works through eight panels, alternating authors and tracking hearts', () => {
  for (const [book, story] of stories.entries())
    for (const variant of [0, 1]) {
      const r = pair(),
        m = r.match!;
      assert.equal(story.beats.length, comicGame.rounds);
      for (let i = 0; i < comicGame.rounds; i++) {
        const [setting, , a, b, c, d] = story.beats[i];
        assert(settings[setting]);
        assert([a, b, c, d].every((l) => l.trim() && l.length <= comicLimit));
        assert.equal(m.turn, i % 2);
        assert.equal(m.comic?.setup, undefined);
        const mood = i % 6;
        submit(r, m.turn, { book, setting, line: variant ? b : a, mood });
        submit(r, 1 - m.turn, { line: variant ? d : c, mood: 0, guess: variant ? mood : (mood + 1) % 6 });
        assert.equal(m.revealed, true);
        act(r, 0, { type: 'next' });
      }
      assert.equal(m.finished, true);
      assert.equal(m.score, variant ? 8 : 0);
      assert.equal(r.tally!.together, 1);
      assert.equal(r.tally!.wins[0], 0);
      const saved = gameCard(view(r, 1))!;
      assert.equal(saved.frames!.length, 8);
      assert.equal(saved.title, story.title);
      assert(!JSON.stringify(saved).includes('COMIC222'));
      assert.equal(filterCards([saved], 'art', saved.frames![2].reply).length, 1);
      act(r, 0, { type: 'again' });
      assert.notEqual(r.match!.comic!.book, book);
      assert.equal(r.match!.starter, 1);
      assert.equal(r.match!.comic!.log.length, 0);
      m.comic!.log[0].faces[0] = 2;
      assert.equal(saved.frames![0].faces[0], 0);
    }
});
