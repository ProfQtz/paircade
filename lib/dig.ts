import { roundCount } from './length';
import { check, shuffled } from './common';
import type { Match } from './games';

export const digGame = {
  id: 'dig',
  title: 'Fossil Fever',
  category: 'Classics',
  min: 25,
  rounds: 6,
  rules:
    'Take eight turns each per site. Dig the top tile of any column. You expose the next layer for your partner. Each fossil scores 2 points, or 4 for this site’s favourite. A skull, egg and claw make a museum set worth 6 extra points. Keep spare fossils between sites. Mystery rocks hide amber worth 6 or dust worth 0. Once each per site, use the brush to double a find’s points or the drill to take a buried tile. Most points after six sites wins.',
} as const;

export const digSites = [
  [
    'Fern Valley',
    'Which of us would try to sneak a baby dinosaur home?',
    'What would you name a dinosaur we discovered together?',
  ],
  [
    'Coral Cliffs',
    'Which of us packs for a week on a day trip?',
    'Which beach would you love to get stranded on with me?',
  ],
  [
    'Moonstone Cave',
    'What would you hide in a time capsule for us?',
    'What would a museum of our dates have by the entrance?',
  ],
  [
    'Glacier Lake',
    'Snowy cabin or tropical campsite for our next trip?',
    'What would you make me after a long, cold hike?',
  ],
  [
    'Mango Falls',
    'What snack would you secretly pack for me on a long trek?',
    'What odd souvenir would make you think of me?',
  ],
  [
    'Ember Peak',
    'Which memory of ours would you preserve for a million years?',
    'If I planned a mystery trip, what would you hope I’d picked?',
  ],
];
export const fossilNames = ['Skull', 'Egg', 'Claw', 'Mystery rock'];
export const digColumns = 5,
  digTurns = 16,
  setValue = 6,
  amberValue = 6;
const mystery = 3;
type Tool = 'spade' | 'brush' | 'drill';
export type DigMove = { type: 'dig'; step: number; cell: number; tool: Tool };
type Find = { seat: number; cell: number; tool: Tool; value: number; set: boolean };
export type DigState = {
  step: number;
  turns: number;
  tiles: number[];
  owners: number[];
  // Only excavated amber is included in a room response.
  amber: number[];
  left: number;
  favourite: number;
  brush: boolean[];
  drill: boolean[];
  stock: number[][];
  sets: number[];
  earned: number[];
  last?: Find;
  prompt: string;
  log: { title: string; points: number[] }[];
};

export function prepareDig(m: Match) {
  const old = m.dig;
  // Visit each featured fossil once per three sites. Alternate who gets first choice.
  const seen = old?.favourite;
  const favourites = [0, 1, 2];
  if (m.round % 3 === 0) {
    m.order = shuffled(favourites);
    if (m.order[0] === seen) m.order.reverse();
  }
  const favourite = m.order[m.round % 3];
  const plain = favourites.filter((n) => n !== favourite);
  // Each layer has one featured fossil, one mystery, and three ordinary finds.
  const extras = shuffled([...plain, ...plain]);
  const tiles = extras.flatMap((extra) => shuffled([favourite, mystery, ...plain, extra]));
  const rocks = tiles.flatMap((tile, i) => (tile === mystery ? [i] : []));
  m.dig = {
    turns: 0,
    step: old?.step ?? 0,
    tiles,
    owners: tiles.map(() => -1),
    amber: shuffled(rocks).slice(0, 2),
    left: 2,
    favourite,
    brush: [true, true],
    drill: [true, true],
    stock: old?.stock ?? [
      [0, 0, 0],
      [0, 0, 0],
    ],
    sets: old?.sets ?? [0, 0],
    earned: [0, 0],
    prompt: shuffled(digSites[m.stage ?? m.round].slice(1))[0],
    log: old?.log ?? [],
  };
  m.turn = (m.starter + m.round) % 2;
}

export const rockCount = (s: DigState) =>
  s.tiles.filter((tile, i) => tile === mystery && s.owners[i] === -1).length;
export const exposed = (s: DigState, i: number) => {
  for (let above = i - digColumns; above >= 0; above -= digColumns) {
    if (s.owners[above] === -1) return false;
  }
  return true;
};

export function digActions(m: Match): DigMove[] {
  const s = m.dig;
  if (!s || m.finished || m.revealed) return [];
  const actions: DigMove[] = [];
  s.owners.forEach((seat, cell) => {
    if (seat !== -1) return;
    const allow = (tool: Tool) => actions.push({ type: 'dig', step: s.step, cell, tool });
    if (exposed(s, cell)) {
      allow('spade');
      if (s.brush[m.turn]) allow('brush');
    } else if (s.drill[m.turn]) allow('drill');
  });
  return actions;
}

// The UI and server compute the same possible outcomes from public information.
export function digPreview(s: DigState, seat: number, cell: number, tool: Tool) {
  const tile = s.tiles[cell];
  const multiplier = tool === 'brush' ? 2 : 1;
  const set = tile !== mystery && s.stock[seat].every((n, i) => i === tile || n > 0);
  const points = (tile === mystery ? amberValue : tile === s.favourite ? 4 : 2) * multiplier;
  const min = tile === mystery && s.left < rockCount(s) ? 0 : points;
  const max = tile === mystery && !s.left ? 0 : points;
  return { min, max, set };
}

export function moveDig(m: Match, seat: number, a: DigMove) {
  const s = m.dig;
  check(s && m.turn === seat && a.type === 'dig' && a.step === s.step, 'Wait for your turn.');
  check(
    digActions(m).some((action) => action.tool === a.tool && action.cell === a.cell),
    'Select an available find and tool.',
  );
  const { tool, cell } = a;
  const tile = s.tiles[cell],
    preview = digPreview(s, seat, cell, tool);
  const hit = s.amber.includes(cell);
  const value = hit ? preview.max : preview.min;
  if (tile === mystery) {
    if (hit) s.left--;
  } else {
    const stock = s.stock[seat];
    stock[tile]++;
    if (preview.set) {
      s.stock[seat] = stock.map((n) => n - 1);
      s.sets[seat]++;
    }
  }
  if (tool !== 'spade') s[tool][seat] = false;
  const gain = value + (preview.set ? setValue : 0);
  m.points[seat] += gain;
  s.earned[seat] += gain;
  s.owners[cell] = seat;
  s.last = { seat, cell, tool, value, set: preview.set };
  s.step++;
  s.turns++;
  m.turn = 1 - seat;
  if (s.turns === digTurns) {
    m.revealed = true;
    s.log.push({ title: digSites[m.stage ?? m.round][0], points: [...s.earned] });
    if (m.round === roundCount(m) - 1)
      m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  }
}

export function hideDig(v: Match, _seat: number) {
  const s = v.dig;
  if (s) v.dig = { ...s, amber: s.amber.filter((i) => s.owners[i] >= 0), prompt: v.revealed ? s.prompt : '' };
}
