import { check, shuffled } from './common';
import type { Match } from './games';

export const expressGame = {
  id: 'express',
  title: 'Midnight Express',
  category: 'Co-op',
  min: 30,
  rounds: 8,
  rules:
    'Follow a trail of pressed flowers to a secret date on a night train. Talk through eight puzzles together and take turns entering your solution. Tap a pick again to remove it. Each chapter earns three stars, losing one per hint or wrong guess down to one. After two hints the conductor can solve it for you for zero stars.',
} as const;

type Puzzle = {
  title: string;
  scene: string;
  clues: string[];
  task: string;
  options: string[];
  solution: number[];
  help: string[];
  explanation: string;
  unordered?: boolean;
  map?: { walls: number[]; key: number; letter: number; start: number; exit: number };
};
export type ExpressState = Puzzle & {
  count: number;
  picks: number[];
  hints: string[];
  step: number;
  misses: number;
  wrong: boolean;
  log: { flower: string; stars: number }[];
};
export type ExpressMove = {
  type: 'express';
  round: number;
  step: number;
  action: 'pick' | 'clear' | 'check' | 'hint' | 'solve';
  option?: number;
};
const flowers = ['Rose', 'Iris', 'Daisy', 'Poppy', 'Lilac', 'Lily', 'Orchid', 'Aster', 'Dahlia', 'Tulip'];
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const triples = (n: number) => {
  const result: number[][] = [];
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) result.push([a, b, c]);
  return result;
};
function labels(items: string[], answer: string[]) {
  const options = shuffled(items);
  return { options, solution: answer.map((a) => options.indexOf(a)) };
}
function carriages(): Puzzle {
  const cars = shuffled(['Mail', 'Sleeper', 'Dining', 'Lounge', 'Library', 'Bistro', 'Cinema']).slice(0, 5);
  const [a, b, c, d, e] = cars;
  return {
    title: 'The unmarked ticket',
    scene:
      'Your invitation reads “A date for two, hidden on this train. Follow the flowers.” The first bloom is tucked behind a scrambled train diagram.',
    clues: shuffled([
      `Exactly two cars separate ${a} and ${d}.`,
      `${b} comes immediately after ${a}.`,
      `${c} comes after ${a} and before ${d}.`,
      `${e} comes after ${c}.`,
    ]),
    task: 'Tap all five cars in order from front to back.',
    ...labels(cars, cars),
    help: [
      `${a} must be first or second. Who could go in front of it?`,
      `Nobody can go before ${a}. Put ${d} fourth.`,
    ],
    explanation: `Every car follows ${a}, so ${d} is fourth. ${b} sits second, leaving third for ${c} and fifth for ${e}.`,
  };
}
function receipt(): Puzzle {
  const food = shuffled(['Tart', 'Toast', 'Scone', 'Waffle', 'Figs']);
  const drinks = shuffled(['Tea', 'Cocoa', 'Latte']);
  const prices = shuffled([2, 3, 4, 5, 6, 7, 8, 9]);
  const options = [...food, ...drinks].map((x, i) => x + ' · £' + prices[i]);
  const sum = (trio: number[]) => trio.reduce((s, i) => s + prices[i], 0);
  const sets = triples(8).filter(([, b, c]) => b < 5 && c >= 5);
  const solution = pick(sets.filter((s) => sets.filter((t) => sum(t) === sum(s)).length === 1));
  return {
    title: 'Breakfast at dusk',
    scene:
      'The conductor offers you a booth for two. A flower is pressed into the book of receipts. The chef needs your order to find the right page.',
    clues: [
      `Your receipt totals exactly £${sum(solution)}.`,
      'You shared two different dishes and one drink.',
      'The drinks are Tea, Cocoa and Latte.',
    ],
    task: 'Pick the three items on your bill.',
    options,
    solution,
    unordered: true,
    help: [
      'Subtract each possible drink price from the bill. Which pair of dishes could cover the rest?',
      `You ordered ${drinks[solution[2] - 5]}. The food cost £${sum(solution) - prices[solution[2]]}.`,
    ],
    explanation: `Only ${drinks[solution[2] - 5]} leaves a possible pair. £${solution.map((i) => prices[i]).join(' + £')} comes to £${sum(solution)}.`,
  };
}
function station(): Puzzle {
  const time = (n: number) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  const watch = pick([1330, 1335, 1345, 1360, 1370, 1385]),
    late = pick([5, 10, 15]),
    run = pick([35, 45, 55]),
    pause = pick([10, 15, 20]),
    last = pick([20, 25, 30]);
  const arrival = watch + late,
    departure = arrival - run - pause - last;
  const offset = pick([2, 3, 4, 5]);
  const choices = Array.from({ length: 8 }, (_, i) => time(departure - 5 * offset + 5 * i));
  return {
    title: 'The stopped watch',
    scene:
      'A stationmaster slipped the next flower into an envelope marked with the departure time from Willow Bay.',
    clues: [
      `A watch running ${late} minutes slow stopped at ${time(watch)} as the train arrived at Moss End.`,
      `From Willow Bay it ran for ${run} minutes, then waited ${pause} minutes at the bridge.`,
      `The last stretch took ${last} minutes.`,
    ],
    task: 'When did the train leave Willow Bay?',
    ...labels(choices, [time(departure)]),
    help: [
      'A slow watch shows an earlier time. Correct it before working backwards.',
      `Arrival was at ${time(arrival)}. Include the stop in your total.`,
    ],
    explanation: `The train arrived at ${time(arrival)}. Subtract all ${run + pause + last} minutes, including the stop, to get ${time(departure)}.`,
  };
}
function warehouse(): Puzzle {
  const routes = [
    [[1, 3, 7], 10, 8, [0, 4, 5, 6, 10, 9, 8, 12, 13, 14, 15]],
    [[1, 3, 12], 8, 5, [0, 4, 8, 9, 5, 6, 7, 11, 10, 14, 15]],
    [[1, 8, 12], 9, 2, [0, 4, 5, 9, 10, 6, 2, 3, 7, 11, 15]],
  ] as const;
  const [walls, key, letter, path] = pick(routes);
  const flip = Math.random() < 0.5,
    mirror = Math.random() < 0.5,
    transpose = Math.random() < 0.5;
  function orient(n: number) {
    const x = mirror ? 3 - (n % 4) : n % 4,
      y = flip ? 3 - Math.floor(n / 4) : Math.floor(n / 4);
    return transpose ? 4 * x + y : 4 * y + x;
  }
  const options = Array.from({ length: 16 }, (_, i) => 'ABCD'[Math.floor(i / 4)] + (1 + (i % 4)));
  const solution = path.map(orient);
  const address = (i: number) => options[orient(i)];
  return {
    title: 'The post room',
    scene: 'A letter with a flower seal lies behind a locked grille. Your lamp will last exactly ten steps.',
    clues: [
      'Move up, down, left or right. Avoid crates and never revisit a square.',
      'Collect the key, then the letter, then reach the door on step ten.',
    ],
    task: 'Trace ten steps from the start. Tap a step to undo it and the steps after it.',
    options,
    solution,
    map: {
      walls: walls.map(orient),
      key: orient(key),
      letter: orient(letter),
      start: orient(0),
      exit: orient(15),
    },
    help: [
      `Aim to reach the key at ${address(key)} on step ${solution.indexOf(orient(key))}.`,
      `From the start, go to ${solution
        .slice(1, 6)
        .map((i) => options[i])
        .join(' → ')}.`,
    ],
    explanation: `The key at ${address(key)} opens the grille at ${address(letter)}. You make it out with the last flicker of light.`,
  };
}
function luggage(): Puzzle {
  const bags = shuffled(['Coral', 'Lime', 'Plum', 'Gold', 'Blue', 'Red']).slice(0, 4);
  const weights = shuffled([3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 4);
  const pairs = [
    [0, 1],
    [1, 2],
    [2, 0],
    [2, 3],
  ].map(([i, j]) => `${bags[i]} + ${bags[j]} = ${weights[i] + weights[j]} kg`);
  const solution = [0, 1, 2, 3].sort((a, b) => weights[a] - weights[b]);
  return {
    title: 'The luggage lift',
    scene: 'Four suitcases are keeping the lift from closing. A paper flower is caught in its doors.',
    clues: shuffled(pairs),
    task: 'Load all four bags, lightest first.',
    options: bags,
    solution,
    help: [
      `Add the three totals without ${bags[3]}. This counts each of the other bags twice.`,
      `All the bags except ${bags[3]} weigh ${weights[0] + weights[1] + weights[2]} kg together. Subtract the ${bags[0]} + ${bags[1]} pair to find ${bags[2]}.`,
    ],
    explanation: solution.map((i) => bags[i] + ' weighs ' + weights[i] + ' kg').join(', ') + '.',
  };
}
function witness(): Puzzle {
  const options = ['Booth 1', 'Booth 2', 'Booth 3', 'Booth 4', 'Booth 5'];
  const [a, b, c, d, e] = shuffled(options);
  return {
    title: 'The midnight players',
    scene: 'A troupe of actors hid the sixth flower in a booth. Only one actor is telling the truth.',
    clues: shuffled([
      `Ada says “It’s in ${b} or ${c}.”`,
      `Fox says “It’s anywhere except ${a}.”`,
      `Lou says “It’s in ${c} or ${d}.”`,
      `Pip says “It’s in ${b} or ${d}.”`,
    ]),
    task: 'Which booth holds your flower?',
    options,
    solution: [options.indexOf(e)],
    help: [
      `Try ${a} first. Would anyone be telling the truth?`,
      `In ${a}, all four actors would be lying. Fox must be truthful. Which of the remaining booths do the others never mention?`,
    ],
    explanation: `If it were in ${a}, everyone would be lying. Fox tells the truth, leaving every other claim false. Only ${e} works.`,
  };
}
function ribbons(): Puzzle {
  const [a, b, c, d, e] = shuffled(['Sun', 'Ring', 'Bell', 'Heart', 'Moon', 'Key', 'Leaf']).slice(0, 5);
  const chain = [a, b, c, b, d, e, d].map((x, i) => x + ' → ' + [b, c, b, d, e, d, 'Star'][i]);
  return {
    title: 'The torn ribbon',
    scene: 'The final flower is tied with seven torn strips. Match the symbols to mend the ribbon.',
    clues: [
      `Start at ${a} and finish at Star. Use every strip once.`,
      'Each strip must begin with the symbol at the end of the previous one. Follow the arrows.',
    ],
    task: 'Tap the seven strips in order.',
    ...labels(chain, chain),
    help: [
      `Leaving ${b} for ${d} too soon strands two strips.`,
      `Start with ${a} → ${b}, then make a loop through ${c} and back to ${b}.`,
    ],
    explanation: `The detours through ${c} and ${e} have to come before the one-way exits from ${b} and ${d}.`,
  };
}
function bouquet(log: ExpressState['log']): Puzzle {
  const options = log.map(({ flower }, i) => `${i + 1} · ${flower}`);
  const sets = triples(7).filter(([a, b, c]) => b > a + 1 && c > b + 1);
  const solution = pick(
    sets.filter(
      ([a, b, c]) => sets.filter(([i, j, k]) => a + b + c === i + j + k && b - a === j - i).length === 1,
    ),
  );
  const [a, b, c] = solution;
  return {
    title: 'The glasshouse key',
    scene:
      'A hidden carriage glows behind frosted glass. Place three flowers from your journey in the brass keyhole to unlock your date.',
    clues: [
      `Their chapter numbers add up to ${a + b + c + 3}.`,
      'No two came from consecutive chapters.',
      `Exactly ${b - a - 1} other ${b - a === 2 ? 'chapter passed' : 'chapters passed'} between the first and second of the three.`,
    ],
    task: 'Pick three flowers in the order you found them.',
    options,
    solution,
    help: [
      'The second number equals the first plus ' +
        (b - a) +
        '. Subtract both from your total to get the last.',
      `Begin with the ${log[a].flower} from chapter ${a + 1}.`,
    ],
    explanation: `${a + 1} + ${b + 1} + ${c + 1} = ${a + b + c + 3}. The flowers turn to brass, the lock clicks and the doors slide open.`,
  };
}
const chapters = [carriages, receipt, station, warehouse, luggage, witness, ribbons, bouquet];
export function prepareExpress(m: Match) {
  const log = m.express?.log ?? [];
  const puzzle = chapters[m.round](log);
  m.express = {
    ...puzzle,
    log,
    step: 0,
    misses: 0,
    wrong: false,
    count: puzzle.solution.length,
    picks: puzzle.map ? [puzzle.map.start] : [],
    hints: [],
  };
}
export function hideExpress(v: Match, _seat: number) {
  if (v.express && !v.revealed) v.express = { ...v.express, solution: [], help: [], explanation: '' };
}
export function moveExpress(m: Match, seat: number, a: ExpressMove) {
  const x = m.express;
  check(x && m.turn === seat && !m.revealed && !m.finished && m.round === a.round && x.step === a.step);
  const start = x.map ? [x.map.start] : [];
  if (a.action === 'pick') {
    const i = a.option;
    check(typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < x.options.length);
    const index = x.picks.indexOf(i);
    if (x.map) {
      const prev = x.picks[x.picks.length - 1];
      check(!x.map.walls.includes(i) && i !== x.map.start);
      if (index !== -1) x.picks.splice(index);
      else {
        check(
          x.picks.length < x.count &&
            Math.abs((i % 4) - (prev % 4)) + Math.abs(Math.floor(i / 4) - Math.floor(prev / 4)) === 1,
          'Pick a neighbouring square.',
        );
        x.picks.push(i);
      }
    } else if (index !== -1) x.picks.splice(index, 1);
    else if (x.count === 1) x.picks = [i];
    else {
      check(x.picks.length < x.count);
      x.picks.push(i);
    }
    x.wrong = false;
  } else if (a.action === 'clear') {
    x.picks = start;
    x.wrong = false;
  } else if (a.action === 'hint') {
    check(x.hints.length < x.help.length);
    x.hints.push(x.help[x.hints.length]);
  } else {
    check(a.action === 'check' || a.action === 'solve');
    if (a.action === 'check') {
      check(x.picks.length === x.count && !x.wrong);
      if (!x.solution.every((value, i) => (x.unordered ? x.picks.includes(value) : x.picks[i] === value))) {
        x.wrong = true;
        x.misses++;
        x.step++;
        return;
      }
    } else check(x.hints.length === 2);
    m.revealed = true;
    m.correct = a.action === 'check';
    const stars = m.correct ? Math.max(1, 3 - x.misses - x.hints.length) : 0;
    m.score += stars;
    x.log.push({
      flower: m.round === 7 ? 'Bouquet' : pick(flowers.filter((s) => !x.log.some((l) => l.flower === s))),
      stars,
    });
    x.picks = x.solution.slice();
    x.wrong = false;
  }
  x.step++;
}
