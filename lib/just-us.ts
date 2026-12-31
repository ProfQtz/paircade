import type { Match, Move } from './games';
import { check } from './common';
import { freshIndices } from './rotation';
import { usPrompts } from './us-prompts';
import { bucketIdeas, capsulePrompts, chapters, futurePrompts, openWhen } from './us-decks';
import {
  cardsPerRound,
  futureDay,
  settings,
  stamps,
  usInfo,
  usLimit,
  type UsId,
  type UsPage,
} from './us-info';

const mainDecks = {
  ...usPrompts,
  letters: openWhen,
  bucket: bucketIdeas,
  capsule: capsulePrompts,
  future: futurePrompts,
};
export const usCount = (id: UsId) =>
  id === 'ourstory' ? chapters.reduce((n, c) => n + c.prompts.length, 0) : mainDecks[id].length;
export function usOrder(id: UsId, prior: number[]) {
  const rounds = usInfo(id)!.rounds;
  if (id === 'ourstory')
    return chapters.flatMap((chapter, i) => freshIndices(chapter.prompts.length, 1, prior, i * 100));
  if (id === 'midnight') return [0, 33, 66].flatMap((i) => freshIndices(33, 2, prior, i));
  if (id === 'bucket') {
    // Each page mixes video dates, projects, food, local outings, outdoor ideas and trips.
    const bands = Array.from({ length: 6 }, (_, i) => freshIndices(30, rounds, prior, 30 * i));
    return Array.from({ length: rounds }, (_, i) => bands.map((_, j) => bands[(i + j) % 6][i])).flat();
  }
  return freshIndices(mainDecks[id].length, rounds * cardsPerRound(id), prior);
}
export function prepareUs(m: Match, id: UsId) {
  const u = (m.us ??= { heading: '', pages: [] });
  delete u.setup;
  const r = m.round,
    i = m.order[r];
  m.options = [];
  if (id === 'ourstory') {
    u.heading = chapters[r].title;
    m.prompt = chapters[r].prompts[i - r * 100];
    if (!r) u.setup = 'book';
    return;
  }
  if (id === 'letters' || id === 'bucket') {
    const n = cardsPerRound(id);
    m.options = m.order.slice(n * r, n * (r + 1)).map((k) => mainDecks[id][k]);
    u.heading = id === 'letters' ? 'An envelope for later' : 'One day, together';
    m.prompt = id === 'letters' ? 'Open when…' : 'Which would you like to do together?';
    return;
  }
  m.prompt = mainDecks[id][i];
  u.heading = {
    remember: 'Two sides of one memory',
    adore: 'A little love for you',
    midnight: ['Getting comfortable', 'A little closer', 'After midnight'][Math.floor(r / 2)],
    future: ['In one year', 'In five years', 'In ten years'][r],
    little: 'It means more than you know',
    finish: 'Finish the sentence',
    capsule: 'For our future selves',
    firsts: 'Then & now',
    together: 'Close the distance',
  }[id];
  if (id === 'remember') u.setup = 'moment';
  if (id === 'capsule') u.setup = 'day';
}
function clean(raw: unknown, max = usLimit) {
  check(
    typeof raw === 'string' &&
      raw.length <= max &&
      raw.trim() &&
      !/[\u0000-\u0009\u000b-\u001f\u007f]/.test(raw),
    'Write a short message first.',
  );
  return raw.trim();
}
function parse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    check(false, 'Check your choices.');
  }
}
function entry(m: Match, raw: string) {
  const id = m.id;
  if (id === 'bucket') {
    const picks = parse(raw);
    check(
      Array.isArray(picks) &&
        picks.length <= 6 &&
        new Set(picks).size === picks.length &&
        picks.every((n) => Number.isInteger(n) && n >= 0 && n < m.options.length),
    );
    return JSON.stringify(picks);
  }
  if (id === 'capsule') {
    check(
      raw.startsWith(m.us!.day + '.') &&
        /^\d{4}-\d\d-\d\d\.[A-Za-z0-9+/]{16}\.[A-Za-z0-9+/]{23,}={0,2}$/.test(raw),
      'Please seal your message first.',
    );
    return raw;
  }
  if (['letters', 'firsts', 'adore', 'little', 'together'].includes(id)) {
    const fields = parse(raw);
    check(Array.isArray(fields) && fields.length === 2);
    const first = clean(fields[0], id === 'letters' ? 90 : usLimit);
    if (id === 'little' && fields[1] === '') return first;
    const second = clean(fields[1]);
    if (id === 'letters') return JSON.stringify([first, second]);
    if (id === 'adore' || id === 'together') check((id === 'adore' ? stamps : settings).includes(first));
    if (id === 'little') return first + '\n\nMy turn to treat you · ' + second;
    if (id === 'firsts') return 'Then · ' + first + '\n\nNow · ' + second;
    return first + '\n' + second;
  }
  const text = clean(raw);
  return id === 'finish' ? m.prompt.replace(/…$/, '') + ' ' + text : text;
}
export function moveUs(m: Match, seat: number, move: Move, now: number) {
  const u = m.us!;
  if (move.type === 'usSetup') {
    check(u.setup && seat === m.turn);
    const value = clean(move.value, 120);
    if (u.setup === 'day') {
      check(futureDay(value, now), 'Choose a future date within ten years.');
      u.day = value;
    } else if (u.setup === 'book') u.title = clean(value, 70);
    else m.prompt = value;
    delete u.setup;
    return;
  }
  check(move.type === 'answer' && !u.setup && m.answers[seat] === null);
  const raw = move.answer;
  check(typeof raw === 'string' && raw.length <= 7000);
  const page: UsPage = { heading: u.heading, prompt: m.prompt };
  if (!raw) {
    check(m.id !== 'letters' && m.id !== 'capsule' && m.id !== 'bucket');
    page.skipped = true;
  } else {
    m.answers[seat] = entry(m, raw);
    if (m.answers.includes(null)) return;
    const both = m.answers as string[];
    if (m.id === 'bucket') {
      const sets = both.map((answer) => new Set<number>(JSON.parse(answer)));
      page.matches = m.options.filter((_, i) => sets.every((s) => s.has(i)));
    } else if (m.id === 'letters' || m.id === 'capsule') {
      page.letters = both.map((answer, from) => {
        if (m.id === 'capsule') return { from, label: 'A message for us', day: u.day, body: answer };
        const [label, body] = JSON.parse(answer);
        return { from, label, body };
      });
    } else page.lines = both;
  }
  // Remove both private ballots entirely. Saved cards use only the agreed result.
  m.answers = [null, null];
  u.pages.push(page);
  m.revealed = true;
}
export function hideUs(m: Match, seat: number, local: boolean) {
  if (!m.us) return;
  // A check mark is enough to restore the waiting screen. Deliver only the
  // incoming letter online, and address both explicitly when sharing a phone.
  m.answers = m.answers.map((answer, i) => (answer !== null && i === seat ? 'sent' : null));
  if (m.id === 'letters' && !local)
    m.us = {
      ...m.us,
      pages: m.us.pages.map((p) => ({ ...p, letters: p.letters?.filter((l) => l.from !== seat) })),
    };
}
export function usSummary(m: Match) {
  const pages = (m.us?.pages ?? []).filter((p) => !p.skipped);
  if (m.id === 'bucket') return pages.flatMap((p) => p.matches ?? []).length + ' shared ideas';
  if (m.id === 'capsule') return 'Capsule sealed';
  if (m.id === 'letters') return 'Letters exchanged';
  if (m.id === 'ourstory') return pages.length + ' chapters';
  return pages.length + ' moments together';
}
