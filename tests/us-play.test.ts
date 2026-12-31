import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GameError,
  act,
  canApplyMove,
  makePlayer,
  makeRoom,
  onlineMove,
  view,
  type Match,
  type Move,
  type Room,
} from '../lib/games';
import { gameCard } from '../lib/keepsake';
import { localCode, readDate } from '../lib/local-date';
import { result } from '../lib/night';
import { chapters } from '../lib/us-decks';
import { cardsPerRound, dateCode, settings, stamps, usGames, usLimit, type UsId } from '../lib/us-info';

const players = [makePlayer('Jo', 0, 0), makePlayer('Lou', 1, 1)];
const start = (id: UsId, local = false) => makeRoom(local ? localCode : 'US222222', players, id);
const response = (answer: string): Move => ({ type: 'answer', answer });
const setup = (value: string): Move => ({ type: 'usSetup', value });
const next: Move = { type: 'next' };
const again: Move = { type: 'again' };
const later = dateCode(Date.now() + 30 * 86400000);
const bookTitle = 'A bench by the river';
const secret = (seat: number, round: number) => 'Private note ' + seat + ' page ' + round;
const packet = (seat: number) =>
  later + '.' + (seat ? 'A' : 'B').repeat(16) + '.' + (seat ? 'C' : 'D').repeat(44);

function reply(id: UsId, m: Match, seat: number) {
  const note = secret(seat, m.round);
  switch (id) {
    case 'letters':
      return JSON.stringify([seat ? 'you need cheering up' : m.options[0], note]);
    case 'capsule':
      return packet(seat);
    case 'bucket':
      return JSON.stringify(seat ? [3, 2] : [0, 2]);
    case 'adore':
      return JSON.stringify([stamps[seat], note]);
    case 'together':
      return JSON.stringify([settings[seat], note]);
    case 'firsts':
      return JSON.stringify([note, 'Now I know you better']);
    case 'little':
      return JSON.stringify([note, seat ? 'I’ll make your coffee' : '']);
    default:
      return note;
  }
}

function reload(room: Room, seat: number): Room {
  if (room.code !== localCode) return JSON.parse(JSON.stringify(room));
  const saved = readDate(JSON.stringify({ room, seat, expires: Date.now() + 60_000 }));
  assert(saved);
  assert.equal(saved.seat, seat);
  return saved.room;
}

// A reveal must wait for both private submissions, and online play must
// wait for both players to acknowledge it before continuing.
for (const { id, title, rounds } of usGames)
  for (const local of [false, true]) {
    test(
      title + ' · ' + (local ? 'one device' : 'online') + ' · all rounds, restore, keepsake and replay',
      () => {
        let room = start(id, local);
        const move = local ? act : onlineMove;
        const firstDeal = room.match!.order;
        const firstKey = room.match!.key;
        assert.equal(new Set(firstDeal).size, rounds * cardsPerRound(id));
        const shared: string[] = [];
        for (let round = 0; round < rounds; round++) {
          const m = room.match!;
          assert.equal(m.round, round);
          assert.equal(m.turn, round % 2);
          assert(!m.finished && !m.revealed);
          assert(m.prompt.trim() && m.us!.heading.trim());
          assert.equal(m.us!.pages.length, round);
          if (id === 'ourstory') assert.equal(m.us!.heading, chapters[round].title);
          if (id === 'future')
            assert.equal(m.us!.heading, ['In one year', 'In five years', 'In ten years'][round]);
          if (id === 'midnight') assert.equal(Math.floor(firstDeal[round] / 33), Math.floor(round / 2));
          if (id === 'bucket')
            assert.deepEqual(
              new Set(firstDeal.slice(round * 6, round * 6 + 6).map((k) => Math.floor(k / 30))),
              new Set([0, 1, 2, 3, 4, 5]),
            );
          if (id === 'letters' || id === 'bucket') assert.equal(m.options.length, cardsPerRound(id));
          if (m.us!.setup) {
            const chosen =
              id === 'capsule'
                ? later
                : id === 'ourstory'
                  ? bookTitle
                  : 'The time we got caught in the rain ' + round;
            assert.throws(() => move(structuredClone(room), 1 - m.turn, setup(chosen)), GameError);
            assert.throws(() => move(structuredClone(room), m.turn, response('early')), GameError);
            move(room, m.turn, setup(chosen));
            assert(!m.us!.setup);
            if (id === 'remember') assert.equal(m.prompt, chosen);
            if (id === 'capsule') assert.equal(m.us!.day, later);
            assert.throws(() => move(structuredClone(room), m.turn, setup(chosen)), GameError);
          }
          const first = local ? m.turn : 1 - m.turn,
            second = 1 - first;
          const original = { key: m.key, rev: room.revision, round };
          const before = view(room, second).match!;
          assert.deepEqual(before.order, []);
          assert.equal(gameCard(view(room, first)), null);
          move(room, first, response(reply(id, m, first)));
          room = reload(room, second);
          assert.deepEqual(view(room, second).match, before);
          assert.equal(view(room, first).match!.answers[first], 'sent');
          assert.equal(gameCard(view(room, second)), null);
          assert.throws(() => move(structuredClone(room), first, response(reply(id, m, first))), GameError);
          assert.throws(() => move(structuredClone(room), first, next), GameError);
          const secondMove = response(reply(id, m, second));
          if (!local) assert(canApplyMove(room, second, { ...original, move: secondMove }));
          move(room, second, secondMove);
          const revealed = room.match!;
          assert(revealed.revealed);
          assert.deepEqual(revealed.answers, [null, null]);
          assert.equal(revealed.us!.pages.length, round + 1);
          if (id === 'bucket') shared.push(m.options[2]);
          for (const seat of [0, 1]) {
            const visible = view(room, seat).match!;
            const page = visible.us!.pages[round];
            assert.equal(page.prompt, m.prompt);
            assert.equal(page.heading, m.us!.heading);
            if (id === 'bucket') {
              assert.deepEqual(page.matches, [m.options[2]]);
              assert(!page.lines);
            } else if (id === 'letters') {
              assert.equal(page.letters!.length, local ? 2 : 1);
              assert(page.letters!.some((l) => l.from === 1 - seat && l.body === secret(1 - seat, round)));
              if (!local) assert(!JSON.stringify(visible).includes(secret(seat, round)));
            } else if (id === 'capsule') {
              assert.deepEqual(
                page.letters!.map((l) => l.body),
                [packet(0), packet(1)],
              );
              assert(page.letters!.every((l) => l.day === later));
            } else {
              assert.equal(page.lines!.length, 2);
              for (const author of [0, 1]) assert(page.lines![author].includes(secret(author, round)));
              if (id === 'adore') assert(page.lines![0].includes(stamps[0]));
              if (id === 'together') assert(page.lines![1].includes(settings[1]));
              if (id === 'firsts') assert(page.lines![0].includes('Now I know you better'));
              if (id === 'little') assert(page.lines![1].includes('I’ll make your coffee'));
              if (id === 'finish') assert(page.lines![0].startsWith(m.prompt.replace(/…$/, '')));
            }
          }
          assert.throws(() => move(structuredClone(room), first, response('late')), GameError);
          if (!local) {
            const reveal = { key: m.key, rev: room.revision, round };
            move(room, first, next);
            room = reload(room, second);
            assert.equal(room.match!.round, round);
            assert(!room.match!.finished && room.match!.revealed);
            assert.equal(room.match!.ready, first);
            assert.throws(() => move(structuredClone(room), first, next), GameError);
            assert(canApplyMove(room, second, { ...reveal, move: next }));
          }
          move(room, second, next);
          room = reload(room, second);
          if (!local) assert(!canApplyMove(room, first, { ...original, move: secondMove }));
        }
        assert(room.match!.finished);
        assert.equal(result(room.match!, rounds).winner, null);
        assert.deepEqual(room.tally?.wins ?? [0, 0], [0, 0]);
        assert.equal(room.tally?.draws ?? 0, 0);
        for (const seat of [0, 1]) {
          const card = gameCard(view(room, seat));
          assert(card);
          assert.equal(card.game, id);
          const saved = JSON.stringify(card);
          if (id === 'letters') {
            for (let i = 0; i < rounds; i++) {
              assert(saved.includes(secret(1 - seat, i)));
              assert.equal(saved.includes(secret(seat, i)), local);
            }
          } else if (id === 'capsule') {
            assert(saved.includes(later));
            assert(saved.includes(packet(0)) && saved.includes(packet(1)));
          } else if (id === 'bucket') {
            assert(shared.every((idea) => saved.includes(idea)));
            for (const option of room.match!.options)
              if (!shared.includes(option)) assert(!saved.includes(option));
          } else {
            if (id === 'ourstory') assert(saved.includes(bookTitle));
            for (let i = 0; i < rounds; i++)
              for (const author of [0, 1]) assert(saved.includes(secret(author, i)));
          }
        }
        if (!local) {
          move(room, 0, again);
          assert.equal(room.match!.key, firstKey);
          assert.throws(() => move(structuredClone(room), 0, again), GameError);
        }
        move(room, 1, again);
        assert.notEqual(room.match!.key, firstKey);
        assert.equal(room.match!.turn, 1);
        assert.deepEqual(room.match!.us!.pages, []);
        assert(room.match!.order.every((i) => !firstDeal.includes(i)));
        assert(!JSON.stringify(view(room, 0)).includes('Private note'));
      },
    );
  }

test('Skipping after another submission discards the written answer for both players and the keepsake', () => {
  const r = start('midnight');
  for (const round of [0, 1]) {
    const privateText = 'A private answer that should disappear';
    onlineMove(r, round, response(privateText));
    onlineMove(r, 1 - round, response(''));
    assert(r.match!.revealed && r.match!.us!.pages[round].skipped);
    assert(!JSON.stringify(r).includes(privateText));
    for (const seat of [0, 1]) {
      assert.equal(gameCard(view(r, seat)), null);
      onlineMove(r, seat, next);
    }
  }
  onlineMove(r, 0, response('A public answer'));
  onlineMove(r, 1, response('Another public answer'));
  const card = gameCard(view(r, 0));
  assert.equal(card?.blocks.length, 1);
  assert(!JSON.stringify(card).includes('private answer'));
});

test('Bucket List leaves a blank page for no overlap and accepts an empty personal ballot', () => {
  const r = start('bucket');
  for (const malformed of ['', 'undefined', '{}', '[1,1]', '[-1]', '[1.1]', '[6]', '["1"]']) {
    assert.throws(() => onlineMove(structuredClone(r), 0, response(malformed)), GameError);
  }
  for (const choices of [
    ['[0,1]', '[2]'],
    ['[]', '[0,1,2,3,4,5]'],
  ]) {
    onlineMove(r, 0, response(choices[0]));
    onlineMove(r, 1, response(choices[1]));
    assert.deepEqual(r.match!.us!.pages.at(-1)?.matches, []);
    assert.deepEqual(r.match!.answers, [null, null]);
    for (const seat of [0, 1]) {
      assert.equal(gameCard(view(r, seat)), null);
      onlineMove(r, seat, next);
    }
  }
});
test('Open When and Time Capsule reject unsealed text, malformed choices and invalid opening dates', () => {
  const letters = start('letters'),
    capsule = start('capsule');
  for (const malformed of [
    '',
    'plain text',
    '[]',
    '["","hi"]',
    JSON.stringify(['label', 'x'.repeat(usLimit + 1)]),
  ]) {
    assert.throws(() => onlineMove(structuredClone(letters), 0, response(malformed)), GameError);
  }
  for (const day of [
    'not a date',
    dateCode(Date.now()),
    dateCode(Date.now() + 5000 * 86400000),
    '2099-02-29',
  ]) {
    assert.throws(() => onlineMove(structuredClone(capsule), 0, setup(day)), GameError);
  }
  onlineMove(capsule, 0, setup(later));
  for (const malformed of [
    '',
    'plain text',
    later + '.not-sealed',
    packet(1).replace(later, dateCode(Date.now())),
  ]) {
    assert.throws(() => onlineMove(structuredClone(capsule), 0, response(malformed)), GameError);
  }
});
test('Structured responses validate the visible choices and text length before accepting a note', () => {
  for (const id of ['adore', 'together'] as const) {
    for (const pair of [
      ['made up', 'message'],
      [stamps[0], 42],
      [settings[0], ' '],
    ]) {
      assert.throws(() => onlineMove(start(id), 0, response(JSON.stringify(pair))), GameError);
    }
  }
  const room = start('finish');
  assert.throws(() => onlineMove(structuredClone(room), 0, response('x'.repeat(usLimit + 1))), GameError);
  onlineMove(room, 1, response('x'.repeat(usLimit)));
  assert.equal(view(room, 0).match!.answers[1], null);
});
