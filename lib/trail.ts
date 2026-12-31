import type { Match } from './games';
import { check } from './common';

export const trailGame = {
  id: 'trail',
  title: 'Paws & Paths',
  category: 'Co-op',
  min: 25,
  rounds: 12,
  rules:
    'Guide both cats to their matching cottages on 12 trails. Take one step per turn or wait. Hold a pad to open its matching gate for your partner. Once inside, a cat can leave a gate even if it closes. Step on a swirl to pop out at the other one. Get both cats home for one star, plus one for each gold star you picked up. Hints and retries are free.',
} as const;

// An alternate pair of bonus stars (+) can change the best route.
// P and B are the cats. Lowercase p and b are their homes. A cat must
// stand on d or m for its partner to enter D or M. @ marks paired portals.
export const trails = [
  {
    title: 'Daisy lane',
    tip: 'Tap a lit square to move. Get both cats home and pick up the two bonus stars.',
    prompt: 'What would our cats be called?',
    rows: ['P.*+p', '.###.', '..#..', 'B+*.b'],
  },
  {
    title: 'The squeeze',
    tip: 'Take turns in the narrow path. Wait to let your partner go first.',
    prompt: 'What’s the smallest place you’d happily share with me?',
    rows: ['P+..B', '##.##', '*+..*', '##.##', 'b...p'],
  },
  {
    title: 'Honey hollow',
    tip: 'Keep one cat on the gold diamond until the other steps into the gate.',
    prompt: 'What’s one little thing I do that makes your day easier?',
    rows: ['P.D.p', '+##.*', '#####', 'B.d.b', '.*##+'],
  },
  {
    title: 'The long way',
    tip: 'Take the scenic route for stars. A cat can leave a gate even if it shuts.',
    prompt: 'Where would we go for a long walk without our phones?',
    rows: ['p.+#*B', '.#.#.#', '*#D#..', '##.#.d', 'P..#.#', '####+b'],
  },
  {
    title: 'Moonrise',
    tip: 'Now the moon pad opens a second gate. Who can reach their pad first?',
    prompt: 'What’s a tiny adventure we could have at midnight?',
    rows: ['P.d.M.p', '#*.###+', '#######', '+##.##*', 'B..Dm.b'],
  },
  {
    title: 'Willow bend',
    tip: 'Use the diamond gate first. Then help your partner through the moon gate.',
    prompt: 'Which of us is more likely to get us lost on a road trip?',
    rows: ['P..#+.b', '##.M.*#', '*#d##.#', '...##.#', 'B#.D.m.', '####+#p'],
  },
  {
    title: 'Firefly pools',
    tip: 'Step on a swirl to jump to its twin. Both ends need to be clear.',
    prompt: 'If we could teleport for dinner tonight, where would we eat?',
    rows: ['P.*#..b', '##.#.##', '...@.+#', '.#####.', 'p.+#@*B'],
  },
  {
    title: 'Treetop lodge',
    tip: 'Get your partner through the gate before you head for the pool.',
    prompt: 'What would you pack for us for a night in a treehouse?',
    rows: ['P..D.*p', '##.#.#+', '*..#.m#', '#######', 'B..M..@', '.##+##.', '..d#@.b'],
  },
  {
    title: 'Star orchard',
    tip: 'You can walk past your own cottage to help your partner.',
    prompt: 'Which fruit would you grow in our garden?',
    rows: ['P.*#*..', '##D###.', 'p..D.+.', '.#.###.', 'd#m###M', '.#####.', 'B.+#b..'],
  },
  {
    title: 'Lavender falls',
    tip: 'Follow the swirls. Work out which cat needs to visit each bank.',
    prompt: 'What’s your favourite place we’ve found by accident?',
    rows: ['P..#@.p', '##.###.', '.d.D*#+', 'B#.####', '*#..m.@', '.######', '+..M..b'],
  },
  {
    title: 'Cloud castle',
    tip: 'Plan the return trip before you leave a pad.',
    prompt: 'What’s one thing we should put on our bucket list?',
    rows: ['P..M.p*', '##.#.##', '.d.#.@+', '.######', '.@.D.m.', '*#.##.#', 'B..#+.b'],
  },
  {
    title: 'Wish upon a star',
    tip: 'Take turns unlocking the gates. Try the moon before the diamond.',
    prompt: 'What would you wish for on a shooting star tonight?',
    rows: ['p*..#@B', '###D#.#', 'm...#*#', '.######', '.#M..d+', '.#.###.', 'P.@#+.b'],
  },
];

type Pair = [number, number];
type Position = { cats: Pair; picked: number };
type TrailLog = { title: string; stars: number; moves: number };
export type TrailState = Position & {
  flip: number;
  step: number;
  moves: number;
  undo: Position[];
  log: TrailLog[];
};
export type TrailMove = {
  type: 'trail';
  step: number;
  action: 'walk' | 'wait' | 'restart' | 'undo';
  cell?: number;
};
export function trailMap(round: number, flip: number) {
  const rows = trails[round].rows.slice();
  if (flip & 1) rows.reverse();
  const cells = rows
    .map((row) => (flip & 2 ? row.split('').reverse().join('') : row))
    .join('')
    .replace(/[+*]/g, (token) => (token === (flip & 4 ? '+' : '*') ? '*' : '.'));
  const cols = rows[0].length;
  const locate = (a: string, b: string): Pair => [cells.indexOf(a), cells.indexOf(b)];
  return {
    cells,
    cols,
    start: locate('P', 'B'),
    homes: locate('p', 'b'),
    pads: locate('d', 'm'),
    pools: [cells.indexOf('@'), cells.lastIndexOf('@')],
    stars: [cells.indexOf('*'), cells.lastIndexOf('*')],
  };
}
type MapData = ReturnType<typeof trailMap>;
const home = (board: MapData, state: Position) => state.cats.every((v, i) => v === board.homes[i]);
const points = (picked: number) => 1 + (picked & 1) + (picked >> 1);

export function prepareTrail(m: Match) {
  const old = m.trail;
  const flip = Math.floor(Math.random() * 8);
  m.trail = {
    flip,
    cats: trailMap(m.stage ?? m.round, flip).start,
    picked: 0,
    step: old?.step ?? 0,
    moves: 0,
    undo: [],
    log: old?.log ?? [],
  };
  m.turn = (m.starter + m.round) % 2;
}

export function openGate(board: MapData, cats: number[], cell: number) {
  const gate = 'DM'.indexOf(board.cells[cell]);
  return gate < 0 || cats.includes(board.pads[gate]);
}

function moves(board: MapData, s: Position, seat: number) {
  const from = s.cats[seat],
    other = s.cats[1 - seat],
    w = board.cols;
  const options = [from - w, from + w];
  if (from % w > 0) options.push(from - 1);
  if (from % w < w - 1) options.push(from + 1);
  const result: { cell: number; after: Position }[] = [];
  for (const cell of options) {
    const tile = board.cells[cell];
    if (!tile || tile === '#' || cell === other || !openGate(board, [other], cell)) continue;
    const to = tile === '@' ? board.pools[1 - board.pools.indexOf(cell)] : cell;
    if (to === other || to === from) continue;
    const cats: Pair = seat === 0 ? [to, other] : [other, to];
    result.push({
      cell,
      after: { cats, picked: tile === '*' ? s.picked | (1 << board.stars.indexOf(cell)) : s.picked },
    });
  }
  return result;
}
export function trailTargets(m: Match) {
  const s = m.trail;
  return !s || m.revealed || m.finished
    ? []
    : moves(trailMap(m.stage ?? m.round, s.flip), s, m.turn).map((x) => x.cell);
}

// Search only when asked. The board is at most 49 cells, so the two cat
// positions, two stars and next turn give fewer than 20,000 distinct states.
// Keep the best reachable finish even if someone left a star behind a gate.
export function trailHint(m: Match): { move: TrailMove; stars: number } {
  const s = m.trail!;
  const board = trailMap(m.stage ?? m.round, s.flip);
  const queue: { pos: Position; turn: number; first?: number }[] = [{ pos: s, turn: m.turn }];
  const seen = new Set<number>();
  let best = -1;
  let bestFirst = -1;
  for (let i = 0; i < queue.length; i++) {
    const { pos, turn, first } = queue[i];
    if (home(board, pos)) {
      const count = points(pos.picked);
      if (count > best) {
        best = count;
        bestFirst = first!;
      }
      if (count === 3) break;
      continue;
    }
    const follow = (cell: number, after: Position) => {
      const n = ((after.cats[0] * board.cells.length + after.cats[1]) * 4 + after.picked) * 2 + (1 - turn);
      if (seen.has(n)) return;
      seen.add(n);
      queue.push({ pos: after, turn: 1 - turn, first: first ?? cell });
    };
    // Prefer holding a pad or staying home over taking a pointless detour.
    const keep = board.homes[turn] === pos.cats[turn] || board.pads.includes(pos.cats[turn]);
    const previous = i === 0 ? s.undo.at(-2)?.cats[turn] : undefined;
    if (keep) follow(-1, pos);
    const targets = moves(board, pos, turn);
    for (const { cell, after } of targets) if (cell !== previous) follow(cell, after);
    if (!keep) follow(-1, pos);
    for (const { cell, after } of targets) if (cell === previous) follow(cell, after);
  }
  const move: TrailMove = {
    type: 'trail',
    step: s.step,
    action: best < 0 ? 'restart' : bestFirst < 0 ? 'wait' : 'walk',
  };
  if (move.action === 'walk') move.cell = bestFirst;
  return { move, stars: Math.max(0, best) };
}
export const bestTrailMove = (m: Match) => trailHint(m).move;
export function moveTrail(m: Match, seat: number, a: TrailMove) {
  const s = m.trail;
  check(
    s && !m.finished && !m.revealed && a.type === 'trail' && s.step === a.step && m.turn === seat,
    'Wait for your turn.',
  );
  const board = trailMap(m.stage ?? m.round, s.flip);
  if (a.action === 'restart') {
    check(s.moves > 0);
    s.cats = board.start;
    s.picked = 0;
    s.moves = 0;
    s.undo = [];
    m.turn = (m.starter + m.round) % 2;
  } else if (a.action === 'undo') {
    check(s.undo.length > 0);
    const prev = s.undo.pop()!;
    s.cats = prev.cats;
    s.picked = prev.picked;
    s.moves--;
    m.turn = 1 - seat;
  } else {
    check(a.action === 'walk' || a.action === 'wait');
    let next: Position | undefined;
    if (a.action === 'walk') next = moves(board, s, seat).find((x) => x.cell === a.cell)?.after;
    else next = { cats: s.cats, picked: s.picked };
    check(next, 'Pick a lit square beside your cat.');
    s.undo.push({ cats: s.cats, picked: s.picked });
    if (s.undo.length > 50) s.undo.shift();
    s.cats = next.cats;
    s.picked = next.picked;
    s.moves++;
    m.turn = 1 - seat;
    if (home(board, s)) {
      const stars = points(s.picked);
      s.log.push({ title: trails[m.stage ?? m.round].title, stars, moves: s.moves });
      m.score += stars;
      m.revealed = true;
      m.correct = true;
    }
  }
  s.step++;
}
// The entire map and both cats are public. The next map rolls on advance.
export function hideTrail(_v: Match, _seat: number) {}
