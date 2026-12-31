import assert from 'node:assert/strict';
import test from 'node:test';
import { act, onlineMove, view, makeRoom, newMatch, GameError, type Room, type Match } from '../lib/games';
import { manorActions, manorFits, manorGame, type ManorMove } from '../lib/manor';

const room = (starter = 0) => {
  const r = makeRoom(
    'NIGHT120',
    [
      { name: 'Will', avatar: 0 },
      { name: 'May', avatar: 1 },
    ],
    'manor',
  );
  r.match = newMatch('manor', starter);
  return r;
};
const cmd = (m: Match, action: ManorMove['action'], index?: number): ManorMove => ({
  type: 'manor',
  action,
  index,
  step: m.manor!.step,
});
function search(r: Room) {
  const m = r.match!;
  for (const i of [2, 0, 1]) act(r, m.turn, cmd(m, 'search', i));
}
function accuse(r: Room, hypothesis: string) {
  const m = r.match!,
    s = m.manor!;
  [...hypothesis].forEach((token, i) => {
    const j = s.order[i].indexOf(token);
    if (s.picks[i] !== j) act(r, m.turn, cmd(m, 'pick', 4 * i + j));
  });
  act(r, m.turn, cmd(m, 'check'));
}
test('Manor has one and only one solution per case, every clue is needed, and both leads can get 24 stars', () => {
  const casts = new Set<string>();
  for (let run = 0; run < 20; run++) {
    const r = room(run % 2),
      m = r.match!;
    casts.add(m.manor!.labels[0].join());
    for (let round = 0; round < manorGame.rounds; round++) {
      assert.equal(m.turn, (run + round) % 2);
      const s = m.manor!;
      for (const row of s.labels) assert.equal(new Set(row).size, round < 3 ? 3 : 4);
      const facts = s.windows.flat();
      const [who, where, what] = s.order;
      const combos = who.flatMap((a) => where.flatMap((b) => what.map((c) => a + b + c)));
      const possible = (remove = -1) =>
        combos.filter((triple) => facts.every((c, i) => i === remove || manorFits(triple, c.test)));
      assert.deepEqual(possible(), ['arx']);
      facts.forEach((c, i) => {
        assert(possible(i).length > 1);
        assert(!/[{}]|undefined/.test(c.text + s.help.join() + s.why));
        for (const token of c.test.slice(1)) {
          const group = s.order.findIndex((row) => row.includes(token));
          assert(c.text.includes(s.labels[group][s.order[group].indexOf(token)]));
        }
      });
      search(r);
      accuse(r, 'arx');
      assert(m.correct && m.revealed);
      assert.equal(m.score, (round + 1) * 3);
      assert.equal(s.log.length, round + 1);
      assert.equal(s.log[round].who, s.labels[0][s.picks[0]]);
      act(r, m.turn, { type: 'next' });
    }
    assert(m.finished);
    assert.equal(m.score, 24);
    assert.equal(r.tally!.together, 1);
    act(r, 0, { type: 'again' });
    assert.equal(r.match!.manor!.log.length, 0);
    assert.equal(r.match!.score, 0);
  }
  assert(casts.size > 1);
});
test('Manor protects unrevealed clues and the solution through reloads and a complete assisted game', () => {
  let r = room(1);
  for (let k = 0; k < 8; k++) {
    for (let step = 0; step < 6; step++) {
      const m = r.match!,
        seat = m.turn;
      const v = view(r, seat).match!,
        s = v.manor!;
      assert.deepEqual(v, view(r, 1 - seat).match);
      assert(!s.why && !s.ask && !s.twist && !s.order.length && !s.help.length);
      assert.equal(s.windows.flat().length, Math.min(step, 3) * 2);
      assert(s.windows.flat().every((c) => c.test === ''));
      assert.equal(s.hints.length, Math.max(0, step - 3));
      onlineMove(r, seat, manorActions(v)[0]);
      assert.equal(m.turn, 1 - seat);
      r = JSON.parse(JSON.stringify(r));
    }
    assert(r.match!.revealed && !r.match!.correct);
    assert(view(r, 0).match!.manor!.why);
    onlineMove(r, 1, { type: 'next' });
    assert.equal(r.match!.round, k);
    onlineMove(r, 0, { type: 'next' });
  }
  assert(r.match!.finished);
  assert.equal(r.match!.score, 0);
});
test('Manor rejects invalid leads, checks, wrong players and stale moves and explains contradictions', () => {
  const r = room(),
    m = r.match!,
    s = m.manor!;
  const bad = (a: ManorMove, seat = m.turn) =>
    assert.throws(() => act(structuredClone(r), seat, a), GameError);
  const move = cmd(m, 'search', 0);
  bad(move, 1);
  bad(cmd(m, 'pick', 0));
  bad(cmd(m, 'hint'));
  bad(cmd(m, 'solve'));
  bad(cmd(m, 'search', -1));
  bad(cmd(m, 'search', 1.5));
  search(r);
  bad(move);
  bad(cmd(m, 'search', 0));
  bad(cmd(m, 'pick', 3));
  bad(cmd(m, 'pick', 12));
  bad(cmd(m, 'check'));
  bad(cmd(m, 'solve'));
  accuse(r, 'bry');
  assert(!m.revealed && s.conflict >= 0);
  const clue = s.opened.flatMap((i) => s.windows[i])[s.conflict];
  assert(!manorFits('bry', clue.test));
  bad(cmd(m, 'check'));
  act(r, m.turn, cmd(m, 'hint'));
  bad(cmd(m, 'solve'));
  accuse(r, 'arx');
  assert.equal(m.score, 1);
  bad(cmd(m, 'check'));
});
