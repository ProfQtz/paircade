import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Letters, Notes, QuestionsPicker, Compatibility } from '../app/tools/connection';
import {
  beginRun,
  drawPrompt,
  letterPrompts,
  notePrompts,
  messageForCopy,
  questions,
  moods,
  stages,
  scenarios,
  themes,
  results,
} from '../lib/connection-tools';
import { notes } from '../lib/date-prompts3';
import { openWhen } from '../lib/us-decks';
import type { DrawState } from '../lib/prompt-picker';

test('All letter occasions and note starters appear in HTML, each with its own relevant usable example', () => {
  assert.equal(letterPrompts.length, 72);
  assert.equal(notePrompts.length, 100);
  assert.deepEqual(
    letterPrompts.map((p) => p.title),
    openWhen.map((s) => 'Open when ' + s),
  );
  assert.deepEqual(
    notePrompts.map((p) => p.title),
    notes,
  );
  for (const [component, prompts, topics] of [
    [Letters, letterPrompts, 6],
    [Notes, notePrompts, 7],
  ] as const) {
    const html = renderToStaticMarkup(createElement(component));
    assert.equal(new Set(prompts.map((p) => p.topic)).size, topics);
    assert.equal(new Set(prompts.map((p) => p.example)).size, prompts.length);
    assert.equal(html.match(/<details>/g)?.length, topics);
    for (const { title, topic, start, example } of prompts) {
      assert(topic);
      assert(html.includes(title.replaceAll('&', '&amp;').replaceAll("'", '&#x27;')), title);
      assert(example?.length > start.length + 10 && example.startsWith(start));
      assert.doesNotMatch(example, /undefined|\.{3}|…/);
    }
  }
});
test('Letter copy includes the envelope, while a note copies exactly the finished draft', () => {
  const text = 'A little message\nfrom the two of us.';
  assert.equal(messageForCopy(letterPrompts[0], text, true), 'Open when you miss me\n\n' + text);
  assert.equal(messageForCopy(notePrompts[3], text, false), text);
});
test('Every relationship stage and mood has five distinct cards with individual follow-ups', () => {
  assert.equal(questions.length, 75);
  assert.equal(new Set(questions.flatMap((q) => [q.text, q.follow])).size, 150);
  for (const stage of stages)
    for (const mood of moods) {
      const pool = questions.flatMap((q, i) => (q.stage === stage && q.mood === mood ? [i] : []));
      assert.equal(pool.length, 5);
      let state: DrawState = { shown: [], history: [] };
      for (const index of pool) {
        assert(questions[index].text.endsWith('?') && questions[index].follow.endsWith('?'));
        state = drawPrompt(state, pool, (index * 0.79) % 1);
      }
      assert.deepEqual(new Set(state.history), new Set(pool));
      assert.notEqual(state.history.at(-1), drawPrompt(state, pool, 0).history.at(-1));
    }
  const html = renderToStaticMarkup(createElement(QuestionsPicker));
  assert(html.includes('Relationship stage'));
  for (const q of questions) assert(html.includes(q.text), q.text);
});
test('Twelve private quiz questions score matches by category and give both orders the same date suggestion', () => {
  assert.equal(scenarios.length, 12);
  assert.equal(themes.length, 4);
  for (const scenario of scenarios) assert.equal(new Set(scenario.answers).size, 3);
  const quiz = renderToStaticMarkup(createElement(Compatibility));
  assert(quiz.includes(scenarios[0].text) && !quiz.includes('Compare your answers'));
  const a = Array(12).fill(0),
    b = Array(12).fill(1);
  assert.equal(results(a, b).count, 0);
  assert.equal(results(a, a).firstDifference, -1);
  assert.equal(results(a, a).count, 12);
  assert.deepEqual(
    results(a, [0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0]).breakdown.map((g) => g.score),
    [2, 1, 0, 3],
  );
  const plans = new Set();
  for (let x = 0; x < 9; x++)
    for (let y = 0; y < 9; y++) {
      a[0] = x % 3;
      a[2] = Math.floor(x / 3);
      b[0] = y % 3;
      b[2] = Math.floor(y / 3);
      const result = results(a, b);
      assert.deepEqual(result, results(b, a));
      assert(result.plan.length > 75);
      plans.add(result.plan);
    }
  assert.equal(plans.size, 36);
});
test('Changing filters starts a full run, and stepping back across a cycle never repeats immediately', () => {
  const pool = [0, 1, 2, 3, 4];
  let state = drawPrompt(beginRun(0), pool, 0, true);
  assert.equal(state.history[0], 1);
  for (let i = 1; i < pool.length; i++) state = drawPrompt(state, pool, 0);
  assert.deepEqual(new Set(state.history), new Set(pool));
  state = drawPrompt(state, pool, 0);
  state.history.pop();
  assert.equal(state.history.at(-1), 4);
  assert.notEqual(drawPrompt(state, pool, 0.99).history.at(-1), 4);
});
