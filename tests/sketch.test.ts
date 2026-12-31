import test from 'node:test';
import assert from 'node:assert/strict';
import { act, makePlayer, makeRoom, view, type Stroke } from '../lib/games';
import { hasVisibleInk } from '../lib/sketch';

const mark = (points: number[], ink = 0): Stroke => ({ points, ink, size: ink === 7 ? 22 : 5 });
const dot = mark([240, 150, 240, 150]);
const eraser = mark(dot.points, 7);

test('Draw & Guess rejects blank, erased and clipped pictures without handing over the turn', () => {
  const room = makeRoom('DRAW', [makePlayer('Alex', 0, 0), makePlayer('Jo', 1, 1)], 'draw');
  const target = room.match!.target;
  for (const lines of [
    [],
    [eraser],
    [dot, eraser],
    [mark([240, 150])],
    [mark([0, 0, 0, 0])],
    [mark([10, 420, 470, 350])],
    [mark([50, 250, 350, 50]), mark([350, 50, 50, 250], 7)],
    [mark([40, 150, 440, 150]), mark([40, 150, 240, 150], 7), mark([440, 150, 240, 150], 7)],
  ]) {
    assert.equal(hasVisibleInk(lines), false);
    assert.throws(() => act(room, 0, { type: 'draw', lines }));
    assert.equal(view(room, 0).match!.target, target);
    assert.deepEqual(view(room, 1).match!.options, []);
    assert.deepEqual(room.match!.sketch, []);
  }
  act(room, 0, { type: 'draw', lines: [dot, eraser, dot] });
  assert.equal(view(room, 1).match!.options.length, 4);
  act(room, 1, { type: 'answer', answer: target });
  assert.equal(room.match!.score, 1);
});

test('Draw & Guess accepts taps, partial erasures, undo and fresh marks over erased ink', () => {
  assert(hasVisibleInk([dot]));
  assert(hasVisibleInk([mark([480, 150, 480, 150])]));
  assert(hasVisibleInk([dot, eraser].slice(0, -1)));
  assert(hasVisibleInk([dot, eraser, dot]));
  for (const points of [
    [80, 150, 400, 150],
    [240, 80, 240, 230],
    [0, 0, 480, 300],
    [480, 300, 0, 0],
  ]) {
    assert(hasVisibleInk([mark(points), eraser]));
    // Endpoints hidden, but a visible segment still connects them.
    assert(
      hasVisibleInk([
        mark(points),
        mark([...points.slice(0, 2), ...points.slice(0, 2)], 7),
        mark([...points.slice(2), ...points.slice(2)], 7),
      ]),
    );
  }
});
