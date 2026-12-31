import { fresh } from './rotation';
import { quizMore } from './quiz-more';
import { check, shuffled } from './common';
import type { Match } from './games';

export const quizThemes = ['Little habits', 'Out together', 'Plot twist', 'Love language', 'Someday'];
export const perTheme = 5;
export const quizGame = {
  id: 'quiz',
  title: 'Couples Quiz Show',
  category: 'Questions',
  min: 20,
  rounds: quizThemes.length * perTheme,
  rules:
    'Five themes, five questions each. Pick your own answer, then predict your partner’s. A correct prediction wins a point. You each have three stars to double a prediction before locking in. A miss still spends the star. Highest score wins.',
} as const;
export type QuizState = {
  stars: number[];
  byTheme: number[][];
  followUp: string;
};
export const quizTheme = (m: Match) => Math.floor(m.round / perTheme);
export type QuizPick = { mine: number; prediction: number; star: boolean };
export const unpack = (value: string): QuizPick => ({
  mine: Number(value[0]),
  prediction: Number(value[1]),
  star: value[2] === '1',
});

type Question = [question: string, a: string, b: string, c: string, d: string, followUp: string];
const originals: Question[][] = [
  [
    [
      'What am I most likely to keep in a drawer for years?',
      'Cinema tickets',
      'Mystery cables',
      'A fancy notebook',
      'Birthday cards',
      'What’s the oldest thing you own with a story behind it?',
    ],
    [
      'I’ve got ten minutes before we leave. What happens?',
      'I start a chore',
      'I change outfits',
      'I sit by the door',
      'I scroll for fifteen',
      'What could we leave by the door to make mornings easier?',
    ],
    [
      'Which part of a big food shop gets me sidetracked?',
      'Bakery',
      'Odd new snacks',
      'Kitchen gadgets',
      'The offers aisle',
      'What would you secretly sneak into our basket?',
    ],
    [
      'What’s my default move when a film gets scary?',
      'Hide behind you',
      'Predict the twist',
      'Make jokes',
      'Watch in silence',
      'What scene would make you hide behind a cushion?',
    ],
    [
      'Which task would I happily trade away forever?',
      'Changing sheets',
      'Washing dishes',
      'Making phone calls',
      'Deciding on dinner',
      'What would you take on in exchange?',
    ],
    [
      'What tiny victory would make my whole morning?',
      'Perfect toast',
      'No unread emails',
      'Catching the bus',
      'Waking before my alarm',
      'What went surprisingly well for you today?',
    ],
    [
      'I’ve been left alone with flat-pack furniture. What’s first?',
      'Read every step',
      'Sort all the screws',
      'Start building',
      'Call for backup',
      'What could we actually build together?',
    ],
    [
      'Which kind of photo takes up most space on my phone?',
      'Food',
      'People I love',
      'Screenshots',
      'Places and views',
      'Pick a photo from last month with a good story.',
    ],
    [
      'I spot a friendly dog outside a café. What do I do?',
      'Ask to say hello',
      'Name it secretly',
      'Point it out to you',
      'Carry on walking',
      'If we had a very tiny dog, what huge name would suit it?',
    ],
    [
      'I’m stuck in a long queue. How do I pass the time?',
      'People-watch',
      'Text you updates',
      'Search for a shortcut',
      'Read every sign',
      'What’s the longest you’d queue for your favourite treat?',
    ],
    [
      'Which luxury would I want in a hotel room?',
      'Giant bath',
      'Balcony',
      'Breakfast in bed',
      'Blackout curtains',
      'What’s the best thing you’ve ever had for breakfast?',
    ],
    [
      'I open a box of chocolates. How do I choose?',
      'Read the guide',
      'Go for the biggest',
      'Pick at random',
      'Offer you first pick',
      'Which filling would you always save for me?',
    ],
  ],
  [
    [
      'Our outdoor date just got rained off. What’s my backup?',
      'Go bowling',
      'Make soup together',
      'Find a cosy café',
      'Get soaked anyway',
      'Where could we do that next time it rains?',
    ],
    [
      'We have £10 and an hour for a date. What do I buy?',
      'Picnic snacks',
      'Photo booth strips',
      'Arcade tokens',
      'Art supplies',
      'Plan a date with the option neither of us chose.',
    ],
    [
      'We’re trying a new restaurant. How do I order?',
      'Ask the waiter',
      'Study photos first',
      'Pick a safe favourite',
      'Split lots of plates',
      'Which dish was so good that you still think about it?',
    ],
    [
      'What do I want to win for you at a fair?',
      'A giant plush toy',
      'A tiny gold trophy',
      'A silly hat',
      'The last candyfloss',
      'Which fairground game do you think we could beat together?',
    ],
    [
      'We’re in a new city with no plans. Where do I head?',
      'Highest viewpoint',
      'Local food market',
      'Old backstreets',
      'Nearest gallery',
      'What’s the first place you’d take me in your hometown?',
    ],
    [
      'Which class would I sign us up for?',
      'Salsa',
      'Pasta making',
      'Pottery',
      'Indoor climbing',
      'Which of us would be a better teacher on the day?',
    ],
    [
      'What would I pack as a surprise on a long journey?',
      'Our favourite snacks',
      'A handwritten note',
      'A pack of cards',
      'Matching travel pillows',
      'What’s the one thing you’d remind me to pack?',
    ],
    [
      'Our train is delayed for two hours. What’s my plan?',
      'Explore nearby',
      'Play a word game',
      'Find a bakery',
      'Claim a quiet bench',
      'Tell me about a delay that turned out well.',
    ],
    [
      'I’m picking our next video date. What are we doing?',
      'Cooking the same meal',
      'Drawing portraits',
      'Sharing old photos',
      'A quiz battle',
      'Set one funny ground rule for that date.',
    ],
    [
      'Someone offers us free tickets. Which pair do I grab?',
      'Comedy club',
      'Outdoor cinema',
      'Local derby',
      'Live dance show',
      'Which event would you want us right at the front for?',
    ],
    [
      'What’s my idea of the perfect end to a day out?',
      'A sunset walk',
      'One last dessert',
      'A long drive',
      'Pyjamas by eight',
      'What’s your favourite memory of the way home from a date?',
    ],
    [
      'What am I bringing home from a seaside trip?',
      'A silly postcard',
      'A shell',
      'A bag of fudge',
      'Just sandy shoes',
      'What souvenir would make you laugh in ten years?',
    ],
  ],
  [
    [
      'A goose steals our picnic. What’s my first move?',
      'Negotiate a trade',
      'Film the getaway',
      'Save the cake',
      'Surrender everything',
      'Give the goose a name and a criminal backstory.',
    ],
    [
      'I get one very minor superpower. Which do I choose?',
      'Perfect parking',
      'Always ripe fruit',
      'Never lose keys',
      'Skip every queue',
      'What ridiculous weakness comes with your superpower?',
    ],
    [
      'We accidentally enter a talent show. What’s my act?',
      'Awful magic',
      'Animal impressions',
      'A dramatic speech',
      'A dance I just invented',
      'Give me a ten-second audition if you dare.',
    ],
    [
      'We swap bodies for a morning. What do I try first?',
      'Your favourite sport',
      'Your wardrobe',
      'Your usual coffee',
      'My best impression of you',
      'What would give the swap away in the first minute?',
    ],
    [
      'I’m haunting an old hotel. How do guests know?',
      'Pillows rearrange',
      'Taps sing',
      'Snacks go missing',
      'Mirrors give compliments',
      'What would a guest write in their review?',
    ],
    [
      'A tiny dragon moves in. What job do I give it?',
      'Toast maker',
      'Guard dragon',
      'Lap warmer',
      'Candle lighter',
      'What’s the first household disaster it causes?',
    ],
    [
      'I have to wear one accessory every day for a year. Which?',
      'A velvet cape',
      'A cowboy hat',
      'Sparkly glasses',
      'A royal sash',
      'Where would that outfit be most embarrassing?',
    ],
    [
      'We get locked in a museum overnight. Where do I sleep?',
      'Under a dinosaur',
      'In a model village',
      'On a royal bed',
      'In the planetarium',
      'What’s the first exhibit you’d show me after dark?',
    ],
    [
      'Aliens ask me for one object to explain humanity. What goes?',
      'A rubber duck',
      'A family album',
      'A takeaway menu',
      'A tangled charger',
      'Try explaining it without using its name.',
    ],
    [
      'Our cat becomes mayor. What do I put in its manifesto?',
      'Compulsory naps',
      'More sunny windows',
      'Ban vacuum cleaners',
      'Free fish on Fridays',
      'What would your campaign slogan be?',
    ],
    [
      'I join a pirate crew. Which job is mine?',
      'Lookout',
      'Treasure keeper',
      'Cook',
      'Captain of excuses',
      'Invent a pirate nickname for your partner.',
    ],
    [
      'We get a million views overnight. What did I post?',
      'A cooking disaster',
      'A perfect trick shot',
      'An accidental pun',
      'Our pet judging us',
      'What would you put in the caption?',
    ],
  ],
  [
    [
      'I’ve had a rough day. What would feel best first?',
      'A long hug',
      'Time to vent',
      'Something to eat',
      'Ten quiet minutes',
      'How can I tell when you need that?',
    ],
    [
      'What small surprise would make me grin on a busy day?',
      'A voice note',
      'A terrible joke',
      'A favourite snack',
      'A plan for later',
      'What’s a tiny gesture you noticed even though I thought you missed it?',
    ],
    [
      'Which compliment would stay with me the longest?',
      'You make me laugh',
      'I feel safe with you',
      'I admire your drive',
      'You notice the little things',
      'Finish the sentence “One thing I admire about you is…”',
    ],
    [
      'What would I want to find tucked inside a book?',
      'A doodle of us',
      'A photo strip',
      'A little love letter',
      'A mystery date invite',
      'What would you put on the first line of the note?',
    ],
    [
      'We’re apart for a week. What would I most look forward to?',
      'A bedtime call',
      'A shared countdown',
      'Daily photo updates',
      'A surprise delivery',
      'Choose one small ritual to try next time we’re apart.',
    ],
    [
      'I finally hit a personal goal. How do I want to celebrate?',
      'Make a big fuss',
      'Dinner for two',
      'Buy a keepsake',
      'A full day off',
      'What’s something you’re proud of lately?',
    ],
    [
      'Which part of an ordinary evening feels most like a date?',
      'Cooking together',
      'A walk after dinner',
      'A sofa cuddle',
      'Talking in bed',
      'What would make that moment even better?',
    ],
    [
      'When I’m nervous about something big, what helps most?',
      'A pep talk',
      'A practice run',
      'A silly distraction',
      'A reassuring squeeze',
      'What’s coming up that I can cheer you on for?',
    ],
    [
      'What would I most like you to teach me?',
      'A family recipe',
      'A favourite hobby',
      'A practical trick',
      'A phrase you love',
      'Give me the first lesson in twenty seconds.',
    ],
    [
      'Which memory would I want framed?',
      'A big achievement',
      'A candid laugh',
      'Our best view',
      'An ordinary morning',
      'Where would you hang that picture?',
    ],
    [
      'What’s most likely to make me feel close from far away?',
      'Doing chores on a call',
      'Matching meals',
      'Sending silly updates',
      'Planning a reunion',
      'What part of your day would you love to show me live?',
    ],
    [
      'Which detail do I secretly love someone remembering?',
      'My coffee order',
      'An important date',
      'My favourite joke',
      'A dream I mentioned',
      'What’s one little thing you’ve learned about me recently?',
    ],
  ],
  [
    [
      'What would I build into a dream home for us?',
      'A courtyard garden',
      'A cinema nook',
      'A huge kitchen',
      'A hidden library',
      'What’s the first thing you’d put in that room?',
    ],
    [
      'Which annual tradition would I start?',
      'A sunrise hike',
      'Recreate a first date',
      'A mystery weekend',
      'Make a photo book',
      'Pick a month and a place for our first one.',
    ],
    [
      'I can master one skill by next year. What do I pick?',
      'Another language',
      'Baking bread',
      'Sailing',
      'Taking portraits',
      'What could we try together for twenty minutes this week?',
    ],
    [
      'We open a tiny business together. What am I selling?',
      'Fresh pastries',
      'Plants',
      'Vintage finds',
      'Guided adventures',
      'Name our shop and its least popular product.',
    ],
    [
      'What sort of trip would I save up for?',
      'Snowy cabin',
      'Island hopping',
      'Night trains',
      'A food tour',
      'Name a place you’d love to wake up together.',
    ],
    [
      'We get a free year to live anywhere. Where do I go?',
      'A city that never sleeps',
      'A coastal village',
      'A mountain town',
      'A farm with animals',
      'What would an ordinary Tuesday there look like?',
    ],
    [
      'Which item would I put in a time capsule for us?',
      'A prediction',
      'A date receipt',
      'A photo from today',
      'An inside joke',
      'What do you hope we’ll still laugh about in five years?',
    ],
    [
      'What adventure would I be most tempted to book tonight?',
      'Hot-air balloon',
      'Overnight ferry',
      'Wildlife safari',
      'A mystery flight',
      'What would you need to hear to say yes?',
    ],
    [
      'Which lazy Sunday project sounds most like me?',
      'Grow herbs',
      'Restore furniture',
      'Make a scrapbook',
      'Test new recipes',
      'What can we start with things we already own?',
    ],
    [
      'If our future selves sent one postcard, what do I hope it says?',
      'We took the leap',
      'We still make time',
      'We found our spot',
      'We’re still silly',
      'What would you write back to them?',
    ],
    [
      'What would I like us to do more of next month?',
      'Explore somewhere new',
      'Have slow mornings',
      'Play games together',
      'Try new food',
      'Turn one of your picks into a plan for a specific day.',
    ],
    [
      'Years from now, what do I imagine us competing over?',
      'The best garden',
      'Quiz night glory',
      'The perfect pancake',
      'Who tells it better',
      'What would the winner get to choose?',
    ],
  ],
];
// Saved rooms use IDs 0–59. Append the new cards without moving the original IDs.
export const quizDeck = originals.map((rows, i) => [...rows, ...quizMore[i]]);
export const quizQuestions = [...originals.flat(), ...quizMore.flat()];
const themeIds = quizDeck.map((rows) => rows.map((row) => quizQuestions.indexOf(row)));
export function quizOrder(prior: number[]) {
  return themeIds.flatMap((pool) => fresh(pool, perTheme, prior));
}
export function prepareQuiz(m: Match) {
  m.quiz ??= { stars: [3, 3], byTheme: quizThemes.map(() => [0, 0]), followUp: '' };
  const [question, a, b, c, d] = quizQuestions[m.order[m.round]];
  m.prompt = question;
  m.options = shuffled([a, b, c, d]);
  m.quiz.followUp = '';
}
export function answerQuiz(m: Match, seat: number, value: string) {
  const q = m.quiz!;
  check(
    m.answers[seat] === null && typeof value === 'string' && /^[0-3][0-3][01]$/.test(value),
    'Choose one answer each for you and your partner.',
  );
  check(!unpack(value).star || q.stars[seat] > 0, 'You’ve used all three stars.');
  m.answers[seat] = value;
  if (m.answers.includes(null)) return;
  // Wait for both answers before changing any public counters, even the star balances.
  const picks = m.answers.map((a) => unpack(a!));
  m.revealed = true;
  q.followUp = quizQuestions[m.order[m.round]][5];
  m.correct = picks[0].mine === picks[1].mine;
  if (m.correct) m.score++;
  picks.forEach(({ prediction, star }, i) => {
    if (star) q.stars[i]--;
    if (prediction === picks[1 - i].mine) {
      const points = star ? 2 : 1;
      q.byTheme[quizTheme(m)][i] += points;
      m.points[i] += points;
    }
  });
  if (m.round + 1 === quizGame.rounds)
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}
