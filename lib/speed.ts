import { roundCount } from './length';
import type { Match } from './games';
import { check, shuffled } from './common';

export const lap = 18,
  finish = lap * 2;
export const speedGame = {
  id: 'speed',
  title: 'Starlight Speedway',
  category: 'Classics',
  min: 25,
  rounds: 8,
  rules:
    'Race two laps on each of eight tracks. Charge moves 2 and adds a nitro can, up to 3. Nitro spends a can to move 5. Changing lanes costs 1 space. Cones stop you early. Drift moves 3, switches for free and ignores cones. Land on a gold bolt to jump 2 extra spaces, even over cones. Each bolt works once for either player. Both drivers get equal turns. The car that goes furthest past the line takes 2 points, ties earn 1 each.',
} as const;

// Both lanes share the same 18 checkpoints. Positive arrays refer to spaces
// after the chequered line, in order of travel.
type Circuit = { title: string; cones: number[][]; boosts: number[][]; asks: string[] };
export const speedCircuits: Circuit[] = [
  {
    title: 'Palm Bay',
    cones: [
      [8, 14],
      [6, 11],
    ],
    boosts: [
      [3, 10, 16],
      [4, 9, 13],
    ],
    asks: [
      'What would our perfect beach picnic look like?',
      'Road trip snack stop! What are you picking for me?',
    ],
  },
  {
    title: 'Candy Loop',
    cones: [
      [5, 8, 16],
      [3, 10, 14],
    ],
    boosts: [
      [2, 9, 14],
      [5, 8, 12],
    ],
    asks: [
      'If you made me a signature ice cream, what would be in it?',
      'Name a dessert you’d drive all the way across town for.',
    ],
  },
  {
    title: 'Cherry Park',
    cones: [
      [4, 10, 13],
      [6, 9, 15],
    ],
    boosts: [
      [3, 7, 11, 16],
      [2, 5, 10, 13],
    ],
    asks: [
      'Which flower reminds you of me?',
      'We have the afternoon off and the park to ourselves. What’s our plan?',
    ],
  },
  {
    title: 'Snowcap Pass',
    cones: [
      [3, 7, 9, 14],
      [5, 8, 12, 16],
    ],
    boosts: [
      [5, 11, 16],
      [3, 10, 14],
    ],
    asks: [
      'Who’s starting the snowball fight?',
      'A log cabin, snowy mountains and no internet. What could we do all day?',
    ],
  },
  {
    title: 'Cactus Run',
    cones: [
      [6, 9, 12, 16],
      [4, 7, 14, 15],
    ],
    boosts: [
      [2, 7, 10, 14],
      [3, 5, 9, 12],
    ],
    asks: [
      'You can take two things into the desert with me. What are they?',
      'Which one of us would insist they knew a shortcut?',
    ],
  },
  {
    title: 'Cloud Nine',
    cones: [
      [4, 8, 11, 14],
      [5, 9, 13, 16],
    ],
    boosts: [
      [2, 7, 10, 13, 16],
      [3, 6, 8, 11, 14],
    ],
    asks: [
      'If this car could fly, where should we go tonight?',
      'What tiny thing I do makes you feel on top of the world?',
    ],
  },
  {
    title: 'Coral Circuit',
    cones: [
      [3, 7, 10, 12, 15],
      [5, 6, 9, 13, 14],
    ],
    boosts: [
      [5, 8, 11, 16],
      [2, 7, 10, 12],
    ],
    asks: [
      'What would we name our little boat?',
      'If we could breathe underwater for a day, what should we explore?',
    ],
  },
  {
    title: 'Moonbeam Mile',
    cones: [
      [4, 6, 10, 13, 16],
      [3, 7, 9, 12, 15],
    ],
    boosts: [
      [2, 5, 8, 11, 14],
      [4, 6, 10, 13, 16],
    ],
    asks: [
      'We’re on the podium. What’s our joint victory pose?',
      'We just won a trip for two. Where are we going?',
    ],
  },
];

export const gears = ['charge', 'drift', 'nitro'] as const;
export type Gear = (typeof gears)[number];
export type SpeedMove = { type: 'speed'; step: number; lane: number; gear: Gear };
type Drive = {
  seat: number;
  from: number;
  startLane: number;
  lane: number;
  gear: Gear;
  stop: number;
  boost: boolean;
  braked: boolean;
  gain: number;
  fuel: number;
  switched: boolean;
};
export type SpeedState = {
  step: number;
  distance: number[];
  lane: number[];
  fuel: number[];
  cones: number[][];
  boosts: number[][];
  last?: Drive;
  track?: number;
  locked?: number;
  pending?: Pick<SpeedMove, 'gear' | 'lane'>;
  pair?: Drive[];
  turns: number;
  prompt: string;
  log: { title: string; distance: number[]; winner: number; turns: number }[];
};

export function prepareSpeed(m: Match) {
  const prev = m.speed;
  // A relaxed opening circuit, a technical middle and a coral or moonlit finale.
  const trackId = m.quick
    ? shuffled(
        [
          [0, 1, 2],
          [3, 4, 5],
          [6, 7],
        ][m.round],
      )[0]
    : m.round;
  const track = speedCircuits[trackId];
  const direction = shuffled([1, -1])[0];
  const lanes = shuffled([0, 1]);
  const place = (list: number[][]) => lanes.map((i) => list[i].map((n) => (direction > 0 ? n : lap - n)));
  const cones = place(track.cones),
    boosts = place(track.boosts);
  // Relocate one pad per lane so the ideal route changes on rematches.
  for (const lane of [0, 1]) {
    const available = Array.from({ length: 15 }, (_, i) => i + 2).filter(
      (n) => !cones[lane].includes(n) && !boosts[lane].includes(n),
    );
    boosts[lane][shuffled(boosts[lane].map((_, i) => i))[0]] = shuffled(available)[0];
  }
  const start = shuffled([0, 1])[0];
  m.speed = {
    step: prev?.step ?? 0,
    track: trackId,
    distance: [0, 0],
    lane: [start, 1 - start],
    fuel: [1, 1],
    cones,
    boosts,
    turns: 0,
    prompt: shuffled(track.asks)[0],
    log: prev?.log ?? [],
  };
  m.turn = (m.starter + m.round) % 2;
}

// The client previews and animates exactly what the server will accept.
export function speedPreview(s: SpeedState, seat: number, lane: number, gear: Gear): Drive {
  const startLane = s.lane[seat],
    from = s.distance[seat];
  const switched = startLane !== lane && gear !== 'drift';
  const base = gear === 'charge' ? 2 : gear === 'drift' ? 3 : 5;
  const target = from + base - Number(switched);
  let stop = target;
  // The distance past the finish is a tie-breaker, not the start of a third lap.
  for (let n = from + 1; gear !== 'drift' && n < target && n < finish; n++) {
    if (s.cones[lane].includes(n % lap)) {
      stop = n;
      break;
    }
  }
  const boost = stop < finish && s.boosts[lane].includes(stop % lap);
  const gain = stop - from + (boost ? 2 : 0);
  const fuel = Math.min(3, s.fuel[seat] + Number(gear === 'charge') - Number(gear === 'nitro'));
  return { seat, from, startLane, lane, gear, stop, boost, gain, braked: stop < target, fuel, switched };
}
export function speedActions(m: Match, seat = m.turn): SpeedMove[] {
  const s = m.speed;
  if (!s || m.finished || m.revealed || (m.quick ? s.locked === seat : seat !== m.turn)) return [];
  const options: SpeedMove[] = [];
  for (const lane of [s.lane[seat], 1 - s.lane[seat]])
    for (const gear of gears)
      if (gear !== 'nitro' || s.fuel[seat] > 0) options.push({ type: 'speed', step: s.step, lane, gear });
  const gain = (a: SpeedMove) => speedPreview(s, seat, a.lane, a.gear).gain;
  return options.sort((a, b) => gain(b) - gain(a));
}

export function moveSpeed(m: Match, seat: number, a: SpeedMove) {
  const s = m.speed;
  check(
    s &&
      (seat === 0 || seat === 1) &&
      (m.quick ? s.locked !== seat : m.turn === seat) &&
      !m.revealed &&
      !m.finished &&
      a.type === 'speed' &&
      s.step === a.step,
    'Wait for your turn.',
  );
  check((a.lane === 0 || a.lane === 1) && gears.includes(a.gear), 'Pick a lane and a gear.');
  check(a.gear !== 'nitro' || s.fuel[seat] > 0, 'Charge your nitro first.');
  if (m.quick && s.locked === undefined) {
    // The other driver may have submitted the same step before this move arrived.
    s.pending = { lane: a.lane, gear: a.gear };
    s.locked = seat;
    m.turn = 1 - seat;
    return;
  }
  // Both previews must read the same board. If both cars hit a bolt together
  // they each get +2, then it disappears from the shared track.
  const drives = (m.quick ? [0, 1] : [seat]).map((i) => {
    const choice = i === seat ? a : s.pending!;
    return speedPreview(s, i, choice.lane, choice.gear);
  });
  if (m.quick) {
    s.pair = drives;
    delete s.locked;
    delete s.pending;
  }
  s.step++;
  s.turns += drives.length;
  s.last = drives[0];
  for (const drive of drives) {
    s.fuel[drive.seat] = drive.fuel;
    s.lane[drive.seat] = drive.lane;
    s.distance[drive.seat] += drive.gain;
    if (drive.boost) s.boosts[drive.lane] = s.boosts[drive.lane].filter((n) => n !== drive.stop % lap);
  }
  // On a shared device the second driver starts the next pair of moves.
  m.turn = m.quick ? seat : 1 - seat;
  // Award the race only after both drivers have taken the same number of turns.
  if (s.turns % 2 || Math.max(...s.distance) < finish) return;
  const [left, right] = s.distance;
  const winner = left === right ? -1 : Number(right > left);
  if (winner === -1) {
    m.points[0]++;
    m.points[1]++;
  } else m.points[winner] += 2;
  s.log.push({
    title: speedCircuits[s.track ?? m.round].title,
    distance: [...s.distance],
    winner,
    turns: s.turns / 2,
  });
  m.revealed = true;
  if (m.round + 1 === roundCount(m))
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}
export function hideSpeed(m: Match, _seat: number) {
  if (m.speed?.pending) {
    m.speed = { ...m.speed };
    delete m.speed.pending;
  }
}
