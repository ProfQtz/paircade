import test from 'node:test';
import assert from 'node:assert/strict';
import { act, games, info, makePlayer, makeRoom, newMatch, view, type GameId } from '../lib/games';
import {
  cardIds,
  cleanRecent,
  freshIndices,
  mergeRecent,
  remember,
  rotatingGames,
  shown,
  type Recent,
} from '../lib/rotation';
import { packsFor, packCounts } from '../lib/packs';
import { quizQuestions, quizDeck } from '../lib/quiz';
import { truthTopics } from '../lib/topics';
import { roundCount } from '../lib/length';
import { prompts } from '../lib/rush';
import { listInfo } from '../lib/night';

const pair = [makePlayer('A', 0, 0), makePlayer('B', 1, 1)];
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const disjoint = (a: number[], b: number[], message: string) =>
  assert(!a.some((i) => b.includes(i)), message);

test('Every Questions game rotates. Device data is bounded, numeric and cannot seed another game.', () => {
  for (const game of games.filter((g) => g.category === 'Questions'))
    assert(
      rotatingGames.some((id) => id === game.id),
      game.title,
    );
  assert.deepEqual(
    cleanRecent({ quiz: [1, 3, null, 2, 1, '2', {}, 5000, -1, 1.5], chess: [3], fake: [4], notes: 'no' }),
    { quiz: [3, 2, 1] },
  );
  assert.equal(cleanRecent({ sync: seq(700) }).sync!.length, 512);
  assert.deepEqual(mergeRecent({ quiz: [0, 2, 3] }, { quiz: [1, 2, 3] }), { quiz: [1, 0, 2, 3] });
  assert.deepEqual(remember({ know: [0, 1, 2] }, 'know', [1, 3]), { know: [0, 2, 1, 3] });
  assert.deepEqual(cleanRecent(null), {});
  assert.equal(new Set(truthTopics).size, 80);
  assert.equal(new Set(prompts.flat()).size, 150);
});
test('Deck exhaustion fills the game, uses the last new cards first, and protects the previous hand', () => {
  for (const size of [16, 17, 19, 20, 31, 32, 37, 50, 96, 152, 160, 300]) {
    const n = 8;
    let prior: number[] = [],
      last: number[] = [];
    for (let k = 0; k < 65; k++) {
      const deal = freshIndices(size, n, prior);
      assert.equal(new Set(deal).size, n);
      assert(deal.every((i) => Number.isInteger(i) && i >= 0 && i < size));
      disjoint(deal, last, 'short final batch ' + size);
      assert.equal(deal.filter((x) => !prior.includes(x)).length, Math.min(n, size - prior.length));
      prior = remember({ rather: prior }, 'rather', deal).rather!;
      last = deal;
    }
  }
});
test('Every prompt deal stays full after exhausting its decks in both short and full games', () => {
  for (const id of rotatingGames)
    for (const quick of [true, false]) {
      let recent: Recent = {},
        last: number[] = [];
      const size = newMatch(id, 0, [], quick).order.length;
      assert(size > 0, id);
      for (let game = 0; game < 32; game++) {
        const m = newMatch(id, game % 2, [], quick, recent);
        const ids = cardIds(id, m.order);
        assert.equal(ids.length, size, id);
        assert.equal(new Set(ids).size, size, id);
        assert(
          ids.every((i) => Number.isInteger(i) && i >= 0 && i < 5000),
          id,
        );
        disjoint(ids, last, id + ' deal ' + game);
        recent = remember(recent, id, ids);
        last = ids;
      }
    }
});
test('A couple can play twelve full quiz dates through real reveals without repeating any of 300 questions', () => {
  const questions = new Set<string>(),
    followUps = new Set<string>();
  let history: Recent = {};
  for (let g = 0; g < 12; g++) {
    const room = makeRoom('AAA', pair, 'quiz', false, history);
    const m = room.match!;
    for (let round = 0; round < 25; round++) {
      const index = m.order[round];
      assert.equal(m.prompt, quizQuestions[index][0]);
      assert(quizDeck[Math.floor(round / 5)].includes(quizQuestions[index]));
      questions.add(m.prompt);
      act(room, 0, { type: 'answer', answer: '000' });
      const partner = view(room, 1);
      assert.equal(partner.match!.answers[0], null);
      assert.equal(partner.match!.quiz!.followUp, '');
      assert.deepEqual(partner.match!.played, m.order.slice(0, round + 1));
      assert(!('recent' in partner));
      act(room, 1, { type: 'answer', answer: '110' });
      followUps.add(m.quiz!.followUp);
      history = remember(history, m.id, view(room, 1).match!.played!);
      act(room, 0, { type: 'next' });
    }
    assert(m.finished);
  }
  assert.equal(questions.size, 300);
  assert.equal(followUps.size, 300);
});
test('Packs partition all three decks, survive a rematch and share history with mixed games', () => {
  for (const id of ['rather', 'likely', 'know'] as const) {
    const packs = packsFor(id);
    assert.equal(packs.length, 4);
    assert.deepEqual(
      packs.flatMap((p) => p.cards).sort((a, b) => a - b),
      seq(packCounts[id]!),
    );
    for (const pack of packs) {
      const r = makeRoom('AAA', pair, id, false, {}, pack.name);
      const first = r.match!;
      assert(first.order.every((i) => pack.cards.includes(i)));
      first.finished = true;
      first.round = 7;
      act(r, 0, { type: 'again' });
      assert.equal(r.match!.pack, pack.name);
      assert(r.match!.order.every((i) => pack.cards.includes(i)));
      disjoint(first.order, r.match!.order, 'themed rematch');
      const peek = r.match!.order[0];
      act(r, 1, { type: 'lobby' });
      assert.deepEqual(r.recent![id], [...first.order, peek]);
      assert(!('recent' in view(r, 1)));
      act(r, 1, { type: 'start', id, pack: 'not a valid pack' });
      assert(!r.match!.pack);
      disjoint(r.match!.order, [...first.order, peek], 'mixed deal');
    }
  }
});
test('Unplayed, private and future cards do not enter a browser’s history', () => {
  for (const id of [
    'forbidden',
    'pixel',
    'draw',
    'emoji',
    'world',
    'words',
    'movie',
    'sprint',
    'balloon',
    'rush',
    'house',
  ] as const) {
    const room = makeRoom('A', pair, id);
    for (const seat of [0, 1]) {
      const v = view(room, seat).match!;
      assert.deepEqual(v.order, []);
      assert(!v.played?.length, id);
    }
    act(room, 0, { type: 'lobby' });
    assert.equal(room.recent?.[id], undefined);
  }
  const r = makeRoom('A', pair, 'truths');
  assert.equal(r.match!.prompt, truthTopics[r.match!.order[0]]);
  assert.equal(shown(r.match!).length, 1);
});
test('Playlist advancement, date endings and partial games respect what was shown at each stage', () => {
  const history = {
    know: seq(40),
    notes: seq(50),
    date: seq(5).flatMap((stage) => seq(20).map((i) => stage * 1000 + i)),
  };
  const room = makeRoom('ABC', pair, null, false, history);
  act(room, 0, { type: 'playlist', list: listInfo('romance') });
  disjoint(room.match!.order, history.know, 'first game');
  act(room, 1, { type: 'advance' });
  disjoint(room.match!.order, history.notes, 'second game');
  const note = room.match!.order[0];
  act(room, 0, { type: 'advance' });
  assert(room.match!.order.every((i) => i >= 20));
  act(room, 0, { type: 'advance' });
  act(room, 0, { type: 'endNotes' });
  assert(!room.match!.order.includes(note));
  assert.deepEqual(room.recent?.date?.slice(-4).length, 4);
  assert.equal(room.recent?.date?.length, 104);
});
test('Full deals stay distinct until reaching the limit for each deck', () => {
  const counts: Partial<Record<GameId, number>> = {
    rather: 20,
    likely: 20,
    know: 15,
    sync: 16,
    notes: 20,
    flags: 18,
    show: 20,
    scale: 20,
    rank: 16,
    truths: 20,
    draw: 20,
    forbidden: 20,
    emoji: 26,
    date: 10,
    story: 20,
    movie: 12,
    comic: 12,
  };
  for (const id of Object.keys(counts) as GameId[]) {
    let prior: Recent = {};
    for (let game = 0; game < counts[id]!; game++) {
      const m = newMatch(id, 0, [], false, prior);
      m.round = roundCount(m, info(id).rounds) - 1;
      m.finished = true;
      const ids = shown(m);
      assert.equal(ids.length, m.order.length, id);
      disjoint(ids, prior[id] ?? [], id);
      prior = remember(prior, id, ids);
    }
  }
});
test('Truth or Dare swaps use independent histories, including after changing seats and rooms', () => {
  let prior: Recent = {};
  const seen = new Set<string>();
  for (let game = 0; game < 25; game++) {
    const r = makeRoom('ABC', pair, 'dare', false, prior);
    const m = r.match!;
    for (let i = 0; i < 6; i++) {
      for (const kind of ['truth', 'dare'] as const) {
        act(r, m.turn, { type: 'choose', kind });
        assert(!seen.has(m.prompt), m.prompt);
        seen.add(m.prompt);
      }
      act(r, m.turn, { type: 'pass' });
      act(r, 0, { type: 'next' });
    }
    prior = remember(prior, 'dare', view(r, 1).match!.played!);
  }
  assert.equal(seen.size, 300);
});

test('Quick Story Swap rotates even the two alternative twist suggestions between dates', () => {
  let recent: Recent = {};
  const seen = new Set<string>();
  for (let game = 0; game < 12; game++) {
    const r = makeRoom('ABC', pair, 'story', true, recent);
    const m = r.match!;
    assert(!seen.has(m.target));
    seen.add(m.target);
    while (!m.finished) {
      for (const word of m.options) {
        assert(!seen.has(word), word);
        seen.add(word);
      }
      if (m.options.length) act(r, 1 - m.turn, { type: 'twist', word: m.options[1] });
      act(r, m.turn, { type: 'write', line: 'We ran off with the ' + m.target + '.' });
    }
    recent = remember(recent, m.id, shown(m));
  }
  assert.equal(seen.size, 120);
});
