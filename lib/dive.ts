import type { Match } from './games';
import { check, shuffled } from './common';

export const diveGame = {
  id: 'dive',
  title: 'Deep Sea Duo',
  category: 'Co-op',
  min: 30,
  rounds: 8,
  rules:
    'Share a submarine on eight dives. Take turns tapping a lit square. Photograph the animal by reaching it, then sail back to the red buoy and surface for a star. Each pearl you bring back adds a star. A move uses 1 air, or 2 in kelp. A tank adds 5 once, after the move. Rocks block the way. You can finish on your last breath. Sonar suggests a move. Undo and retries are free.',
} as const;

// Each site has two pairs of potential pearl beds. Only one pair appears per dive.
export const sites = [
  {
    title: 'Tangerine Reef',
    animal: 'Clownfish',
    rows: ['..B..', 'P...p', '.#.#.', 'p...P', '..A..'],
    note: 'A tiny orange nose peeks out of the anemone just as the shutter clicks.',
    talk: ['What made you smile the first time we met?', 'What would we name our submarine?'],
  },
  {
    title: 'Lagoon Lane',
    animal: 'Sea turtle',
    rows: ['B..p.', '.#.~P', 'P.~#.', '.#...', 'p..A.'],
    note: 'A turtle drifts alongside the window, then waves one flipper goodbye.',
    talk: [
      'Which of us would be happier spending a whole day doing nothing on the beach?',
      'Where should we go for a slow Sunday walk?',
    ],
  },
  {
    title: 'Glow Garden',
    animal: 'Moon jelly',
    rows: ['...B.', 'P#~#p', '~.T..', 'p#.#P', 'A....'],
    note: 'For one second the current turns the little jelly into a glowing heart.',
    talk: [
      'What song should play when our submarine launches?',
      'Where would you take me on a date after dark?',
    ],
  },
  {
    title: 'Velvet Canyon',
    animal: 'Manta ray',
    rows: ['.B.#P', 'p#.~.', '.#.#T', 'P~..p', '..#A.'],
    note: 'Two broad fins glide over the glass like wings in slow motion.',
    talk: [
      'What’s one adventure you would try if we went together?',
      'Who would take more photos on our first diving trip?',
    ],
  },
  {
    title: 'Ribbon Forest',
    animal: 'Seahorse',
    rows: ['p.~.B', '.#P#.', '~T#.~', 'P#.Ap', '..~..'],
    note: 'A golden tail curls around a strand of kelp. This one was posing.',
    talk: [
      'What little habit of mine would you recognise anywhere?',
      'What souvenir would tempt us in a seaside town?',
    ],
  },
  {
    title: 'Bubble Springs',
    animal: 'Pufferfish',
    rows: ['P#B.p', '..~#.', '~#T..', 'A.#~P', '.p...'],
    note: 'Your camera catches a rather round fish inspecting its reflection.',
    talk: [
      'Which photo of us can always make you laugh?',
      'What food would arrive in a surprise picnic basket for us?',
    ],
  },
  {
    title: 'Inkstone Ruins',
    animal: 'Octopus',
    rows: ['p..#B', '.#.P.', 'A~#~T', '.#p#.', '..~.P'],
    note: 'An octopus steps out of an old teapot and gives eight little high fives.',
    talk: [
      'If we had eight hands each, what would we cook together?',
      'What would you hide in a time capsule for the two of us?',
    ],
  },
  {
    title: 'Midnight Shelf',
    animal: 'Whale shark',
    rows: ['P..B.', '~#.#p', '.#T~.', 'p~#.#', 'A..~P'],
    note: 'A constellation starts to move. A gentle giant fills the whole viewfinder.',
    talk: [
      'What would we call the next chapter of our adventures?',
      'What moment from this year would you like to relive with me?',
    ],
  },
];

type Position = { at: number; air: number; found: number };
type DiveLog = {
  site?: number;
  title: string;
  animal: string;
  stars: number;
  pearls: number;
  moves: number;
  air: number;
};
export type DiveState = Position & {
  site?: number;
  shortlist?: number[];
  map: string;
  start: number;
  step: number;
  question: string;
  undo: Position[];
  log: DiveLog[];
};
export type DiveMove = {
  type: 'dive';
  step: number;
  action: 'sail' | 'undo' | 'restart' | 'surface' | 'route';
  cell?: number;
};

export function reef(round: number, variant: number) {
  return sites[round].rows
    .map((row) => (variant & 1 ? [...row].reverse().join('') : row))
    .join('')
    .replace(/[Pp]/g, (c) => (c === (variant & 2 ? 'p' : 'P') ? 'P' : '.'))
    .replace('P', '1')
    .replace('P', '2');
}
export const pearlCount = (found: number) => Number(!!(found & 2)) + Number(!!(found & 4));
export const diveStars = (found: number) => (found & 1 ? 1 + pearlCount(found) : 0);
const flag = (tile: string) =>
  tile === 'A' ? 1 : tile === '1' ? 2 : tile === '2' ? 4 : tile === 'T' ? 8 : 0;
export function water(map: string, p: Position, cell: number) {
  const tile = map[cell];
  return flag(tile) & p.found ? '.' : tile;
}
function paths(map: string, p: Position) {
  const options = [p.at - 5, p.at + 5];
  if (p.at % 5 > 0) options.push(p.at - 1);
  if (p.at % 5 < 4) options.push(p.at + 1);
  const next: Position[] = [];
  for (const at of options) {
    const tile = water(map, p, at);
    const cost = tile === '~' ? 2 : 1;
    if (!tile || tile === '#' || p.air < cost) continue;
    next.push({ at, air: p.air - cost + (tile === 'T' ? 5 : 0), found: p.found | flag(tile) });
  }
  return next;
}

// At a given location with the same cargo, extra air always dominates.
// Search the public map for the shortest trip with the most stars.
function sonar(map: string, p: Position) {
  const best = new Int16Array(25 * 16).fill(-1);
  const queue = [{ pos: p, first: -1 }];
  best[p.at * 16 + p.found] = p.air;
  let stars = 0,
    cell = -1;
  for (let i = 0; i < queue.length; i++) {
    const { pos, first } = queue[i];
    if (map[pos.at] === 'B' && diveStars(pos.found) > stars) {
      stars = diveStars(pos.found);
      cell = first;
      if (stars === 3) break;
    }
    for (const q of paths(map, pos)) {
      const code = q.at * 16 + q.found;
      if (best[code] >= q.air) continue;
      best[code] = q.air;
      queue.push({ pos: q, first: first < 0 ? q.at : first });
    }
  }
  return { stars, cell };
}
export function startingAir(map: string, round: number) {
  // Calibrate for the actual route, including detours to the one-use tank.
  let lo = 1,
    hi = 96;
  while (lo < hi) {
    const air = (lo + hi) >> 1;
    if (sonar(map, { at: map.indexOf('B'), found: 0, air }).stars === 3) hi = air;
    else lo = air + 1;
  }
  return lo + [4, 3, 2, 2, 1, 1, 0, 0][round];
}

export function prepareDive(m: Match) {
  if (m.quick && m.round > 0 && m.dive) {
    // Pick two progressively deeper pools of sites. The couple shares the final say.
    const candidates = m.round === 1 ? [1, 2, 3, 4] : [4, 5, 6, 7];
    m.dive.shortlist = shuffled(candidates.filter((id) => !m.dive!.log.some((x) => x.site === id)))
      .slice(0, 3)
      .sort((a, b) => a - b);
    m.turn = (m.starter + m.round - 1) % 2;
    return;
  }
  startDive(m, m.round);
}

function startDive(m: Match, site: number) {
  const s = m.dive;
  const variant = Math.floor(Math.random() * 4);
  const map = reef(site, variant),
    start = startingAir(map, site);
  m.dive = {
    site,
    at: map.indexOf('B'),
    map,
    start,
    air: start,
    step: s?.step ?? 0,
    found: 0,
    question: sites[site].talk[variant & 1],
    undo: [],
    log: s?.log ?? [],
  };
  m.turn = (m.starter + m.round) % 2;
}
export function diveHint(s: DiveState) {
  return sonar(s.map, s);
}
export function diveTargets(s: DiveState) {
  return paths(s.map, s);
}
export function diveActions(m: Match): DiveMove[] {
  const s = m.dive;
  if (!s || m.finished || m.revealed) return [];
  const make = (action: DiveMove['action'], cell?: number): DiveMove => ({
    type: 'dive',
    action,
    cell,
    step: s.step,
  });
  if (s.shortlist) return s.shortlist.map((id) => make('route', id));
  const hint = diveHint(s);
  const moves = paths(s.map, s).map((q) => make('sail', q.at));
  const home = s.map[s.at] === 'B' && !!(s.found & 1);
  if (home) moves.push(make('surface'));
  if (s.undo.length) moves.push(make('undo'), make('restart'));
  if (hint.stars === 0) moves.push(make('surface'));
  const best =
    hint.cell >= 0
      ? moves.findIndex((x) => x.cell === hint.cell)
      : moves.findIndex((x) => x.action === (home ? 'surface' : 'restart'));
  if (best > 0) moves.unshift(...moves.splice(best, 1));
  return moves;
}
export function moveDive(m: Match, seat: number, move: DiveMove) {
  const s = m.dive;
  check(
    s && move.type === 'dive' && !m.finished && !m.revealed && seat === m.turn && move.step === s.step,
    'Wait for your turn.',
  );
  if (s.shortlist) {
    check(
      move.action === 'route' && move.cell !== undefined && s.shortlist.includes(move.cell),
      'Choose a reef on the map.',
    );
    s.step++;
    if (s.shortlist.length === 3) {
      s.shortlist = s.shortlist.filter((id) => id !== move.cell);
      m.turn = 1 - seat;
    } else startDive(m, move.cell);
    return;
  }
  if (move.action === 'sail') {
    const target = paths(s.map, s).find((q) => q.at === move.cell);
    check(target, 'Choose a lit square.');
    s.undo.push({ at: s.at, air: s.air, found: s.found });
    Object.assign(s, target);
    m.turn = 1 - seat;
  } else if (move.action === 'undo') {
    check(s.undo.length > 0);
    Object.assign(s, s.undo.pop()!);
    m.turn = 1 - seat;
  } else if (move.action === 'restart') {
    check(s.undo.length > 0);
    Object.assign(s, { at: s.map.indexOf('B'), air: s.start, found: 0, undo: [] });
    m.turn = (m.starter + m.round) % 2;
  } else {
    check(move.action === 'surface');
    const stars = s.map[s.at] === 'B' ? diveStars(s.found) : 0;
    check(stars > 0 || !diveHint(s).stars, 'Photograph the animal and sail back to the buoy.');
    const { title, animal } = sites[s.site ?? m.round];
    s.log.push({
      site: s.site,
      title,
      animal,
      stars,
      pearls: stars ? pearlCount(s.found) : 0,
      moves: s.undo.length,
      air: s.air,
    });
    m.score += stars;
    m.correct = stars > 0;
    m.revealed = true;
  }
  s.step++;
}
// No concealed tiles. Only the next reef is unknown and rolls on advance.
export function hideDive(_v: Match, _seat: number) {}
