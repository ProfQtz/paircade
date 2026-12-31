import { freshIndices } from './rotation';
import { check } from './common';
import type { Match } from './games';

export const comicGame = {
  id: 'comic',
  title: 'Comic Chemistry',
  category: 'Creative',
  min: 25,
  rounds: 8,
  rules:
    'Make an eight-panel comic starring your cats. The first writer picks a setting, a line and a secret expression. The other reads that line, guesses the expression and writes a reply. Tap a suggestion or make up your own dialogue. A correct guess earns a heart together. Swap roles each panel, then save your comic to Memories.',
} as const;
export const moods = ['Happy', 'Smitten', 'Shocked', 'Grumpy', 'Sleepy', 'Cheeky'];
export const settings = ['Café', 'Rooftops', 'Forest', 'Beach', 'Mountains', 'Space', 'Castle', 'Home'];
export type Frame = {
  setting: number;
  opening: string;
  reply: string;
  first: number;
  faces: number[];
  caption: string;
  guess: number;
};
export type ComicState = { book: number; setup?: { setting: number; opening: string }; log: Frame[] };
type Beat = [
  setting: number,
  caption: string,
  line: string,
  alternate: string,
  reply: string,
  altReply: string,
];
export const stories: { title: string; beats: Beat[] }[] = [
  {
    title: 'A Date in Orbit',
    beats: [
      [
        0,
        'A table for two',
        'This café has a launch button.',
        'Is that a rocket outside?',
        'I only ordered the soup.',
        'Do we press it together?',
      ],
      [
        5,
        'One tiny push later',
        'We just passed the moon.',
        'I can see our house!',
        'So much for a quiet night.',
        'Next stop, dessert.',
      ],
      [
        5,
        'An incoming call',
        'The aliens want dating tips.',
        'We’re live on alien TV!',
        'Rule one, bring snacks.',
        'Let’s wave like royalty.',
      ],
      [
        3,
        'Planet Paradise',
        'The sea is pure lemonade.',
        'We have a private planet.',
        'I forgot my straw!',
        'Let’s stay till sunrise.',
      ],
      [
        2,
        'Something follows us',
        'A tiny moon is chasing me.',
        'Did that tree just wink?',
        'Quick, act like a shrub.',
        'I think it likes you.',
      ],
      [
        4,
        'An icy discovery',
        'Look, a frozen spaceship!',
        'You packed two left boots.',
        'I’ll keep you warm.',
        'Our luck is improving.',
      ],
      [
        1,
        'Back on Earth, almost',
        'We parked on a rooftop.',
        'I’m keeping the rocket.',
        'That’s one way to get home.',
        'Who’s paying for parking?',
      ],
      [
        7,
        'The next morning',
        'Fancy another coffee?',
        'Same time next galaxy?',
        'Only if you’re driving.',
        'It’s a date.',
      ],
    ],
  },
  {
    title: 'The Cupcake Caper',
    beats: [
      [
        0,
        'One cake, two suspects',
        'Our cupcake has vanished!',
        'I see crumbs on your nose.',
        'Call the pastry police!',
        'I can explain everything.',
      ],
      [
        1,
        'The chase begins',
        'Follow that flying cake!',
        'A trail of pink icing!',
        'Do you have a net?',
        'This is my kind of cardio.',
      ],
      [
        2,
        'A witness in the woods',
        'The squirrel saw it all.',
        'The birds demand a bribe.',
        'Offer them my sandwich.',
        'Ask about the frosting.',
      ],
      [
        6,
        'At the palace gates',
        'I know the secret knock.',
        'The king collects cakes.',
        'Try knocking with style.',
        'Prepare the royal forks.',
      ],
      [
        6,
        'The royal banquet',
        'That’s our missing cake!',
        'Is that a cake in a crown?',
        'Bow to the cupcake.',
        'Time for a rescue.',
      ],
      [
        3,
        'The getaway',
        'We escaped on a spoon.',
        'The frosting is melting!',
        'That was a close shave.',
        'Better eat the evidence.',
      ],
      [
        7,
        'A shocking confession',
        'I took the first bite.',
        'I wanted to surprise you.',
        'I knew it all along.',
        'I saved the cherry for you.',
      ],
      [
        0,
        'Case closed',
        'What about one more?',
        'We could open a bakery.',
        'I’ll guard the cupcakes.',
        'Make it two this time.',
      ],
    ],
  },
  {
    title: 'Our Eight O’Clock Loop',
    beats: [
      [
        7,
        'Eight o’clock again',
        'We’ve lived this date twice.',
        'Didn’t I just say that?',
        'Third time lucky.',
        'I was hoping you’d notice.',
      ],
      [
        0,
        'Trying something new',
        'I’ve ordered every dessert.',
        'Maybe the coffee is magic.',
        'That was my plan too.',
        'I’ve seen the bill twice.',
      ],
      [
        1,
        'The clock strikes eight',
        'It’s happened again.',
        'I know your next sentence.',
        'How about a plot twist?',
        'Tell me, then.',
      ],
      [
        3,
        'A spontaneous holiday',
        'We’re stuck in summer!',
        'Can we live on this beach?',
        'I could get used to this.',
        'I’ve already named a crab.',
      ],
      [
        4,
        'A change of season',
        'I built you a snow palace.',
        'The clock is frozen!',
        'So are my paws.',
        'You thought of everything.',
      ],
      [
        2,
        'A mysterious clue',
        'There’s a note from us.',
        'We left ourselves a map.',
        'Our handwriting is awful.',
        'What does it say?',
      ],
      [
        1,
        'One last try',
        'Let’s stop trying to rush.',
        'Shall we watch the stars?',
        'We have all the time.',
        'One minute, just us.',
      ],
      [
        7,
        'Eight oh one',
        'The clock moved!',
        'I’ll miss our extra dates.',
        'Can we do it all again?',
        'Tomorrow, same time.',
      ],
    ],
  },
  {
    title: 'The Royal Mix-Up',
    beats: [
      [
        6,
        'A rather odd invitation',
        'They think we’re royalty.',
        'The castle wants us back.',
        'I did wear my best socks.',
        'I’m ready to rule.',
      ],
      [
        2,
        'Lost on the way',
        'My map is upside down.',
        'That frog knows my name.',
        'Ask the trees for help.',
        'Just keep waving.',
      ],
      [
        4,
        'The royal shortcut',
        'How do we cross that peak?',
        'The dragon is asleep.',
        'We could slide down.',
        'Please don’t sneeze.',
      ],
      [
        6,
        'The surprise coronation',
        'They’ve crowned us both!',
        'My crown is made of cheese.',
        'Our first royal decree?',
        'I’m calling a holiday.',
      ],
      [
        0,
        'A kingdom in crisis',
        'The tea has run out.',
        'The royal chef has quit.',
        'I make excellent toast.',
        'Send for biscuits.',
      ],
      [
        1,
        'An escape after dark',
        'Let’s sneak out for a date.',
        'The guards are dancing.',
        'I’ve packed a picnic.',
        'Now’s our chance.',
      ],
      [
        3,
        'An island hideaway',
        'A kingdom for two!',
        'The gulls want our crowns.',
        'Let them do the paperwork.',
        'We deserve a day off.',
      ],
      [
        7,
        'Happily ever after',
        'Fancy being ordinary again?',
        'I kept the tiny throne.',
        'Only if you stay too.',
        'The sofa suits us better.',
      ],
    ],
  },
  {
    title: 'Midnight Radio',
    beats: [
      [
        7,
        'A dusty discovery',
        'This old radio still works!',
        'I found a mic in the loft.',
        'Give us your best hello.',
        'Is that red light meant to blink?',
      ],
      [
        1,
        'On air by accident',
        'Every window just lit up.',
        'I think the whole city heard us.',
        'Time for our first request.',
        'What shall we call the show?',
      ],
      [
        1,
        'Caller number one',
        'A window cleaner wants love advice.',
        'Someone’s in love, twelve floors up.',
        'Tell them to write on the glass.',
        'Hearts come off with a sponge.',
      ],
      [
        0,
        'A message in steam',
        'Look at that heart on the window!',
        'Our caller drew a giant heart!',
        'I see someone drawing one back.',
        'We’ve got a match!',
      ],
      [
        0,
        'Another request',
        'Someone wants a song for a date.',
        'We’ve been asked to sing live.',
        'I know three notes.',
        'You start. I’ll add the spoons.',
      ],
      [
        2,
        'A woodland audience',
        'The owls are joining in.',
        'Listen to that chorus of hoots.',
        'We’ve found our backing band.',
        'Put them on the payroll.',
      ],
      [
        1,
        'One last dedication',
        'This next one’s for you.',
        'I’ve saved my best tune for you.',
        'I hope nobody can hear me blush.',
        'Turn the mic off for this bit.',
      ],
      [
        7,
        'The morning ratings',
        'We’ve had a hundred letters.',
        'Every envelope has a heart on it.',
        'Shall we do it again tonight?',
        'I’ll put the kettle on.',
      ],
    ],
  },
  {
    title: 'A Whale of a Tale',
    beats: [
      [
        3,
        'An unusual delivery',
        'There’s a letter in this shell.',
        'Our post has arrived by crab.',
        'Does it say who sent it?',
        'Open it before the tide turns.',
      ],
      [
        3,
        'A very big favour',
        'A whale needs our help.',
        'It’s a whale’s birthday today.',
        'I’ve never shopped for a whale.',
        'We’ll need a bigger cake tin.',
      ],
      [
        0,
        'At the fish counter',
        'They’ve only got one sardine.',
        'One little fish for a giant party?',
        'What if we do a concert instead?',
        'Think bigger. Think music.',
      ],
      [
        2,
        'Band practice',
        'I’ve made drums out of logs.',
        'I’ve got a pine cone shaker.',
        'Give us a beat.',
        'Can we get a little louder?',
      ],
      [
        4,
        'Testing the acoustics',
        'Our echo just hit the coast.',
        'I can hear us three valleys away.',
        'That should reach a whale.',
        'Perfect. Now for the big day.',
      ],
      [
        3,
        'Showtime',
        'Our audience has surfaced!',
        'There’s a tail waving at us!',
        'One, two, three, sing!',
        'Let’s make some waves.',
      ],
      [
        3,
        'An unexpected encore',
        'The whale is singing back!',
        'I can feel the bass in my toes.',
        'Best duet of my life.',
        'That’s going on the album.',
      ],
      [
        7,
        'A very wet review',
        'Another shell came in the post.',
        'Our fan club sent us a gift.',
        'It sounds like the sea.',
        'Hold it to your ear.',
      ],
    ],
  },
  {
    title: 'The Great Sofa Race',
    beats: [
      [
        7,
        'The invitation',
        'The street race starts at noon.',
        'Have we got anything with wheels?',
        'Does the sofa count?',
        'Grab the castors and a spanner.',
      ],
      [
        7,
        'Pit stop',
        'The cushions are our airbags.',
        'I’ve fitted a cup holder.',
        'Luxury at sixty miles an hour.',
        'Just leave space for me.',
      ],
      [
        1,
        'The starting grid',
        'There’s a bed in pole position.',
        'That armchair looks fast.',
        'We’ve trained for this all Sunday.',
        'Wait till they see us recline.',
      ],
      [
        2,
        'Downhill at last',
        'We’re overtaking the wardrobe!',
        'The wind’s in my whiskers!',
        'Hold on to the remote!',
        'Full speed ahead!',
      ],
      [
        4,
        'A bend in the road',
        'We’ve lost the back wheel!',
        'My cushion just flew off!',
        'Lean left with me!',
        'Aim for that snowdrift!',
      ],
      [
        4,
        'A bright idea',
        'What if we slide the rest?',
        'I’ve found a pair of skis.',
        'I’ll steer with the footrest.',
        'Let’s try it before we thaw.',
      ],
      [
        3,
        'Over the line',
        'We landed nose first in the sand.',
        'The judges are laughing.',
        'Does that count as a finish?',
        'We win best landing, surely.',
      ],
      [
        7,
        'Our prize',
        'We won a brand new sofa!',
        'The trophy folds out into a bed!',
        'Please tell me it has brakes.',
        'Next year we take the bath.',
      ],
    ],
  },
  {
    title: 'Tiny Trouble',
    beats: [
      [
        0,
        'Tea for two',
        'My teacup just got huge.',
        'I’m smaller than a sugar cube!',
        'We’ve shrunk!',
        'Whatever you do, don’t stir.',
      ],
      [
        0,
        'A paper escape',
        'Our waiter’s bringing a spoon.',
        'Ready to fly this napkin?',
        'I’ll hold the corners.',
        'Window’s open. Jump!',
      ],
      [
        2,
        'A jungle of grass',
        'That oak tree’s a dandelion.',
        'I think we’re in the garden.',
        'Let’s find a friendly insect.',
        'A lift would be lovely.',
      ],
      [
        2,
        'A lift with wings',
        'This ladybird has two seats.',
        'Apparently we pay in pollen.',
        'Buckle up, tiny traveller.',
        'Take us to the tallest tower!',
      ],
      [
        6,
        'The tower of books',
        'I found the book of big spells.',
        'This page says how to grow.',
        'Can you lift the corner?',
        'We’ll turn the page together.',
      ],
      [
        6,
        'The small print',
        'It says we need a giant hug.',
        'One proper squeeze should do it.',
        'Come here, little one.',
        'Careful with the claws.',
      ],
      [
        1,
        'Too much magic',
        'I’m taller than the town hall.',
        'I’ve got a chimney in my sock.',
        'Quick, let go a bit!',
        'Maybe half a hug?',
      ],
      [
        7,
        'Back to normal',
        'The furniture fits again.',
        'I’m just the right size for you.',
        'I’ll stick to water from now on.',
        'One more little squeeze?',
      ],
    ],
  },
  {
    title: 'Mountain Post',
    beats: [
      [
        4,
        'The last delivery',
        'A postcard blew into my scarf.',
        'Someone’s lost a letter in the snow.',
        'I can make out an address.',
        'Let’s deliver it ourselves.',
      ],
      [
        4,
        'A peculiar address',
        'It says “The House of Echoes”.',
        'How do you post a letter to a cave?',
        'Shout and see who answers.',
        'I’ll try the doorbell.',
      ],
      [
        4,
        'A familiar voice',
        'That sounded just like you.',
        'I think that echo knows us.',
        'Ask it a tricky question.',
        'See if it knows our names.',
      ],
      [
        2,
        'Following the sound',
        'The echo says to follow the river.',
        'We’re looking for a hollow oak.',
        'I’ll race you downstream.',
        'That way, past the old bridge.',
      ],
      [
        2,
        'Inside the tree',
        'Our names are on this little box.',
        'Our initials, in our handwriting!',
        'Have we been here before?',
        'That key on your necklace might fit.',
      ],
      [
        2,
        'A forgotten promise',
        'We left this here as kittens.',
        'Look, our old friendship badges!',
        'We promised to meet here again.',
        'We picked the perfect spot.',
      ],
      [
        4,
        'Our turn to write',
        'What do we tell our future selves?',
        'Let’s send a new card up the hill.',
        'Save us a seat by the river.',
        'Bring two badges and a flask.',
      ],
      [
        7,
        'Ten winters later',
        'There’s a postcard on the mat.',
        'I recognise that handwriting.',
        'Where did I put the flask?',
        'Get your scarf. We have a date.',
      ],
    ],
  },
  {
    title: 'Snow Day in July',
    beats: [
      [
        3,
        'A change in the air',
        'Is that snow on your sunhat?',
        'The beach just turned white.',
        'I’ve only packed flip-flops.',
        'Where did summer go?',
      ],
      [
        3,
        'Making the best of it',
        'A snowcastle beats a sandcastle.',
        'I built a snowman with a shell nose.',
        'Give it a pair of sunglasses.',
        'We should send a postcard.',
      ],
      [
        0,
        'A chilly forecast',
        'The café is serving frozen soup.',
        'The weather report says July again.',
        'Someone should tell the sun.',
        'I’ll ring the weather station.',
      ],
      [
        4,
        'At the weather station',
        'The hot and cold taps got swapped.',
        'That dial says “deep winter”.',
        'How hard can this be?',
        'Turn it back very slowly.',
      ],
      [
        2,
        'A slight overshoot',
        'The trees have grown bananas.',
        'It’s raining hot custard!',
        'A little less summer, please.',
        'I think we’ve gone too far.',
      ],
      [
        4,
        'Two paws on the dial',
        'You hold winter. I’ll hold summer.',
        'Meet me in the middle?',
        'Nice and steady.',
        'There. I can feel a breeze.',
      ],
      [
        3,
        'The perfect temperature',
        'Sunshine and a cool sea breeze!',
        'The last snowflake just melted.',
        'Wait, what about our snowman?',
        'I’ll go and check the castle.',
      ],
      [
        3,
        'A familiar face',
        'That crab’s wearing our sunglasses.',
        'I recognise that shell nose.',
        'He’s found a summer job.',
        'We should ask for a photo.',
      ],
    ],
  },
  {
    title: 'A Very Quiet Haunt',
    beats: [
      [
        6,
        'House sitters',
        'Our only job is to water the ivy.',
        'We’ve got the castle to ourselves.',
        'Why are there three shadows?',
        'Did that curtain just move?',
      ],
      [
        6,
        'A timid visitor',
        'That ghost is hiding from us.',
        'It’s shaking under a sheet.',
        'Shall we offer it a cup of tea?',
        'We can be very friendly.',
      ],
      [
        0,
        'Over a biscuit',
        'It says it’s scared of the dark.',
        'It’s never done a proper haunting.',
        'We’ll give it some lessons.',
        'We could start with a small boo.',
      ],
      [
        7,
        'First rehearsal',
        'It whispered “excuse me”.',
        'That was the politest scare ever.',
        'Let’s try somewhere with an echo.',
        'We need a little more volume.',
      ],
      [
        4,
        'A mountain of courage',
        'It shouted so loud it startled me.',
        'That boo just shook the mountain!',
        'I think we’re ready.',
        'I may need a minute.',
      ],
      [
        6,
        'The midnight audience',
        'All the portraits are watching.',
        'Our pupil’s gone quiet again.',
        'Let’s get under the sheet too.',
        'We can do this together.',
      ],
      [
        6,
        'The big boo',
        'We scared the paint off them!',
        'One knight fell out of his frame!',
        'I’m calling that a success.',
        'Quick, put him back.',
      ],
      [
        7,
        'A thank-you visit',
        'There’s a spare sheet on the bed.',
        'Our friend’s here for a sleepover.',
        'I’ll leave a little light on.',
        'No scary stories tonight.',
      ],
    ],
  },
  {
    title: 'The Wrong Planet',
    beats: [
      [
        5,
        'A mix-up at arrivals',
        'My suitcase is purring.',
        'This luggage has breathing holes.',
        'We’d better open it.',
        'I think we picked up the wrong bag.',
      ],
      [
        5,
        'A pocket-sized passenger',
        'It’s a tiny green tourist!',
        'It has a phrasebook and six arms.',
        'Welcome to Earth. Almost.',
        'Does it need directions?',
      ],
      [
        1,
        'The grand tour',
        'It wants to see our finest sights.',
        'It’s asked for the best of Earth.',
        'I know a really good café.',
        'First stop, cake.',
      ],
      [
        0,
        'A local delicacy',
        'It ate the menu.',
        'It tipped the waiter in moon rocks.',
        'A very generous review.',
        'I think it likes this place.',
      ],
      [
        2,
        'A souvenir hunt',
        'It’s collecting fallen leaves.',
        'That one looks like its spaceship.',
        'Let’s press it in a book.',
        'A little bit of Earth to take home.',
      ],
      [
        3,
        'Time to go',
        'Its shuttle is landing on the sand.',
        'All six hands are waving goodbye.',
        'Do you think we’ll meet again?',
        'We should swap addresses.',
      ],
      [
        7,
        'Return post',
        'We’ve got tickets to its planet.',
        'Our green friend sent us a map.',
        'Have you packed yet?',
        'Shall we take the small case?',
      ],
      [
        5,
        'A tight squeeze',
        'Are you sure this zip will close?',
        'Move over. I’ve got the phrasebook.',
        'Next time we buy seats.',
        'I hope they open us at arrivals.',
      ],
    ],
  },
];
export const comicOrder = (prior: number[]) =>
  freshIndices(stories.length,1,prior);
export function prepareComic(m: Match) {
  m.comic ??= { book: m.order[0], log: [] };
  delete m.comic.setup;
  m.turn = (m.starter + m.round) % 2;
}
export const comicLimit = 36;
export type LinePick = { line: string; mood: number; setting?: number; guess?: number; book?: number };
function valid(index: unknown, pool: unknown[]): index is number {
  return typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < pool.length;
}
export function answerComic(m: Match, seat: number, answer: string) {
  const c = m.comic!;
  const lead = !c.setup;
  check(
    m.answers[seat] === null && !m.revealed && !m.finished && seat === (lead ? m.turn : 1 - m.turn),
    'Wait for your partner to write their line.',
  );
  check(typeof answer === 'string' && answer.length <= 400);
  let a: LinePick;
  try {
    a = JSON.parse(answer);
  } catch {
    check(false, 'Choose a line and a face.');
  }
  check(a && typeof a.line === 'string' && valid(a.mood, moods));
  const line = a.line
    .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  check(
    line.length > 0 && line.length <= comicLimit && !/[\uD800-\uDFFF]/u.test(line),
    'Write a short line or tap a suggestion.',
  );
  if (!c.setup) {
    check(valid(a.setting, settings) && valid(a.book, stories) && (m.round === 0 || a.book === c.book));
    c.book = a.book;
    m.order[0] = a.book;
    c.setup = { setting: a.setting, opening: line };
    // The words and setting are public, only the expression must stay secret.
    m.answers[seat] = String(a.mood);
    return;
  }
  check(valid(a.guess, moods), 'Guess their expression.');
  const face = Number(m.answers[m.turn]);
  m.answers[seat] = String(a.mood);
  m.correct = a.guess === face;
  if (m.correct) m.score++;
  c.log.push({
    ...c.setup,
    first: m.turn,
    faces: [face, a.mood],
    reply: line,
    guess: a.guess,
    caption: stories[c.book].beats[m.round][1],
  });
  m.revealed = true;
}
