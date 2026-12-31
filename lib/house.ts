import { check, shuffled } from './common';
import type { Match } from './games';
import { freshIndices } from './rotation';

export const houseGoal = 20;
export const houseGame = {
  id: 'house',
  title: 'Dream House',
  category: 'Creative',
  min: 25,
  rounds: 10,
  rules:
    'Furnish ten rooms with 18 shared coins. One player picks the main piece and the other adds a finishing touch. Swap roles each room. Get one heart per item in the requested colour and one more if the two colours match each other. Aim for 20 hearts. The first choice in each set is always free. Look out for three surprise deliveries!',
} as const;

export type HouseMove = { type: 'house'; step: number; pick: number };
export type HouseState = {
  picks: number[];
  coins: number;
  targets: number[];
  event?: number;
  extras?: number[];
  requests?: number[];
  question: string;
  stars: number[];
};
export const houseColours = ['Mint', 'Rose', 'Honey'];
export const houseEvents = [
  'A skip full of treasures! The main piece is free.',
  'A friend sent a housewarming gift. Finishing touches are free.',
  'We sold the old carpet. Two coins added to your pot.',
];

export const houseRooms = [
  {
    title: 'Living room',
    pieces: ['Loveseat', 'Wing chair', 'Corner sofa'],
    details: ['Floor lamp', 'Palm tree', 'Cat basket'],
    prompts: [
      'Invent a house rule that only applies on the sofa.',
      'What would you put on TV to cheer me up?',
      'Describe a perfect lazy Sunday here in five words.',
      'We’ve got one blanket and two cold feet each. What’s your plan?',
      'What would you keep in a box labelled “Open on a bad day”?',
      'Our framed photo has a stranger in the background. What are they doing?',
      'Give our pet a name worthy of the best seat in the house.',
      'Which terrible film would you invite friends over to watch?',
      'A guest has just spilled juice on the rug. What do we try first?',
      'What would turn this room into the perfect rainy-day date?',
      'We find a tenner behind a cushion. How do we spend it tonight?',
      'Pick one thing to display that would make my friends say “That’s so you.”',
      'What’s the first game you’d teach me on the coffee table?',
      'Who gets to pick the next series if one of us falls asleep?',
      'Describe the odd family heirloom we inherited with this room.',
    ],
  },
  {
    title: 'Kitchen',
    pieces: ['Vintage hob', 'Bakery counter', 'Pizza oven'],
    details: ['Herb pots', 'Copper pans', 'Espresso pot'],
    prompts: [
      'What would our signature midnight snack be?',
      'Name a recipe you’d like us to learn together.',
      'What kitchen disaster would become a family legend?',
      'What would you want to smell when you came home hungry?',
      'We’ve got eggs, a lemon and yesterday’s rice. What’s for dinner?',
      'Design a fridge magnet from our dream holiday.',
      'Which snack would need its own cupboard?',
      'What’s going on the first shopping list we write together?',
      'We’re filming a cookery show. What’s my job on camera?',
      'You can ban one kitchen chore for life. Which one goes?',
      'Who’d taste the sauce and quietly add something? What goes in?',
      'A neighbour knocks to borrow sugar. What would we offer instead?',
      'Our kitchen has a hatch to one restaurant. Which one?',
      'Which recipe from home would you try to recreate from memory?',
      'Guess how I’d take my first drink of the day.',
    ],
  },
  {
    title: 'Dining room',
    pieces: ['Bistro table', 'Long table', 'Picnic bench'],
    details: ['Bunting', 'Framed print', 'Fairy lights'],
    prompts: [
      'Invite two people, living or imaginary. Who sits here?',
      'What’s the first meal you’d cook to impress me?',
      'Invent a ridiculous toast to make at our housewarming.',
      'Which meal deserves our best crockery even on a Tuesday?',
      'We open a supper club for one night. What’s on the invitation?',
      'What’s the funniest question to put on a place card?',
      'Pick a pudding we could set in the middle and share.',
      'A guest brings a mystery dish in a massive pot. What do you hope it is?',
      'Which guest would you put next to me to get me talking?',
      'One seat has a wobbly leg. How do we decide who gets it?',
      'What’s on the table for a breakfast that lasts until lunch?',
      'You’re folding napkins to impress me. What shape do you attempt?',
      'Invent a new holiday we’d celebrate with a big dinner.',
      'What topic could keep us here hours after the plates are clear?',
      'What’s the best use of this table once dinner’s over?',
    ],
  },
  {
    title: 'Music room',
    pieces: ['Acoustic guitar', 'Upright piano', 'Drum kit'],
    details: ['Gig poster', 'Disco ball', 'Speaker stack'],
    prompts: [
      'What song title would sum up our first date?',
      'Quick, name our band and give us a stage pose.',
      'What’s one sound you’d always want to hear at home?',
      'Pick the instrument you’d give me for a surprise solo.',
      'What’s the dress code for a private gig for two?',
      'Name an everyday noise we’d sneak into our first recording.',
      'Which dance move would you try here with the curtains closed?',
      'We can book one musician for a lesson. Who do we call?',
      'How would our neighbours describe our first rehearsal?',
      'Our album cover is a picture of breakfast. What’s the title?',
      'What would make you brave enough to go first at karaoke?',
      'Give us a two-word catchphrase to open every concert.',
      'If we had a doorbell for each of us, what would mine sound like?',
      'What’s the first thing you’d add to our tour bus?',
      'Imagine our band breaks up over a sandwich. What happened?',
    ],
  },
  {
    title: 'Studio',
    pieces: ['Canvas easel', 'Pottery wheel', 'Craft desk'],
    details: ['Colour chart', 'Sunflowers', 'Art shelf'],
    prompts: [
      'What would you paint on the biggest wall in the house?',
      'Design a tiny handmade gift for me in one sentence.',
      'Pick a hobby we should be terrible at together.',
      'Draw my personality with three colours. Which do you need?',
      'What would we make out of all our old ticket stubs?',
      'We’re doing portraits. What pose should I hold?',
      'Which everyday object would you put on a plinth and call art?',
      'What’s the perfect excuse to cover this floor in glitter?',
      'How would I recognise a mug you’d made for me?',
      'What would the neighbours see in our first window display?',
      'Invent a name for the exact colour of the sky on our ideal date.',
      'We sell our first masterpiece for £8. How do we celebrate?',
      'I get a handmade badge for a tiny achievement. What does it say?',
      'What’s one craft you’d enjoy even if we made a total mess?',
      'Which bit of our day would make the best comic strip?',
    ],
  },
  {
    title: 'Sunroom',
    pieces: ['Hammock', 'Egg chair', 'Cushion nest'],
    details: ['Cactus', 'Citrus tree', 'Fern'],
    prompts: [
      'What little ritual would we start on the first sunny morning?',
      'If those windows could open anywhere, where would we be?',
      'Invent an excuse to cancel our plans and stay here.',
      'Give the grumpiest plant a name and a reason to sulk.',
      'You’ve got a free hour here with me. What can wait until later?',
      'What would you bring me on a tray while I read?',
      'The garden’s big enough for one fruit tree. What are we growing?',
      'Who’d spot the first signs of spring? What gives it away?',
      'The rain is loud on the roof. What would make this spot cosier?',
      'A tiny garden visitor keeps stealing our biscuits. Who is it?',
      'What’s your ideal five-minute break between chores?',
      'Which holiday memory would you try to bring into this room?',
      'One of us has nodded off in the sun. How do you wake them?',
      'Our windows catch the sunset. What colours would you hope for?',
      'We can hang one swing outside. What should it look out over?',
    ],
  },
  {
    title: 'Bedroom',
    pieces: ['Daybed', 'Cosy double', 'Canopy bed'],
    details: ['Moon lamp', 'Alarm clock', 'Dream catcher'],
    prompts: [
      'Which side of the bed do you want, and how will you bargain for it?',
      'What’s the best dream you can actually remember?',
      'What would you hide under my pillow as a surprise?',
      'Set one rule for a morning when neither of us has to be up.',
      'Which sound would you choose to fall asleep to every night?',
      'We’ve got room for one oversized soft toy. What is it?',
      'What would you put in a bedside drawer just for me?',
      'How many pillows are too many? Defend your answer.',
      'Our alarm clock only works if we both speak. What do we say?',
      'What bedtime habit did you outgrow that you’d happily bring back?',
      'Tell me the first line of a story to send me to sleep.',
      'We’ve swapped pyjamas by accident. What am I wearing?',
      'What should we paint on the ceiling to wake up to?',
      'It’s 2 am and we’re wide awake. What’s our quietest date idea?',
      'Invent a fair penalty for stealing the duvet.',
    ],
  },
  {
    title: 'Library',
    pieces: ['Bookcase', 'Reading chair', 'Writing desk'],
    details: ['World globe', 'Photo collage', 'Sleeping cat'],
    prompts: [
      'Name the first chapter in a book about us.',
      'What would you leave tucked in a book for me to find years later?',
      'Which fictional place would you want to travel to together?',
      'Which book would tell me the most about you at age ten?',
      'Our secret passage opens when you pull which book?',
      'What’s the most tempting title in the travel section?',
      'Give me a job in a detective novel. What’s our first case?',
      'Name a subject you’d happily give me a five-minute lesson on.',
      'We need a library stamp. Which animal is on it?',
      'What would you read aloud if we took turns doing the voices?',
      'A book has a scribble in the margin that makes you laugh. What is it?',
      'Which guidebook should we keep within easy reach?',
      'Pick a name for the cat who sleeps on our overdue books.',
      'What’s the strangest way we could organise the shelves?',
      'A visitor asks for our most valuable book. What makes it special?',
    ],
  },
  {
    title: 'Bathroom',
    pieces: ['Clawfoot tub', 'Rain shower', 'Bubble spa'],
    details: ['Round mirror', 'Rubber duck', 'Spa towels'],
    prompts: [
      'What’s one hotel luxury you’d love to have at home?',
      'Which of us would use all the hot water first? Make your case.',
      'Invent a ridiculous name for our very own scented candle.',
      'What would you write on a steamy mirror for me to find?',
      'Choose a scent for soap we’d both reach for.',
      'We’ve got fancy guest towels. What counts as a special occasion?',
      'What would earn a rubber duck a place of honour here?',
      'Which of us would rescue a spider in the bath, and how?',
      'Our shower has a setting called “Adventure”. What does it do?',
      'How would you describe the perfect dressing gown?',
      'Invent a luxury spa treatment using only things from the kitchen.',
      'What’s one thing you’d stock up on so we never run out?',
      'The mirror gives one compliment a day. What would you want to hear?',
      'What pattern would you pick for a truly outrageous shower curtain?',
      'We can put a tap on the wall for one extra thing. What comes out?',
    ],
  },
  {
    title: 'Secret loft',
    pieces: ['Telescope', 'Home cinema', 'Arcade game'],
    details: ['Star mobile', 'Lava lamp', 'Golden trophy'],
    prompts: [
      'What secret knock gets you into our loft?',
      'Pick one thing from our dream house to try on our next date.',
      'What tradition would you want to keep here for ten years?',
      'What would you put in a time capsule under the floorboards?',
      'We have to disguise the entrance. What would fool our guests?',
      'If this were our own tiny cinema, what would the tickets cost?',
      'Name the constellation you’ve just discovered together.',
      'We’ve made a trophy for a private competition. How do I win?',
      'What’s the oddest thing the previous owners left in a trunk?',
      'Pick an old hobby we could give a second chance up here.',
      'Our loft has a hotline to the past. Who picks up?',
      'We need a code word for “meet me upstairs”. What is it?',
      'A meteor shower starts in ten minutes. What should I bring?',
      'Invent a members-only snack for our secret club.',
      'What’s one thing you’d bring here from your childhood bedroom?',
    ],
  },
];

// Room numbers stay fixed as new questions are appended to each list.
const roomStride = 100;
export function houseOrder(prior: number[]) {
  return houseRooms.map(({ prompts }, room) => freshIndices(prompts.length, 1, prior, room * roomStride)[0]);
}
function houseQuestion(m: Match) {
  const { prompts } = houseRooms[m.round];
  const id = m.order[m.round];
  // In-progress games saved before question rotation have no deal.
  return prompts[id - m.round * roomStride] ?? prompts[Math.floor(Math.random() * prompts.length)];
}

export const houseStyle = (room: number, detail: boolean, pick: number) => (room + Number(detail) + pick) % 3;
export const houseCost = (s: HouseState, detail: boolean, pick: number) =>
  s.event === Number(detail) ? 0 : [0, 1, 3][pick];
export function houseGain(room: number, target: number, piece: number, decor: number) {
  const a = houseStyle(room, false, piece),
    b = houseStyle(room, true, decor);
  return Number(a === target) + Number(b === target) + Number(a === b);
}
export function houseChoices(picks: number[], room: number) {
  const item = houseRooms[room];
  return [item.pieces[picks[room * 2]], item.details[picks[room * 2 + 1]]].filter(Boolean).join(' · ');
}
export function houseName(picks: number[]) {
  const counts = [0, 0, 0];
  picks.forEach((v, i) => counts[houseStyle(Math.floor(i / 2), i % 2 === 1, v)]++);
  const leading = counts.indexOf(Math.max(...counts));
  const endings = ['Cottage', 'House', 'Lodge'];
  return ['Willow', 'Rosebud', 'Buttercup'][leading] + ' ' + (endings[picks[18]] || 'House');
}
// In free design, the turn identifies the main designer, not whose answer arrives first.
export function answerHouse(m: Match, seat: number, answer: string) {
  const h = m.house;
  check(h && m.quick && !m.finished && !m.revealed && m.answers[seat] === null);
  check(typeof answer === 'string' && /^[0-2]{2}$/.test(answer), 'Choose your design and predict theirs.');
  m.answers[seat] = answer;
  if (m.answers.includes(null)) return;

  const [piece, detail] = [m.answers[m.turn]!, m.answers[1 - m.turn]!];
  h.picks.push(Number(piece[0]), Number(detail[0]));
  let hearts = 0;
  for (const player of [0, 1]) {
    if (m.answers[player]![1] === m.answers[1 - player]![0]) {
      m.points[player]++;
      hearts++;
    }
  }
  h.stars.push(hearts);
  m.score += hearts;
  m.correct = hearts === 2;
  h.question = houseQuestion(m);
  m.revealed = true;
}

export function prepareHouse(m: Match) {
  if (m.quick) {
    m.house ??= { coins: 0, picks: [], stars: [], targets: [], question: '' };
    m.house.question = '';
    m.turn = (m.starter + m.round) % 2;
    return;
  }
  if (!m.house) {
    const extras = shuffled([0, 1, 2]);
    // Keep a perfect home affordable in every run. Each free delivery covers
    // a three-coin item in the requested colour, whichever room gets it.
    const requests = shuffled([0, 1, 2, 0, 1, 2, 1]);
    extras.forEach((event, i) => requests.splice(3 * (i + 1), 0, [2, 0, 1][event]));
    m.house = { coins: 18, picks: [], stars: [], targets: [], extras, requests, question: '' };
  }
  const h = m.house,
    room = m.round;
  const target = h.requests![room];
  h.targets.push((target + room) % 3);
  h.question = '';
  delete h.event;
  if (room > 0 && room % 3 === 0) {
    h.event = h.extras![room / 3 - 1];
    if (h.event === 2) h.coins += 2;
  }
}
export function moveHouse(m: Match, seat: number, a: HouseMove) {
  const h = m.house;
  check(
    h &&
      !m.quick &&
      !m.finished &&
      !m.revealed &&
      a.type === 'house' &&
      a.step === h.picks.length &&
      seat === m.turn,
  );
  check(Number.isInteger(a.pick) && a.pick >= 0 && a.pick < 3, 'Pick one of the three designs.');
  const detail = h.picks.length % 2 === 1;
  const price = houseCost(h, detail, a.pick);
  check(price <= h.coins, 'Choose a design within your budget.');
  h.coins -= price;
  h.picks.push(a.pick);
  m.turn = 1 - seat;
  if (!detail) return;
  const score = houseGain(m.round, h.targets[m.round], h.picks[a.step - 1], a.pick);
  h.stars.push(score);
  m.score += score;
  h.question = houseQuestion(m);
  m.revealed = true;
  m.correct = m.score >= houseGoal;
}
export function hideHouse(v: Match, _seat: number) {
  if (!v.house) return;
  const { extras, requests, ...revealed } = v.house;
  v.house = revealed;
}
