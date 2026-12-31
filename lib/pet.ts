import { check, shuffled } from './common';
import type { Match } from './games';

export const petGoal = 34;
export const targetHearts = (m: Match) => (m.quick ? 10 : petGoal);
export const petGame = {
  id: 'pet',
  title: 'Pocket Pet',
  category: 'Co-op',
  min: 30,
  rounds: 14,
  rules:
    'Raise a dragon together in 14 days. Choose an outing, then take one care turn each. Fill the three meters to cover the outing’s cost. Each meter holds six and leftovers carry over. A successful outing earns 2 or 3 hearts. If you fall short, stay in for 1 heart and keep your supplies. Your outings shape your dragon’s personality. Aim for 34 hearts!',
} as const;
export const petMeters = ['Food', 'Fun', 'Rest'];
export const petTraits = ['Kind', 'Bold', 'Curious'];
export const petCloset = [
  ['Mint', 'Peach', 'Sky'],
  ['Rose scarf', 'Blue bow', 'Star bell'],
  ['Sun specs', 'Daisy', 'Pink specs'],
  ['Tiny crown', 'Party hat', 'Sprout'],
];
type Task = { action: string; trait: number; story: string };
const kind = (action: string, story: string): Task => ({ action, trait: 0, story });
const bold = (action: string, story: string): Task => ({ action, trait: 1, story });
const curious = (action: string, story: string): Task => ({ action, trait: 2, story });
const event = (title: string, a: Task, b: Task, ask: string) => ({ title, tasks: [a, b], ask });
export const petEvents = [
  event(
    'First steps',
    kind('Meet the ducklings', 'The whole flock followed us home.'),
    bold('Leap the stream', 'That splash soaked both our socks!'),
    'Which of us would spoil a pet more? Give one example.',
  ),
  event(
    'Sky bakery',
    curious('Try a cloud bun', 'It tasted exactly like a rainy Sunday.'),
    kind('Deliver a birthday cake', 'Just enough icing survived the flight.'),
    'Describe the cake you would bake me in three words.',
  ),
  event(
    'The lost balloon',
    kind('Find its owner', 'One very happy hedgehog gave us a hug.'),
    bold('Catch it in flight', 'We swooped in just before the treetops!'),
    'What small thing did I do that made your day?',
  ),
  event(
    'Seaside school',
    bold('Ride a wave', 'Our surfboard was a very patient turtle.'),
    curious('Learn whale talk', 'A pod of whales laughed at our accent.'),
    'What skill would be fun to learn together?',
  ),
  event(
    'Lantern village',
    curious('Mix glowing paint', 'Our noses will glow for a week.'),
    kind('Light the road home', 'A trail of moths danced all the way.'),
    'Which place makes you feel most at home?',
  ),
  event(
    'Pumpkin parade',
    bold('Lead the band', 'The drumsticks flew straight into a pie.'),
    kind('Make matching masks', 'A family of foxes won best dressed!'),
    'What would be our best matching costumes?',
  ),
  event(
    'Snow day',
    kind('Knit a giant mitten', 'Three mice moved in by teatime.'),
    curious('Taste a snowflake', 'Turns out no two taste the same.'),
    'How would you spend a snow day with me?',
  ),
  event(
    'The kite festival',
    curious('Build a tail kite', 'It flew backwards, on purpose of course.'),
    bold('Join the sky race', 'We crossed the line upside down.'),
    'Which of us is more competitive? Defend your answer.',
  ),
  event(
    'Honey hill',
    kind('Plant bee flowers', 'A grateful bee gifted us a tiny jar.'),
    curious('Map a honeycomb', 'Six sides, six sticky little footprints.'),
    'What would we grow if we had a garden?',
  ),
  event(
    'Pirate picnic',
    bold('Walk the plank', 'Straight into a sea of soft cushions.'),
    curious('Read a treasure map', 'X marked the last cheese sandwich.'),
    'Where should we take a picnic next?',
  ),
  event(
    'Forest theatre',
    kind('Help a shy actor', 'A mouse got its very first standing ovation.'),
    bold('Improvise a finale', 'One sneeze took care of the fireworks.'),
    'Give me your most dramatic introduction.',
  ),
  event(
    'Moon museum',
    curious('Study moon rocks', 'One of them purred. We put it back.'),
    bold('Try a moon jump', 'We touched the ceiling with one tiny horn.'),
    'What would you want to see from space?',
  ),
  event(
    'Rainy camp',
    bold('Dance in puddles', 'Splashing in time deserves a medal.'),
    kind('Build a shelter', 'Even the snails came in to dry off.'),
    'Name one thing you would pack just for me.',
  ),
  event(
    'Treetop library',
    kind('Read to the owls', 'All twelve fell asleep by page two.'),
    curious('Open a secret book', 'A paper staircase led to the clouds.'),
    'What title would you give our story so far?',
  ),
  event(
    'Wild orchard',
    curious('Brew apple fizz', 'Our first batch bubbled out of the window.'),
    kind('Pack picnic baskets', 'Nobody went home without a pear.'),
    'What is the first thing you’d add to my lunchbox?',
  ),
  event(
    'Starlight express',
    bold('Drive the night train', 'The moon waved as we raced past.'),
    curious('Explore a new station', 'The whole platform smelled of cinnamon.'),
    'Where would we go on an overnight train?',
  ),
  event(
    'A tiny circus',
    kind('Cheer up the clown', 'A little giggle became a great big snort.'),
    bold('Try the trapeze', 'We stuck the landing in a pile of hay.'),
    'What would be our ridiculous double act?',
  ),
  event(
    'Underwater town',
    curious('Search the reef', 'We spotted a shy seahorse in a hat.'),
    kind('Rescue a starfish', 'It gave us five high fives.'),
    'Which animal reminds you of me?',
  ),
  event(
    'Highland hike',
    bold('Climb to the summit', 'The hills looked like sleeping dragons.'),
    curious('Follow a paw print', 'We found a bear taking dance lessons.'),
    'Name a view you would like to share with me.',
  ),
  event(
    'Sleepy volcano',
    curious('Bake lava bread', 'Crunchy on the outside, molten in the middle.'),
    bold('Slide down the slope', 'A trail of sparks spelled our names.'),
    'Which of us should be trusted with the campfire?',
  ),
  event(
    'Missing socks',
    kind('Pair up lonely socks', 'Even the stripes found a match.'),
    curious('Follow a wool trail', 'A family of squirrels had built a trampoline.'),
    'What tiny habit of mine makes you smile?',
  ),
  event(
    'Midnight market',
    bold('Enter the chilli contest', 'One burp toasted every marshmallow.'),
    kind('Serve sleepy shoppers', 'The last customer paid us in hugs.'),
    'What midnight snack could we always agree on?',
  ),
  event(
    'Crystal cave',
    curious('Test the echoes', 'Something answered in a very deep voice.'),
    bold('Cross a rope bridge', 'The view below was worth the wobbles.'),
    'What do you feel braver doing together?',
  ),
  event(
    'Beach party',
    kind('Build a crab castle', 'The king moved in sideways.'),
    bold('Start a dance battle', 'All eight octopus arms voted for us.'),
    'Show me your signature dance move.',
  ),
  event(
    'Wish fountain',
    curious('Follow a silver coin', 'There was a second sky beneath the water.'),
    kind('Grant a small wish', 'A frog finally got its own umbrella.'),
    'What little wish could I grant you this week?',
  ),
  event(
    'Graduation day',
    kind('Thank the village', 'We got a group hug from the entire valley.'),
    bold('Fly the victory lap', 'Two tiny hearts appeared in the clouds.'),
    'Which part of raising our dragon felt most like us?',
  ),
];
const treats = [
  'Berry bowl',
  'Pizza party',
  'Warm milk',
  'Apple hunt',
  'Fetch',
  'Bubble bath',
  'Bedtime snack',
  'Dream yoga',
  'Cloud nap',
];
export function careCard(id: number) {
  const primary = Math.floor(id / 3),
    extra = id % 3;
  return {
    name: treats[id],
    gains: petMeters.map((_, i) => Number(i === primary) * 2 + Number(i === extra)),
  };
}
const draw = <T>(items: T[]) => shuffled(items)[0];
const add = (a: number[], b: number[]) => a.map((v, i) => v + b[i]);
const issue = () => shuffled([0, 1, 2].map((i) => 3 * i + draw([0, 1, 2])));
// Only the dragon travels between visits. Hands, supplies, room IDs and scores start afresh.
export type PetCarry = {
  name: string;
  outfit: number[];
  traits: number[];
  hearts: number;
  recent: number[];
};
export type PetMove = { type: 'pet'; step: number; pick: number; name?: string; resume?: PetCarry };

export type PetState = {
  step: number;
  name: string;
  wardrobe: string[];
  outfit: number[];
  stats: number[];
  phase: 'gift' | 'outing' | 'first' | 'second';
  event: number;
  task: number;
  hands: number[][];
  costs: number[][];
  last: string;
  traits: number[];
  previousHearts?: number;
  recent?: number[];
  log: { title: string; activity: string; hearts: number }[];
};
export type PetLook = { outfit: number[]; age: number; trait: number };
export const petLook = (s: PetState): PetLook => ({
  outfit: s.outfit.slice(),
  age: s.outfit.length,
  trait: s.traits.indexOf(Math.max(...s.traits)),
});
export const petTitle = (s: PetState) =>
  ['Little guardian', 'Sky explorer', 'Cloud inventor'][petLook(s).trait];
const cleanPetName = (v: string) =>
  v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '').trim();

export function validPet(saved: unknown): saved is PetCarry {
  if (!saved || typeof saved !== 'object') return false;
  const { name, outfit, traits, hearts, recent } = saved as PetCarry;
  const ints = (list: unknown[], max: number) =>
    Array.isArray(list) &&
    list.every((n) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max);
  if (
    typeof name !== 'string' ||
    !name ||
    name.length > 18 ||
    cleanPetName(name) !== name ||
    !ints(outfit, 2) ||
    !ints(traits, 1000000) ||
    traits.length !== 3 ||
    !ints(recent, petEvents.length - 1) ||
    recent.length > 12 ||
    !Number.isInteger(hearts)
  )
    return false;
  const days = traits.reduce((a, b) => a + b, 0);
  return (
    days > 0 &&
    days % 4 === 0 &&
    outfit.length === Math.min(4, 1 + days / 4) &&
    hearts >= days &&
    hearts <= days * 3
  );
}

export function petCarry(s: PetState): PetCarry {
  return {
    name: s.name,
    outfit: s.outfit.slice(),
    traits: s.traits.slice(),
    hearts: (s.previousHearts ?? 0) + s.log.reduce((sum, day) => sum + day.hearts, 0),
    recent: s.recent?.slice() ?? [],
  };
}
function visitEvent(s: PetState) {
  return draw(
    petEvents.map((_, i) => i).filter((i) => i > 0 && i < petEvents.length - 1 && !s.recent?.includes(i)),
  );
}

export function preparePet(m: Match) {
  const s: PetState = (m.pet ??= {
    step: 0,
    name: draw(['Mochi', 'Pebble', 'Pickle', 'Sprout', 'Pip', 'Bean']),
    wardrobe: [],
    outfit: [],
    stats: [2, 2, 2],
    traits: [0, 0, 0],
    phase: 'gift',
    event: 0,
    task: -1,
    hands: [],
    costs: [],
    last: '',
    log: [],
  });
  const last = petEvents.length - 1;
  s.event =
    m.quick && m.round > 0
      ? s.outfit.length === 3 && m.round === 3
        ? last
        : visitEvent(s)
      : m.round === 0
        ? 0
        : m.round === 13
          ? last
          : draw(
              petEvents
                .map((_, i) => i)
                .filter((i) => i > 0 && i < last && !s.log.some((day) => day.title === petEvents[i].title)),
            );
  const gift = m.quick
    ? m.round === 0 || (m.round === 3 && s.outfit.length < petCloset.length)
    : [0, 3, 8, 11].includes(m.round);
  s.phase = gift ? 'gift' : 'outing';
  s.hands = [issue(), issue()];
  // Choose a recipe the two carers can always supply. With perfect play there are
  // two spare units of each need, which six harder days use up one at a time.
  const recipes = s.hands[0]
    .flatMap((a) => s.hands[1].map((b) => add(careCard(a).gains, careCard(b).gains)))
    .filter((c) => Math.max(...c) <= 4);
  const hard = draw(recipes).slice(),
    easy = draw(recipes).slice();
  for (let i = 0; i < 2; i++) easy[easy.indexOf(Math.max(...easy))]--;
  if (m.round >= 3 && m.round % 2 === 1) hard[((m.round - 3) / 2) % 3]++;
  s.costs = [easy, hard];
  s.task = -1;
  s.last = '';
  m.turn = (m.starter + m.round + 1 + Number(s.phase === 'gift')) % 2;
}
export function carePreview(s: PetState, id: number) {
  const stats = add(s.stats, careCard(id).gains).map((v) => Math.min(6, v));
  const gains = stats.map((n, i) => n - s.stats[i]);
  const covers = (cost: number[]) => cost.every((v, i) => stats[i] >= v);
  return { stats, gains, ready: s.task >= 0 && covers(s.costs[s.task]) };
}
export function petPossible(s: PetState, pick: number) {
  return s.hands[0].some((a) => {
    const after = carePreview(s, a);
    return s.hands[1].some((b) => carePreview({ ...s, stats: after.stats, task: pick }, b).ready);
  });
}

export function movePet(m: Match, seat: number, a: PetMove) {
  const s = m.pet;
  check(
    s && a.type === 'pet' && !m.finished && !m.revealed && s.step === a.step && (seat === 0 || seat === 1),
  );
  if (a.resume !== undefined) {
    // Either player may offer their browser's saved dragon, only before a new egg hatches.
    check(
      m.quick &&
        m.round === 0 &&
        s.phase === 'gift' &&
        !s.outfit.length &&
        a.name === undefined &&
        a.pick === 0,
    );
    check(validPet(a.resume), 'Choose a saved dragon or hatch a new egg.');
    const saved = a.resume;
    s.name = saved.name;
    s.outfit = saved.outfit.slice();
    s.wardrobe = s.outfit.map((n, i) => petCloset[i][n]);
    s.traits = saved.traits.slice();
    s.previousHearts = saved.hearts;
    s.recent = saved.recent.slice();
    s.event = visitEvent(s);
    s.phase = 'outing';
    s.step++;
    m.turn = 1 - seat;
    return;
  }
  check(seat === m.turn);
  const { pick } = a;
  check(Number.isInteger(pick) && pick >= 0 && pick < (s.phase === 'outing' ? 2 : 3), 'Choose a card.');
  const hatch = s.phase === 'gift' && !s.outfit.length;
  check(
    a.name === undefined || (hatch && typeof a.name === 'string' && a.name.length <= 18),
    'Use up to 18 characters.',
  );
  if (s.phase === 'gift') {
    if (hatch && a.name) s.name = cleanPetName(a.name) || s.name;
    s.wardrobe.push(petCloset[s.outfit.length][pick]);
    s.outfit.push(pick);
    s.phase = 'outing';
  } else if (s.phase === 'outing') {
    check(petPossible(s, pick), 'Save up for this outing and try the other one.');
    s.task = pick;
    s.phase = 'first';
  } else {
    const card = s.hands[Number(s.phase === 'second')][pick];
    const { stats, ready } = carePreview(s, card);
    s.stats = stats;
    s.last = careCard(card).name;
    if (s.phase === 'first') s.phase = 'second';
    else {
      const outing = petEvents[s.event],
        task = outing.tasks[s.task];
      const hearts = ready ? 2 + s.task : 1;
      if (ready) s.stats = s.stats.map((n, i) => n - s.costs[s.task][i]);
      s.traits[ready ? task.trait : 0]++;
      s.log.push({ title: outing.title, activity: ready ? task.action : 'Cuddles at home', hearts });
      m.score += hearts;
      if (m.quick) s.recent = [...(s.recent ?? []), s.event].slice(-12);
      m.correct = m.score >= targetHearts(m);
      m.revealed = true;
    }
  }
  s.step++;
  m.turn = 1 - seat;
}
export function hidePet(_m: Match, _seat: number) {
  // Only today’s cards and previous outcomes exist. Both players plan together.
}
