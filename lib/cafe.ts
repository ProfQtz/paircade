import { check, shuffled } from './common';
import type { Match } from './games';

export const cafeGame = {
  id: 'cafe',
  title: 'Cosy Café',
  category: 'Co-op',
  min: 25,
  rounds: 8,
  rules:
    'Run a café together and collect 100 hearts in eight shifts. On each turn, serve one order from your pantry or take one basket. Three of the four baskets can cover all five orders. Serve the gold order in the first four turns for 2 extra hearts. A full house earns 2 more. Your pantry resets each shift but upgrades stay.',
} as const;
export const cafeGoal = 100,
  shiftTurns = 8,
  earlyLimit = 4;
export const ingredients = ['Milk', 'Coffee', 'Berry', 'Cocoa', 'Pastry'];
const [milk, coffee, berry, cocoa, pastry] = ingredients.map((_, i) => i);
const item = (name: string, ...needs: number[]) => ({ name, needs: needs.sort((a, b) => a - b) });
const quick = [
  item('Flat white', milk, coffee),
  item('Pink milk', milk, berry),
  item('Hot chocolate', milk, cocoa),
  item('Cream bun', milk, pastry),
  item('Berry brew', coffee, berry),
  item('Dark mocha', coffee, cocoa),
  item('Espresso roll', coffee, pastry),
  item('Berry truffle', berry, cocoa),
  item('Jam tart', berry, pastry),
  item('Choc twist', cocoa, pastry),
];
const fancy = [
  item('Berry latte', milk, coffee, berry),
  item('Silky mocha', milk, coffee, cocoa),
  item('Tiramisu', milk, coffee, pastry),
  item('Berry mousse', milk, berry, cocoa),
  item('Strawberry puff', milk, berry, pastry),
  item('Chocolate éclair', milk, cocoa, pastry),
  item('Blush mocha', coffee, berry, cocoa),
  item('Berry coffee cake', coffee, berry, pastry),
  item('Mocha slice', coffee, cocoa, pastry),
  item('Fudge tart', berry, cocoa, pastry),
];
export const cafeMenu = [...quick, ...fancy];

export const cafeShifts = [
  [
    'Soft opening',
    'What would you name our café?',
    'If we had a shop cat, what would it be called?',
    'What would our sign look like?',
  ],
  [
    'Before sunrise',
    'What would you make me for breakfast in bed?',
    'Describe your perfect slow morning.',
    'What’s your favourite sound to wake up to?',
  ],
  [
    'A rainy lunch',
    'What would we do if it poured all day on holiday?',
    'Which film would we put on in a thunderstorm?',
    'Who is giving up their jacket in the rain?',
  ],
  [
    'A birthday treat',
    'Which childhood birthday do you remember best?',
    'What cake would you order for me?',
    'What surprise would make your whole week?',
  ],
  [
    'The flower fair',
    'What would you grow in our window box?',
    'If we opened a second shop, where would it be?',
    'What would we buy from a tiny street market?',
  ],
  [
    'The book club',
    'If we wrote a book together, what would we call it?',
    'What was your favourite story as a kid?',
    'Which fictional place would you visit with me?',
  ],
  [
    'Golden hour',
    'Where would you take me to watch the sunset?',
    'What would make a perfect after-work date?',
    'Where would you like to go for an evening walk?',
  ],
  [
    'A table for two',
    'What’s the first recipe you want us to try together?',
    'Which café should we visit on our next date?',
    'What treat do you want to share with me?',
  ],
];
export const upgrades = [
  [
    { name: 'Milk float', effect: 'Start every shift with 1 extra milk.' },
    { name: 'Bakery cart', effect: 'Start every shift with 1 extra pastry.' },
  ],
  [
    { name: 'Coffee mill', effect: 'Earn 1 more heart on each order with coffee.' },
    { name: 'Berry patch', effect: 'Earn 1 more heart on each order with a berry.' },
  ],
  [
    { name: 'Brass bell', effect: 'Earn 3 more hearts on the early gold bonus.' },
    { name: 'Party table', effect: 'Earn 4 more hearts for serving all five.' },
  ],
];
type Ticket = { id: number; served: boolean };
type Basket = { items: number[]; taken: boolean };
type Summary = { title: string; hearts: number; served: number };
export type CafeState = {
  step: number;
  moves: number;
  menu: Ticket[];
  pantry: number[];
  baskets: Basket[];
  gold: number;
  earned: number;
  rush: boolean;
  served: number;
  perks: string[];
  upgrade: boolean;
  last: string;
  breakPrompt: string;
  log: Summary[];
};
export type CafeMove = { type: 'cafe'; step: number; action: 'serve' | 'take' | 'perk'; index: number };
const count = (items: number[]) => ingredients.map((_, i) => items.filter((n) => n === i).length);
export const cafeReward = (s: CafeState, i: number) => {
  const recipe = cafeMenu[s.menu[i].id];
  const extra =
    Number(s.perks.includes('Coffee mill') && recipe.needs.includes(coffee)) +
    Number(s.perks.includes('Berry patch') && recipe.needs.includes(berry));
  return (
    recipe.needs.length +
    extra +
    (i === s.gold && s.moves < earlyLimit ? (s.perks.includes('Brass bell') ? 5 : 2) : 0)
  );
};
export const fullBonus = (s: CafeState) => (s.perks.includes('Party table') ? 6 : 2);
export function prepareCafe(m: Match) {
  const old = m.cafe,
    previous = old?.menu.map((t) => t.id) || [];
  const draw = (pool: typeof quick, offset: number, n: number) =>
    shuffled(pool.map((_, i) => i + offset).filter((i) => !previous.includes(i))).slice(0, n);
  const small = draw(quick, 0, 3),
    large = draw(fancy, quick.length, 2),
    ids = shuffled([...small, ...large]);
  // One order starts ready. Shuffle the other nine units into three baskets, then add a decoy.
  const rest = shuffled(ids.filter((id) => id !== small[0]).flatMap((id) => cafeMenu[id].needs));
  const start = [...cafeMenu[small[0]].needs, rest.pop()!];
  const bundles: number[][] = [];
  while (rest.length) bundles.push(rest.splice(0, 3).sort((a, b) => a - b));
  const alternatives = fancy.map((t) => t.needs).filter((v) => !bundles.some((b) => b.join() === v.join()));
  bundles.push(shuffled(alternatives)[0].slice());
  const perks = old?.perks || [],
    upgrade = m.round > 0 && m.round % 2 === 0;
  if (perks.includes('Milk float')) start.push(milk);
  if (perks.includes('Bakery cart')) start.push(pastry);
  m.cafe = {
    step: old?.step || 0,
    moves: 0,
    menu: ids.map((id) => ({ id, served: false })),
    pantry: count(start),
    baskets: shuffled(bundles).map((items) => ({ items, taken: false })),
    gold: Math.floor(Math.random() * ids.length),
    earned: 0,
    rush: false,
    served: old?.served || 0,
    perks,
    upgrade,
    last: '',
    breakPrompt: shuffled(cafeShifts[m.round].slice(1))[0],
    log: old?.log || [],
  };
  m.turn = (m.starter + m.cafe.step) % 2;
}
export function cafeActions(m: Match): CafeMove[] {
  const s = m.cafe;
  if (!s || m.finished || m.revealed) return [];
  const actions: CafeMove[] = [];
  const add = (action: CafeMove['action'], index: number) =>
    actions.push({ type: 'cafe', step: s.step, action, index });
  if (s.upgrade) {
    upgrades[s.perks.length].forEach((_, i) => add('perk', i));
  } else {
    s.menu.forEach((ticket, i) => {
      if (!ticket.served && cafeMenu[ticket.id].needs.every((n) => s.pantry[n] > 0)) add('serve', i);
    });
    if (s.moves < shiftTurns - 1)
      s.baskets.forEach((bundle, i) => {
        if (!bundle.taken) add('take', i);
      });
  }
  return actions;
}
export function moveCafe(m: Match, seat: number, a: CafeMove): void {
  const s = m.cafe;
  check(s && seat === m.turn && a.type === 'cafe' && a.step === s.step, 'Wait for your turn.');
  check(
    cafeActions(m).some((v) => v.index === a.index && v.action === a.action),
    'Choose a ready order or a fresh basket.',
  );
  const i = a.index;
  s.step++;
  if (a.action === 'perk') {
    const perk = upgrades[s.perks.length][i].name;
    s.perks.push(perk);
    s.upgrade = false;
    s.last = perk + ' unlocked';
    if (perk === 'Milk float') s.pantry[milk]++;
    if (perk === 'Bakery cart') s.pantry[pastry]++;
    m.turn = 1 - seat;
    return;
  }
  if (a.action === 'take') {
    const basket = s.baskets[i];
    basket.taken = true;
    basket.items.forEach((n) => s.pantry[n]++);
    s.last = 'Basket ' + (i + 1) + ' stocked';
  } else {
    const t = s.menu[i],
      order = cafeMenu[t.id],
      pay = cafeReward(s, i);
    order.needs.forEach((n) => s.pantry[n]--);
    t.served = true;
    s.served++;
    if (i === s.gold && s.moves < earlyLimit) s.rush = true;
    s.last = order.name + ' served · +' + pay;
    s.earned += pay;
    m.score += pay;
  }
  s.moves++;
  m.turn = 1 - seat;
  const n = s.menu.filter((t) => t.served).length;
  if (s.moves === shiftTurns || n === s.menu.length || !cafeActions(m).length) {
    if (n === s.menu.length) {
      s.earned += fullBonus(s);
      m.score += fullBonus(s);
    }
    s.log.push({ title: cafeShifts[m.round][0], hearts: s.earned, served: n });
    m.revealed = true;
    m.correct = m.round === cafeGame.rounds - 1 ? m.score >= cafeGoal : n === s.menu.length;
  }
}
// The players can coordinate using the same public menu. Generate the next shift only on advance.
export function hideCafe(v: Match, _seat: number) {
  if (v.cafe && !v.revealed) v.cafe = { ...v.cafe, breakPrompt: '' };
}
export function cafeTitle(hearts: number) {
  return hearts >= 135
    ? 'The hottest table in town'
    : hearts >= cafeGoal
      ? 'The neighbourhood favourite'
      : 'The little café that could';
}
