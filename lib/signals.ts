import { check, shuffled } from './common';
import type { Match } from './games';

export const signalsGame = {
  id: 'signals',
  title: 'Secret Signals',
  category: 'Co-op',
  min: 25,
  rounds: 10,
  rules:
    'Fly to the Heart Nebula together. The reader describes a private flight manual on your call or in room chat, then unlocks the pilot’s panel. The pilot taps the symbols in order and sends the signal. Swap roles every mission. A hint or missed signal costs one of three stars, down to one. After two hints you can let autopilot finish for zero.',
} as const;
export const signalNames = ['Sun', 'Heart', 'Bolt', 'Moon', 'Paw', 'Leaf', 'Fish', 'Star', 'Cloud'];
export const flights = [
  {
    title: 'Wake the engines',
    rule: 'Press the three symbols in the order the reader gives them.',
    line: 'The engines purr. A tiny paper ticket pops out for a picnic in the Heart Nebula.',
    ask: 'Which snack would you hide in my spacesuit?',
  },
  {
    title: 'Echo tunnel',
    rule: 'The tunnel plays everything backwards. Tap the four symbols from last to first.',
    line: 'Our ship sails through an echo of the first laugh we ever shared.',
    ask: 'What do I do that always makes you laugh?',
  },
  {
    title: 'Moonwalk',
    rule: 'Press the starting symbol. Move one square for each direction and press every landing.',
    line: 'A trail of paw prints appears on the moon. Somebody beat us to the perfect picnic spot.',
    ask: 'What would you write in the moon dust for me?',
  },
  {
    title: 'The missing crew',
    rule: 'Skip all six symbols on the reader’s list. Press the other three from left to right, row by row, starting at the top.',
    line: 'Three stowaways climb out of a biscuit tin and vote to come with us.',
    ask: 'What would we name our tiny space crew?',
  },
  {
    title: 'Mirror lake',
    rule: 'For each symbol, tap its reflection in the same row. Left and right swap places. The middle column stays put.',
    line: 'Our reflections in the lake wave back a second too late.',
    ask: 'Which of my habits have you picked up?',
  },
  {
    title: 'Solar boost',
    rule: 'Find the four named symbols. Press them in order of power, lowest number first.',
    line: 'The solar sails fill with light. We have just enough power to warm up dessert.',
    ask: 'If we could order any dessert right now, what would we share?',
  },
  {
    title: 'Crossed orbits',
    rule: 'Each pair gives one button. Use the row of the first symbol and the column of the second. Tap where they meet.',
    line: 'Two shooting stars cross over our ship. We each get a wish.',
    ask: 'What would you wish for us a year from today?',
  },
  {
    title: 'Twin suns',
    rule: 'Choose one symbol per pair. For pairs 1 and 3 press the higher power. For pairs 2 and 4 press the lower power.',
    line: 'Both suns set at once. We find a note on our ticket that says “Bring a blanket”.',
    ask: 'Where would we watch a sunset together back home?',
  },
  {
    title: 'Gravity shift',
    rule: 'For each symbol, turn its position a quarter turn clockwise around the centre. Top left becomes top right. Tap the new position on the original panel.',
    line: 'A gentle spin sends the picnic basket floating across the cabin. We catch it together.',
    ask: 'What would be the funniest thing to try in zero gravity?',
  },
  {
    title: 'Heart Nebula',
    rule: 'Follow the four instructions in order. Each one gives a single button on the original panel.',
    line: 'The ticket unfolds into a picnic blanket. Under a sky of pink stars, our favourite table is finally ready.',
    ask: 'What would make our next real date feel like this one?',
  },
];

type Readout = { label: string; icons: number[] };
type Entry = { title: string; reader: number; stars: number; sequence: string };
export type SignalsState = {
  reader: number;
  // The manual and the panel are delivered to different seats.
  manual: Readout[];
  panel: number[];
  power: number[];
  solution: number[];
  picks: number[];
  count: number;
  log: Entry[];
  hints: number;
  misses: number;
  step: number;
  wrong: boolean;
};
export type SignalsMove = {
  type: 'signals';
  action: 'brief' | 'repeat' | 'pick' | 'undo' | 'check' | 'hint' | 'solve';
  round: number;
  step: number;
  symbol?: number;
};
const all = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const row = (n: number) => Math.floor(n / 3);
const col = (n: number) => n % 3;
const mirror = (n: number) => row(n) * 3 + 2 - col(n);
const clockwise = (n: number) => col(n) * 3 + 2 - row(n);
const choose = (values: number[]) => shuffled(values)[0];

// Build each manual from a fresh physical layout. Each station is used at
// most once so the pilot can lock a single button for every step.
function build(round: number) {
  const panel = shuffled(all),
    power = [5, 7].includes(round) ? shuffled(all).map((i) => i + 1) : [];
  const positions = shuffled(all),
    manual: Readout[] = [];
  const symbols = (cells: number[]) => cells.map((i) => panel[i]);
  const line = (label: string, cells: number[]) => manual.push({ label, icons: symbols(cells) });
  function cross(cell: number, label: string) {
    line(label, [
      choose(all.filter((i) => i !== cell && row(i) === row(cell))),
      choose(all.filter((i) => i !== cell && col(i) === col(cell))),
    ]);
  }
  const offCentre = positions.filter((i) => i !== 4);
  let path = positions.slice(0, 4);
  switch (round) {
    case 0:
      path = path.slice(0, 3);
      line('Press in order', path);
      break;
    case 1:
      line('Read left to right', path.slice().reverse());
      break;
    case 2: {
      const walk = (start: number[]): number[] => {
        if (start.length === 5) return start;
        const here = start.at(-1)!;
        for (const i of shuffled(all)) {
          if (start.includes(i) || Math.abs(row(here) - row(i)) + Math.abs(col(here) - col(i)) !== 1)
            continue;
          const answer = walk([...start, i]);
          if (answer.length) return answer;
        }
        return [];
      };
      path = walk([positions[0]]);
      line('Start on', [path[0]]);
      const direction: Record<number, string> = { 1: 'Right', '-1': 'Left', 3: 'Down', '-3': 'Up' };
      line(
        path
          .slice(1)
          .map((n, i) => direction[n - path[i]])
          .join(' · '),
        [],
      );
      break;
    }
    case 3:
      line('Leave these alone', positions.slice(3));
      path = positions.slice(0, 3).sort((a, b) => a - b);
      break;
    case 4:
      line('Reflect each of these', path.map(mirror));
      break;
    case 5:
      line('Check these power levels', path);
      path.sort((a, b) => power[a] - power[b]);
      break;
    case 6:
      path = path.slice(0, 3);
      path.forEach((cell, i) => cross(cell, 'Pair ' + (i + 1)));
      break;
    case 7:
      path = [];
      for (let i = 0; i < 4; i++) {
        const [a, b] = positions.slice(i * 2, i * 2 + 2);
        line('Pair ' + (i + 1), [a, b]);
        path.push(power[a] > power[b] === (i % 2 === 0) ? a : b);
      }
      break;
    case 8:
      line('Turn each position', offCentre.slice(0, 4));
      path = offCentre.slice(0, 4).map(clockwise);
      break;
    case 9: {
      const [a, b, c, d] = offCentre;
      path = [a, b, c, d];
      line('1 · Mirror left and right', [mirror(a)]);
      cross(b, '2 · First symbol’s row, second symbol’s column');
      line('3 · Turn halfway around the centre', [8 - c]);
      line('4 · Turn a quarter clockwise', [all.find((i) => clockwise(i) === d)!]);
      break;
    }
  }
  return { manual, panel, power, solution: symbols(path), count: path.length };
}
export function prepareSignals(m: Match) {
  const reader = (m.starter + m.round) % 2;
  m.turn = reader;
  m.signals = {
    ...build(m.round),
    reader,
    step: 0,
    misses: 0,
    hints: 0,
    wrong: false,
    picks: [],
    log: m.signals?.log ?? [],
  };
}

export function hideSignals(v: Match, seat: number) {
  const s = v.signals!;
  if (!v.revealed)
    v.signals = { ...s, solution: [], ...(s.reader === seat ? { panel: [], power: [] } : { manual: [] }) };
}
export function signalsActions(m: Match): SignalsMove[] {
  const s = m.signals;
  if (!s || m.revealed || m.finished) return [];
  const make = (action: SignalsMove['action'], symbol?: number): SignalsMove => ({
    type: 'signals',
    action,
    step: s.step,
    round: m.round,
    symbol,
  });
  if (m.turn === s.reader) return [make('brief')];
  const choices: SignalsMove[] = [];
  if (s.picks.length === s.count) choices.push(make('check'));
  choices.push(make(s.hints < 2 ? 'hint' : 'solve'));
  if (s.picks.length < s.count)
    for (const icon of all) if (!s.picks.includes(icon)) choices.push(make('pick', icon));
  if (s.picks.length > s.hints) choices.push(make('undo'));
  choices.push(make('repeat'));
  return choices;
}
export function moveSignals(m: Match, seat: number, move: SignalsMove) {
  const s = m.signals;
  check(
    s && seat === m.turn && move.type === 'signals' && move.round === m.round && move.step === s.step,
    'Wait for your turn.',
  );
  check(
    signalsActions(m).some((v) => v.action === move.action && v.symbol === move.symbol),
    'Choose an available control.',
  );
  s.step++;
  s.wrong = false;
  if (move.action === 'brief' || move.action === 'repeat') {
    m.turn = 1 - seat;
    return;
  }
  if (move.action === 'pick') {
    s.picks.push(move.symbol!);
    return;
  }
  if (move.action === 'undo') {
    s.picks.pop();
    return;
  }
  if (move.action === 'hint') {
    s.hints++;
    s.picks = s.solution.slice(0, s.hints);
    return;
  }
  if (move.action === 'check' && s.picks.some((val, i) => val !== s.solution[i])) {
    s.misses++;
    s.wrong = true;
    s.picks = s.solution.slice(0, s.hints);
    return;
  }
  const stars = move.action === 'solve' ? 0 : Math.max(1, 3 - s.hints - s.misses);
  s.picks = s.solution.slice();
  s.log.push({
    title: flights[m.round].title,
    reader: s.reader,
    stars,
    sequence: s.solution.map((v) => signalNames[v]).join(' · '),
  });
  m.score += stars;
  m.correct = stars > 0;
  m.revealed = true;
}
