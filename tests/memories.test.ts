import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makeRoom, makePlayer, view, type GameId, type Room } from '../lib/games';
import { gameCard, playlistCard, scoreboardCard, filterCards } from '../lib/keepsake';
import { playlists } from '../lib/night';

function room(game: GameId | null) {
  return makeRoom('ROOMTEST', [makePlayer('Sam', 0, 0), makePlayer('Max', 1, 1)], game);
}
function play(r: Room) {
  for (const cell of [0, 3, 1, 4, 2]) act(r, r.match!.turn, { type: 'play', cell });
}

test('Love Notes exports only opened pairs and never the room, sealed drafts or chat', () => {
  const r = room('notes');
  act(r, 1, { type: 'chat', text: 'test chat' });
  for (let round = 0; round < 5; round++) {
    act(r, 0, { type: 'answer', answer: 'For Max ' + round });
    for (const seat of [0, 1]) assert.equal(gameCard(view(r, seat)), null);
    act(r, 1, { type: 'answer', answer: 'For Sam ' + round });
    const x = gameCard(view(r, 1))!;
    assert.equal(x.blocks.length, 1);
    assert.equal(x.blocks[0].text, 'Sam — For Max ' + round + '\nMax — For Sam ' + round);
    assert.equal(gameCard(view(r, 0))!.id, x.id);
    act(r, 1, { type: 'next' });
  }
  const x = gameCard(r)!;
  assert.equal(x.blocks.length, 5);
  assert(!/ROOMTEST|test chat|revision|answers|order/.test(JSON.stringify(x)));
  assert.equal(filterCards([x], 'notes', 'MAX SAM').length, 1);
  assert.equal(filterCards([x], 'results', '').length, 0);
  assert.equal(filterCards([x], 'favourites', '').length, 0);
  assert.equal(
    filterCards([{ ...x, favourite: true, caption: 'Barcelona' }], 'favourites', 'barc').length,
    1,
  );
  assert(!JSON.stringify(scoreboardCard(r)).includes('For Max'));
});

test('Drawings only become available after the guess, and remain independent of live strokes', () => {
  const r = room('draw');
  const m = r.match!;
  act(r, 0, { type: 'draw', lines: [{ ink: 2, size: 5, points: [70, 55, 100, 110] }] });
  assert.equal(gameCard(view(r, 1)), null);
  act(r, 1, { type: 'answer', answer: m.target });
  const kept = gameCard(view(r, 0))!;
  assert.equal(kept.kind, 'art');
  assert.equal(kept.title, m.target);
  m.sketch[0].points[0] = 72;
  assert.equal(kept.drawing![0].points[0], 70);
  act(r, 1, { type: 'next' });
  assert.equal(gameCard(r), null);
  assert.equal(kept.drawing!.length, 1);
});

test('A combined pixel creation includes the revealed halves in their original order', () => {
  const r = room('pixel');
  act(r, 0, { type: 'answer', answer: '1'.repeat(96) });
  assert.equal(gameCard(r), null);
  act(r, 1, { type: 'answer', answer: 'A'.repeat(96) });
  assert.deepEqual(gameCard(view(r, 1))?.pictures, ['1'.repeat(96) + 'A'.repeat(96)]);
});
test('Saved stories preserve the opening line and alternating authors', () => {
  const r = room('story');
  const opening = r.match!.prompt;
  for (let i = 0; i < 8; i++)
    act(r, r.match!.turn, { type: 'write', line: 'My ' + r.match!.target + ' came too.' });
  const card = gameCard(view(r, 0))!;
  assert.equal(card.blocks[0].text, opening);
  assert.deepEqual(
    card.blocks.slice(1).map((x) => x.label),
    ['Sam', 'Max', 'Sam', 'Max', 'Sam', 'Max', 'Sam', 'Max'],
  );
});
test('Scorecards remain stable across chat, rematches generate distinct records', () => {
  const r = room('tic');
  play(r);
  const card = gameCard(r)!;
  assert.equal(card.subtitle, 'Sam won');
  const key = scoreboardCard(r)!.id;
  act(r, 1, { type: 'chat', text: 'Congratulations' });
  assert.equal(scoreboardCard(r)!.id, key);
  act(r, 1, { type: 'again' });
  play(r);
  assert.notEqual(gameCard(r)?.id, card.id);
  assert.notEqual(scoreboardCard(r)?.id, key);
  assert.equal(scoreboardCard(r)?.blocks.length, 3);
  assert.equal(gameCard(r)?.subtitle, 'Max won');
});
test('Only a finished playlist with a played game can be saved, including swapped titles and skips', () => {
  const r = room(null);
  const list = { id: playlists[1].id, games: ['tic', 'notes', 'story'] as GameId[] };
  act(r, 0, { type: 'playlist', list });
  assert.equal(playlistCard(r), null);
  play(r);
  for (let i = 0; i < 3; i++) act(r, 1, { type: 'advance' });
  const p = playlistCard(r)!;
  assert.deepEqual(p.list, list);
  assert.deepEqual(
    p.blocks.map((b) => b.text),
    ['Sam won', 'Skipped', 'Skipped'],
  );
  act(r, 1, { type: 'lobby' });
  act(r, 0, { type: 'playlist', list });
  for (let i = 0; i < 3; i++) act(r, 1, { type: 'advance' });
  assert.equal(playlistCard(r), null);
  assert.equal(p.blocks.length, 3);
});

test('Dream House saves just the finished design and room list, even after a rematch', () => {
  const r = room('house'),
    m = r.match!;
  act(r, 0, { type: 'chat', text: 'Private conversation' });
  for (let i = 0; i < 20; i++) {
    assert.equal(gameCard(view(r, m.turn)), null);
    act(r, m.turn, { type: 'house', step: i, pick: 0 });
    if (i % 2 === 1) act(r, 0, { type: 'next' });
  }
  const memory = gameCard(view(r, 0))!;
  assert.equal(memory.kind, 'art');
  assert.equal(memory.blocks.length, 10);
  assert.deepEqual(memory.housePicks, Array(20).fill(0));
  assert.equal(memory.id, gameCard(view(r, 1))!.id);
  assert(!/Private conversation|ROOMTEST|requests|question|targets/.test(JSON.stringify(memory)));
  m.house!.picks[0] = 1;
  act(r, 0, { type: 'again' });
  assert.equal(memory.housePicks![0], 0);
  assert.equal(r.match!.house!.picks.length, 0);
});

test('Pocket Pet cards preserve the name, wardrobe and all fourteen days separately from a rematch', () => {
  const r = room('pet'),
    m = r.match!;
  while (!m.finished) {
    if (m.revealed) act(r, m.turn, { type: 'next' });
    else
      act(r, m.turn, {
        type: 'pet',
        pick: 0,
        step: m.pet!.step,
        name: m.pet!.step === 0 ? 'Crumpet' : undefined,
      });
  }
  const x = gameCard(view(r, 0))!;
  assert.equal(x.kind, 'art');
  assert.match(x.title, /Crumpet/);
  assert.equal(x.blocks.length, 15);
  assert.deepEqual(x.petLook!.outfit, [0, 0, 0, 0]);
  assert(!JSON.stringify(x).includes('ROOMTEST'));
  act(r, 1, { type: 'again' });
  m.pet!.outfit[0] = 2;
  assert.equal(x.petLook!.outfit[0], 0);
  assert.equal(r.match!.pet!.outfit.length, 0);
});
