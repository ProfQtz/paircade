import test from 'node:test';
import assert from 'node:assert/strict';
import {
  makePlayer,
  makeRoom,
  act,
  onlineMove,
  view,
  info,
  canApplyMove,
  GameError,
  type Room,
  type GameId,
} from '../lib/games';
import { roundCount, editions, playlistEdition } from '../lib/length';
import { browse, defaults } from '../lib/catalogue';
import { bestTrailMove } from '../lib/trail';
import { digActions } from '../lib/dig';
import { archActions } from '../lib/arch';
import { gameCard } from '../lib/keepsake';
import { storyIdeas, hasWord } from '../lib/extras';

const players = [makePlayer('Blair', 0, 0), makePlayer('Sam', 1, 1)];
const start = (id: GameId) => makeRoom('DATE2222', players, id, true);
const next = (room: Room) => {
  onlineMove(room, 1, { type: 'next' });
  assert.ok(room.match!.revealed);
  onlineMove(room, 0, { type: 'next' });
};
test('The 28 game variants have matching launch cards, optional full games, lengths and playlist support', () => {
  const updates = browse('New modes');
  assert.equal(updates.length, 28);
  assert.equal(Object.keys(editions).length, 28);
  assert.deepEqual(new Set(updates.map((g) => g.id)), new Set(Object.keys(editions)));
  for (const game of updates) {
    const id = game.id;
    assert.equal(game.min, editions[id]!.min);
    assert.equal(roundCount(start(id).match!), game.rounds);
    assert.equal(roundCount(makeRoom('LOCAL', players, id).match!), info(id).rounds);
    const r = makeRoom('LOCAL', players, null);
    act(r, 0, { type: 'playlist', list: { id: 'create', games: ['four', id, 'chess'], quick: true } });
    assert.equal(r.match?.quick, false);
    act(r, 0, { type: 'advance' });
    assert.equal(r.match?.quick, true);
    assert.equal(r.match?.id, id);
    assert.equal(r.match?.starter, 1);
    assert.equal(JSON.parse(JSON.stringify(r)).match.quick, true);
    act(r, 0, { type: 'advance' });
    assert.equal(r.match?.quick, false);
  }
  const r = makeRoom('LOCAL', players, null);
  act(r, 0, { type: 'playlist', list: { id: 'rivals', games: ['curl', 'four', 'dice'], quick: true } });
  act(r, 0, { type: 'advance' });
  act(r, 0, { type: 'advance' });
  assert.equal(r.match?.quick, false);
  assert.equal(playlistEdition(r.night!, 'dice'), false);
  assert.ok(browse('Long games').every((g) => g.min === info(g.id).min));
  assert.ok(browse('All games', { ...defaults, quick: true, taps: true }).some((g) => g.id === 'show'));
});

test('Four trail mini trek includes a puzzle from each band and tallies 12 stars', () => {
  const r = start('trail'),
    m = r.match!;
  const stages: number[] = [];
  let moves = 0;
  while (!m.finished) {
    if (m.revealed) {
      stages.push(m.stage!);
      next(r);
      continue;
    }
    assert.ok(moves++ < 175);
    onlineMove(r, m.turn, bestTrailMove(view(r, m.turn).match!));
  }
  assert.equal(new Set(stages).size, 4);
  assert.equal(m.score, 12);
  assert.equal(r.tally!.recent[0].detail, '12 / 12 stars');
  assert.equal(gameCard(r)?.blocks.length, 4);
  act(r, 0, { type: 'again' });
  assert.equal(r.match!.quick, true);
  assert.equal(r.match!.starter, 1);
});

test('Coastal sprint keeps the automatic golden shot, shared wind and short route in rematches', () => {
  const r = start('arch'),
    m = r.match!;
  let moves = 0;
  while (!m.finished) {
    if (m.revealed) {
      next(r);
      continue;
    }
    assert.ok(moves++ < 24);
    const shot = archActions(m)[0];
    assert.equal(Math.floor(m.stage! / 2), m.round);
    if (m.turn === 1) {
      shot.x = 100;
      shot.y = 90;
    }
    act(r, m.turn, shot);
  }
  assert.equal(moves, 24);
  assert.equal(m.points[0], 160);
  assert.equal(m.winner, 0);
  assert.equal(gameCard(r)?.blocks.length, 4);
});
test('Fossil sprint visits all three favourite fossils with a fresh drill and brush each time', () => {
  const r = start('dig'),
    m = r.match!;
  const favourites = new Set<number>();
  let moves = 0;
  while (!m.finished) {
    if (m.revealed) {
      next(r);
      continue;
    }
    assert.ok(moves++ < 48);
    assert.equal(Math.floor(m.stage! / 2), m.round);
    const s = m.dig!;
    favourites.add(s.favourite);
    const actions = digActions(m);
    const tool = s.turns < 2 ? 'drill' : s.turns < 4 ? 'brush' : 'spade';
    const a = actions.find((x) => x.tool === tool);
    assert(a);
    act(r, m.turn, a);
  }
  assert.equal(moves, 48);
  assert.equal(favourites.size, 3);
  assert.equal(m.dig!.log.length, 3);
  assert.equal(r.tally!.recent[0].winner, m.winner);
});
test('A surprise word survives simultaneous typing, cannot be picked twice, and suggestions always fit', () => {
  const r = start('story'),
    m = r.match!;
  for (let i = 0; i < 4; i++) {
    const writer = m.turn,
      other = 1 - writer;
    const words = view(r, other).match!.options;
    const rev = r.revision;
    const write = { type: 'write', line: storyIdeas(m)[i % 2] } as const;
    assert.ok(hasWord(write.line, m.target));
    const twist = { type: 'twist', word: words[0] } as const;
    if (i < 3) {
      assert.equal(new Set(words).size, 3);
      assert.throws(() => act(structuredClone(r), writer, twist), GameError);
      onlineMove(r, other, twist);
      assert.throws(() => act(structuredClone(r), other, twist), GameError);
      assert.ok(canApplyMove(r, writer, { move: write, rev, key: m.key, round: m.round }));
    } else assert.equal(words.length, 0);
    onlineMove(r, writer, write);
    if (i < 3) assert.equal(m.target, twist.word);
  }
  assert.ok(m.finished);
  assert.equal(gameCard(r)?.subtitle, 'Four lines, two authors');
  assert.equal(gameCard(r)?.quick, true);
  assert.equal(r.tally!.recent[0].detail, '4 lines');
  act(r, 0, { type: 'again' });
  for (let i = 0; i < 4; i++) act(r, r.match!.turn, { type: 'write', line: storyIdeas(r.match!)[0] });
  assert.ok(r.match!.finished);
});
test('Show & Tell keeps both picks private until the joint reveal and saves a two-round recap', () => {
  const r = start('show'),
    m = r.match!;
  for (let i = 0; i < 2; i++) {
    onlineMove(r, 1, { type: 'answer', answer: JSON.stringify(['Show on call', 'Tiny']) });
    assert.equal(view(r, 0).match!.answers[1], null);
    onlineMove(r, 0, { type: 'answer', answer: JSON.stringify(['Bike helmet', 'Our first trip']) });
    assert.ok(m.clue);
    next(r);
  }
  assert.ok(m.finished);
  assert.equal(r.tally!.recent[0].detail, '2 stories');
  assert.equal(gameCard(r)?.blocks.length, 2);
  assert.match(gameCard(r)!.blocks[0].text, /Our first trip/);
  assert.match(gameCard(r)!.blocks[0].text, /Tiny/);
});
