import { openWhen } from './us-decks';
import { notes } from './date-prompts3';
import { pickNext, type DrawState } from './prompt-picker';

export function beginRun(index: number): DrawState {
  return { history: [index], shown: [index] };
}

export function drawPrompt(state: DrawState, pool: number[], random: number, newFilter = false) {
  // Back can lead to a card in the previous cycle. Avoid immediately drawing that same one.
  const current = state.history.at(-1);
  const next = pickNext(
    current !== undefined && !state.shown.includes(current)
      ? { ...state, shown: [...state.shown, current] }
      : state,
    pool,
    random,
  );
  // Prefer an unseen card on filter changes, then give the new mix a full run.
  if (newFilter && next.history.length) return beginRun(next.history[next.history.length - 1]);
  return next;
}

// The existing decks are append-only. Keep these examples matched to their original card positions.
const letters = [
  'I miss you too. For the first ten minutes of our next date, I want to sit close enough that our knees keep bumping.',
  'I always leave the radio on after you go. Today I heard our quiz show and shouted your answer as well as mine.',
  'My ideal Tuesday with you involves one shopping list, a walk home and an argument about whether we need more biscuits.',
  'What happened five minutes before that photo? I bet one of us had just asked a stranger to take it, then panicked about how to stand.',
  'I’ve been counting breakfasts. On the first morning back together I’m making those wonky pancakes you like.',
  'I almost missed what you said next because I was still delighted you’d asked me a second question.',
  'I’m leaving this hello on my pillow for you to find in the morning. Tell me the first colour you saw outside.',
  'I’ll be the one pretending to read the departures board and checking the door every six seconds.',
  'I’m already home and still wearing the smile you gave me at the crossing. Same time next week?',
  'Tell it to my voicemail. I want to wake up to every unnecessary detail, especially what the waiter said.',
  'I miss the little squeeze you give me when we’re in a crowd. Consider this two squeezes back.',
  'When you join a table, you notice who has been left out of the conversation. You were the first person to bring me in.',

  'In case you’ve forgotten, I once waved at you across a café for a full minute. You were behind me. The other person waved back.',
  'I still think about the time I told a revolving door to go ahead without me. There’s space in my hall of fame for us both.',
  'Pick a stranger’s shopping basket and invent a three-course dinner with it. I expect a full review when you reach the till.',
  'If I were there I’d lend you my jacket and spend the next hour insisting my teeth chatter when I’m happy.',
  'What did one sock say to the other after a long day? We make quite a pair, but I need some space to air things out.',
  'Before you reach for the scissors, please remember the dog’s birthday haircut. He still changes rooms when I wrap presents.',
  'Your appeal has been received. The referee accepts payment in snacks and is free for a rematch at eight.',
  'I’m in the front row next to the fruit bowl, waving a wooden spoon and demanding an encore.',
  'Draw a duck from memory with your other hand. I’ve done mine. It looks like a kettle in a hurry.',
  'An otter. You have a favourite stone, a talent for finding snacks and exceptionally strong opinions about naps.',
  'I’m preparing my most dramatic groan. If I laugh halfway through, you are legally entitled to tell it again.',
  'I’ll do the scraping. You open the window and give the smoke alarm its usual round of applause.',

  'You can tell me the whole story or just come and sit beside me. I’ve left your end of the sofa free.',
  'I wish you could hear how kindly you spoke to me the last time I made that exact mistake.',
  'Imagine our slow walk back from the beach. Start at the little blue gate. I’ll meet you by the first bench.',
  'I still remember arriving at that party knowing nobody. You made room for me. There’s always room next to me for you.',
  'I know how much you were looking forward to it. If you want to be disappointed for a while, I’ll sit here with you.',
  'Keep the nice outfit on if you fancy it. We can turn the kitchen into a restaurant and choose each other’s dessert.',
  'I’ll bring a book. You bring whatever you’re doing. We can spend an hour quietly getting in each other’s way.',
  'You remembered every birthday this month and checked everyone got home. Today I’d love to be the one asking what you need.',
  'I vote for a long lunch somewhere the chips come in a paper cone. The washing can wait until we’re back.',
  'I remember how small your first step felt to you. From here I can see how many things you do easily now that used to take all day.',
  'I’ve reserved the big blanket for you. I’ll be available to fetch the remote once you’re properly tucked in.',
  'Start in the middle if that’s easiest. I know the cast of characters and I’m happy to listen.',

  'My favourite part of trying something new with you is the face you make when it suddenly clicks. I hope I get to see it today.',
  'Remember when you said you couldn’t do the first five minutes? You ended up showing someone else how to start.',
  'I’ve been checking my phone too. Whatever the message says, I still want to make dinner with you tonight.',
  'Before you unpack everything, take a picture of the view. One day we’ll be able to point out how much has changed.',
  'I’ll listen to both versions of the plan. If one of them makes your whole face light up, I’ll tell you.',
  'You explained the tricky bit so clearly over breakfast that I could explain it back. Take that version into the room.',
  'You kept the old notebook all this time. I’m so glad you’re giving yourself another page.',
  'Send me a picture of something I’d walk straight past. I love finding out what catches your eye.',
  'I’m proud of the way you’ve started asking different questions. I’ll be here for the next attempt too.',
  'I’ve lost count of the times I’ve been grateful to the person brave enough to ask what I was wondering.',
  'In five minutes I’ll be cheering you on from my very ordinary seat on the bus. I might even clap.',
  'I remember the first time you said the idea out loud and then changed the subject. Look how far you’ve taken it.',

  'Say it again, slowly. I want to hear the exact words you read and what you did with your hands afterwards.',
  'I noticed. You went back after everyone left and made sure the new person had a way home.',
  'My favourite thing about this birthday is getting to know a whole new year of you. Pick the cake and I’ll handle the candles.',
  'I hope you got a photo. I still have the scrap of paper where you wrote this down for the first time.',
  'I felt so lucky when you finally told me what you were working towards. I’m even happier to see you get there.',
  'You’ve probably forgotten their face already, but I bet they’ll remember the person who stopped and helped.',
  'Please write down the bit you thought you couldn’t do. I want you to have it for the next time you surprise yourself.',
  'Do the little turn you do in the hall mirror. That exact smile is the best part of the outfit.',
  'I’m declaring tonight a meeting-free zone. The only item on the agenda is what to put on the pizza.',
  'Choose our table now. When you take me there, I want the full tour, right down to the best spot to people-watch.',
  'I remember the evening when the whole thing was three loose pages on the floor. I hope you’re taking a proper victory lap.',
  'I know how long you spent rehearsing that sentence. I’m glad you’ve kept some of the weekend for yourself.',

  'You’ve found a little pocket of time nobody knows about. I’d spend it tracing the shapes the curtains make on the ceiling.',
  'Please make one tiny snowball for me. I’m imagining the squeak of your shoes and the scarf pulled up over your nose.',
  'Give that sky a paint name. Mine tonight is Peach Jam on a Blue Plate. What would yours be?',
  'I think I finally know the exact colour you like your tea. I’m practising in case there’s a test.',
  'Tell me where you were when you heard it. I’d love to know which tiny bit of our story came back to you.',
  'Take the long route to the bakery and pick the thing you’ve never tried. I’ll want a very detailed description.',
  'I wonder how many times we’ve both stopped to look up in the same minute. I’m counting tonight as one.',
  'This is my favourite weather for sitting beside you with our feet tucked under the same cushion.',
  'I’ve got a question for you tonight. If I could step through the screen for an hour, where would we go?',
  'Garlicky pasta, too much cheese and the crispy bits from the pan on your plate. You get first pick of the bowls.',
  'You always spot the good bits growing through the pavement. I’m getting better at noticing them because of you.',
  'If I saw you across a room today, I’d still spend ten minutes trying to think of a clever way to say hello.',
];

const endings = [
  'the little nod you gave the bus driver.',
  'you start rubbing the corner of your eye.',
  '“I thought you might like this.”',
  'you joined in with my terrible bird impression.',
  'the way one eyebrow always gets there first.',
  'that look we exchanged when the waiter brought six spoons.',
  'the tiny world inside your favourite hobby.',
  'remembering the name of my neighbour’s very old dog.',
  'what you wanted to be when you were seven.',

  'getting the duvet into its cover on the first attempt.',
  'that you review park benches for a very serious magazine.',
  'a train snack. You always bring something crunchy.',
  'a sleepy badger with an excellent sense of direction.',
  'that our two left gloves miss each other.',
  'every alarm I’ve ever snoozed.',
  'a second portion of those little potatoes.',
  'helping at a local dog show.',
  'that a shared pudding needs two spoons of equal size.',

  'the way you wait for the slowest walker.',
  'we’re doing separate things in the same room.',
  'that you make a whole table feel welcome.',
  'turn a nearly empty fridge into dinner.',
  'making that phone call you’ve been putting off.',
  'how much I look forward to hearing your voice.',
  'inventing names for all the cats on the walk home.',
  'that every character gets a different voice.',
  'the calm just after we stopped laughing.',

  'the harbour before the first ferry leaves.',
  'a midnight walk to the all-night bakery.',
  'warm socks, a pear and the crossword I can’t finish alone.',
  'picking the best chips on the seafront.',
  'the shortcut through the allotments.',
  'making bowls on a pottery wheel.',
  'build a cinema under the dining table.',
  'take you to the market before the crowds arrive.',
  'the old library, because the chairs face the river.',

  'that your guest appearance in my dream was excellent.',
  'to come prepared with one very bad joke.',
  'how often we both stop to read the same sign.',
  'what a really good day off looks like for you.',
  'give you a whole morning with no interruptions.',
  'you rescuing my scarf from the wind.',
  'a photo of our shoes at the end of every trip.',
  'the five minutes we spent choosing a single apple.',
  'I’m still thinking about your smile on the walk home.',

  'return a teaspoon and stay for an hour.',
  'the very front of the top deck.',
  'a laugh in the middle of a sneeze.',
  '“Very important person. Extra marshmallows.”',
  'books, sea air and other people’s dogs.',
  'the tiny ridiculous thing that happened in the lift.',
  'how lovely it is that we can just be here.',
  'the warm side of my pillow.',
  'a sunrise swim followed immediately by hot chocolate.',
  'my brief career as a competitive potato peeler.',

  'chief spotter of tiny good things.',
  'patience with people trying to park.',
  'which bakery makes the most generous cinnamon bun.',
  '“I knew them before the famous roast potatoes.”',
  'that your sourdough needs urgent supervision.',
  'getting us both home the moment our feet start hurting.',
  'whether a sandwich tastes better cut into triangles.',
  'the person who put our tables next to each other.',
  'half a cheesecake and a very good back rub.',
  'the rehearsal for our synchronised walk through a revolving door.',

  'the part that took six attempts.',
  'letting me change my mind halfway through a sentence.',
  'want to see what you’ll try next.',
  'asking for a second chance.',
  'the first person who came to you for advice.',
  'the people who have just joined the group.',
  'your knack for laughing at a change of plan.',
  'you have wonderful news and nobody is picking up.',
  'finally keeping that basil plant alive.',
  'waited for me to finish my story.',

  'the obstacle course we built out of garden chairs.',
  'saving you the best seat on the coach.',
  'choosing the first photo I sent you.',
  'the tiny umbrella that nearly took off.',
  'I realised you’d taken the earlier train to surprise me.',
  'my grandad letting me draw on his old maps.',
  'the click of the gate at the bottom of the garden.',
  'that I practised saying your name before our first date.',
  '“If the kettle’s on, there’s room for one more.”',
  'still want to hear my invented ghost stories.',

  'emergency chocolate and mismatched birthday candles.',
  'you had never seen the sea from a train before.',
  'eat breakfast outside in our slippers.',
  'a button that sends you the good half of my biscuit.',
  'the snack that got us there.',
  'spotting the most spectacularly wonky Christmas tree.',
  'you laughing at the map we’ve been holding upside down.',
  'get asked whether we want the usual before we sit down.',
  'a heated bench for chilly stargazing nights.',
  'a second-hand bookshop with a resident cat.',

  'the front door opening a second before you knock.',
  'leaving room for one last story.',
  'a message from someone you miss.',
  'the bit where we wander without a plan.',
  'that I still remember the exact colour of your coat that day.',
];

export type WritingPrompt = { topic: string; title: string; example: string; start: string };
const letterTopics = [
  'Missing you',
  'Make them laugh',
  'Hard days',
  'Big moments',
  'Celebrate',
  'Everyday romance',
];
export const letterPrompts: WritingPrompt[] = openWhen.map((occasion, i) => ({
  topic: letterTopics[Math.floor(i / 12)],
  title: 'Open when ' + occasion,
  example: letters[i],
  start: '',
}));
// End position (exclusive) of each consecutive run of starters in the notes deck.
const noteTopics: [number, string][] = [
  [9, 'First sparks'],
  [18, 'Playful'],
  [27, 'Appreciation'],
  [36, 'Future dates'],
  [45, 'Goodnight'],
  [55, 'Thinking of you'],
  [65, 'Playful'],
  [75, 'Appreciation'],
  [85, 'Memories'],
  [95, 'Future dates'],
  [100, 'Goodnight'],
];
export const notePrompts: WritingPrompt[] = notes.map((title, i) => {
  const topic = noteTopics.find(([end]) => i < end)![1];
  const start = title.replace(/…$/, i === 44 || i === 48 ? '. ' : ' ');
  return { title, topic, example: start + endings[i], start };
});
export function messageForCopy(prompt: WritingPrompt, body: string, isLetter: boolean) {
  return isLetter ? prompt.title + '\n\n' + body.trim() : body.trim();
}

export const stages = ['First dates', 'New couples', 'Living together', 'Years together', 'Long distance'];
export const moods = ['Playful', 'Thoughtful', 'Romantic'];
// Each stage has three rounds of five and a matching second question.
const rounds = [
  [
    [
      'What would you name a café that only served your favourite snack?',
      'Which harmless task deserves its own medal?',
      'What hobby could you convincingly explain for exactly thirty seconds?',
      'What would your best friend warn me about before a team quiz?',
      'If we got locked in a department store overnight, which floor would you head for?',
    ],
    [
      'Which small decision made this week better?',
      'Where do you go when you need an hour to yourself?',
      'Which skill would you love to learn from someone in your family?',
      'What are you surprisingly patient with?',
      'What was the last invitation you were delighted to get?',
    ],
    [
      'How would you turn a ten-minute walk into a date?',
      'Which detail about tonight would you put in a postcard?',
      'Which type of compliment catches you pleasantly off guard?',
      'What would you put in a picnic for someone you wanted to impress?',
      'When did you last catch yourself smiling at a message?',
    ],
  ],
  [
    [
      'Who would be the unreliable narrator in a film about us?',
      'What would you put on a tourist map of my neighbourhood?',
      'Which one of my habits would be easiest to impersonate?',
      'What tiny mystery about me would you hire a detective to solve?',
      'What should be our team name for a race we will definitely lose?',
    ],
    [
      'What part of a normal day would you like me to see?',
      'What would you like us to take slowly?',
      'Who knows when you need a change of scene?',
      'Which of your friends would you like me to meet over breakfast?',
      'What makes it easy for you to ask someone for a favour?',
    ],
    [
      'Which hello between us would you love to repeat?',
      'What small sign tells you that I’m looking forward to seeing you?',
      'Which first date detail turned out to be very typical of me?',
      'Where would you take me if our next date started at sunrise?',
      'What would be a lovely first tradition to borrow from another couple?',
    ],
  ],
  [
    [
      'Which appliance in our kitchen has the strongest personality?',
      'What is the strangest thing we both agree belongs in the fridge?',
      'Which item in the house would win an award for disappearing?',
      'If we swapped wardrobes for a day, what would you steal permanently?',
      'Which household chore would be funniest to watch in slow motion?',
    ],
    [
      'What part of our home feels most like you?',
      'When does a quiet evening together feel especially good?',
      'Which small change to our morning would save you a headache?',
      'What did your childhood home always have that ours could use?',
      'Which weekly job could we make more pleasant together?',
    ],
    [
      'Where could I hide a note that you would find by lunchtime?',
      'What would you like to be woken up to on a lazy Sunday?',
      'When do we accidentally turn an errand into a date?',
      'Which corner of our place would make a good table for two?',
      'What do I do when I get home that makes you feel loved?',
    ],
  ],
  [
    [
      'Which old phase of ours deserves a comeback for one night?',
      'Which of our household sayings needs an explanation for guests?',
      'What scene from our life would make a perfect silent comedy?',
      'Which of our joint decisions would have baffled the early versions of us?',
      'If our in-jokes were a museum, what would visitors see first?',
    ],
    [
      'Which decision did we get better at making together?',
      'What have I started doing in the last year that you admire?',
      'Which of your ambitions has changed most since we met?',
      'Which ordinary day taught you something new about us?',
      'When do we bring out each other’s curiosity?',
    ],
    [
      'Which place would you like to introduce me to all over again?',
      'What is your most vivid memory of me waiting for you?',
      'Which detail about the way we met gets better every time you tell it?',
      'If we could recreate one meal from our past, what would we cook?',
      'Which of our routines would you still like to have at eighty?',
    ],
  ],
  [
    [
      'If our video calls had a blooper reel, which moment would open it?',
      'What could I post to you that would make customs laugh?',
      'Which object in the background of my calls needs a name?',
      'What ridiculous item would you make room for in my suitcase?',
      'If our two towns had to swap landmarks, what would you trade?',
    ],
    [
      'Which five minutes of your day do I hear too little about?',
      'What makes it easier to say goodbye after a good call?',
      'When does a short message mean more than a long call?',
      'What would help us both enjoy the first hour of a visit?',
      'Which part of your week is easiest for us to share?',
    ],
    [
      'What would you like to find in my pocket when we meet again?',
      'What view from your window would you like to show me in person?',
      'Which first errand should we run together after a long time apart?',
      'How would you ask me out using only three photos?',
      'If we had a whole evening in the same time zone, what would you plan?',
    ],
  ],
];
const followUps = [
  [
    [
      'What would the sign above the door look like?',
      'Who would you nominate for a lifetime achievement award?',
      'Can you give me your thirty-second masterclass now?',
      'What category should we secretly hope comes up?',
      'What would we leave behind as evidence?',
    ],
    [
      'What almost stopped you doing it?',
      'What is the first thing you notice when you arrive?',
      'What would be the best bit of spending a day learning together?',
      'Who first noticed you had that talent?',
      'What would be your version of that invitation for someone else?',
    ],
    [
      'Where would we have to stop on the way?',
      'Who would you want to send it to?',
      'Can you remember the last time someone gave you one?',
      'Which item would you save until the very end?',
      'Was it the words or the timing that got you?',
    ],
  ],
  [
    [
      'Which scene would we remember completely differently?',
      'Which spot would make the best cover photo?',
      'Would you give me a tiny demonstration?',
      'How quickly would the detective solve it?',
      'What would we put on our matching T-shirts?',
    ],
    [
      'What would I be surprised to see?',
      'What would feel like a lovely next step?',
      'How do they usually spot it?',
      'Which two things would we start talking about first?',
      'What’s a small favour I could do this week?',
    ],
    [
      'What do you remember about the moment before we met?',
      'What do you do just before you see me?',
      'Did your first impression turn out to be right?',
      'What would we pack the night before?',
      'How could we make it feel like our own tradition?',
    ],
  ],
  [
    [
      'What would it say about the way we cook?',
      'Who would be most baffled if they opened our fridge?',
      'Where did we find it last time?',
      'What would you leave for me to wear?',
      'How would you commentate on the action?',
    ],
    [
      'Is there anything of yours you’d love to put on display?',
      'What would you like me to do when you need that kind of quiet?',
      'Would it help to try that for a week?',
      'Who used it most when you were little?',
      'What should we do afterwards as a reward?',
    ],
    [
      'What would the first line say?',
      'How late should I let you sleep?',
      'How could we make that happen again this week?',
      'What would be on our menu?',
      'Which little welcome should we keep even on busy days?',
    ],
  ],
  [
    [
      'What would we have to dig out of the cupboard?',
      'What’s the best version of its origin story?',
      'What sound effect would ruin the silence?',
      'Which of us would have been harder to convince?',
      'What souvenir would the gift shop sell?',
    ],
    [
      'Which old habit did we have to let go of?',
      'How could you tell it was starting to stick?',
      'What would you like more room for this year?',
      'Which detail do you think I remember from that day?',
      'What should we find out together next?',
    ],
    [
      'What would I notice now that I missed the first time?',
      'What did we do in the hour after that?',
      'Who else knows that part of the story?',
      'How close to the original do we need to get?',
      'What do you imagine we’ll be laughing about by then?',
    ],
  ],
  [
    [
      'What would the freeze-frame look like?',
      'What would you put on the customs label?',
      'What would its job be if it joined our call?',
      'What would have to come out to make space?',
      'Where would you put the new arrival?',
    ],
    [
      'What usually happens in those five minutes?',
      'What would you like our last minute on the phone to feel like?',
      'Can you remember one that came at exactly the right time?',
      'What could we leave until the following day?',
      'What would be fun to do at the same time?',
    ],
    [
      'What could I tuck inside your bag for the journey home?',
      'When does that view look its best?',
      'Where would you take me on the way back?',
      'Which photo would give away the plan?',
      'Which moment would you most want to stretch out?',
    ],
  ],
];
export const questions = rounds.flatMap((stage, s) =>
  stage.flatMap((round, m) =>
    round.map((text, i) => ({
      text,
      stage: stages[s],
      mood: moods[m],
      follow: followUps[s][m][i],
    })),
  ),
);

export const themes = ['Date style', 'Everyday rhythms', 'Showing care', 'Working together'];
export type Scenario = { text: string; answers: [string, string, string]; follow: string };
export const scenarios: Scenario[] = [
  {
    text: 'You both get a free Saturday. What sounds best?',
    answers: [
      'Try somewhere neither of us knows',
      'Make something together',
      'Get cosy with familiar favourites',
    ],
    follow: 'What would turn a free afternoon into a treat for both of you?',
  },
  {
    text: 'You’re a month away from a special occasion. How do you plan it?',
    answers: [
      'Keep the day free and see what happens',
      'Book one thing and improvise the rest',
      'Pick the whole itinerary together',
    ],
    follow: 'Which part would you enjoy planning and which would you like to leave open?',
  },
  {
    text: 'You’ve picked a game for tonight. What makes it fun?',
    answers: ['Trying to beat each other', 'Solving something as a team', 'Making each other laugh'],
    follow: 'What game would let you do a bit of both?',
  },
  {
    text: 'You’re both busy this week. How would you most enjoy catching up?',
    answers: [
      'Short messages as things happen',
      'One proper conversation at the end of the day',
      'A set time to look forward to',
    ],
    follow: 'When is it easiest for you to give someone your attention?',
  },
  {
    text: 'You have a slow morning together. What comes first?',
    answers: ['A little time to myself', 'A chat over breakfast', 'Getting outside together'],
    follow: 'What could happen after the first half hour so that you both get your kind of morning?',
  },
  {
    text: 'You’ve spent two weekends out with friends. What do you fancy next?',
    answers: ['Invite a few people over', 'Have a date just for two', 'Make space for separate plans'],
    follow: 'How do you tell each other when you need time to recharge?',
  },
  {
    text: 'You’ve had a frustrating day. What would feel good first?',
    answers: ['Someone to listen', 'Help with one practical thing', 'A distraction to help me switch off'],
    follow: 'What could your partner ask before deciding how to help?',
  },
  {
    text: 'You’ve done something you’re proud of. How should we mark it?',
    answers: [
      'Make a bit of a fuss',
      'Tell me exactly what you noticed',
      'Set aside time for a small celebration',
    ],
    follow: 'Which achievement would you like to celebrate again?',
  },
  {
    text: 'Which surprise would make you feel especially seen?',
    answers: [
      'A little note with a shared joke',
      'A favourite snack I forgot I mentioned',
      'An ordinary chore already done',
    ],
    follow: 'What small detail made a recent surprise work?',
  },
  {
    text: 'We need to make a tricky choice together. Where do we start?',
    answers: [
      'Talk it through as we go',
      'Think separately before comparing notes',
      'Write down the options side by side',
    ],
    follow: 'What helps you feel heard before a decision is made?',
  },
  {
    text: 'A date gets cancelled at the last minute. What happens next?',
    answers: ['Find another outing straight away', 'Stay in and invent a new plan', 'Move it to another day'],
    follow: 'What is your favourite easy backup plan?',
  },
  {
    text: 'We’re learning something together and get stuck. What’s your instinct?',
    answers: ['Try a few more ideas', 'Find an example to follow', 'Take a break and come back fresh'],
    follow: 'How would you recognise that one of you needs a breather?',
  },
];
const plans = [
  [
    'Pick two streets neither of you knows and take each other on a photo tour, in person or over a call.',
    'Choose an unfamiliar ingredient and invent a snack together. Give it a name and design the packet.',
    'Take a virtual walk around a new city from the sofa, with your favourite snacks.',
  ],
  [
    '',
    'Each draw half of an imaginary creature, reveal both halves and invent its life story together.',
    'Recreate a favourite café treat at home and give your kitchen café a name.',
  ],
  ['', '', 'Revisit a favourite date at home. Swap stories about the tiny details you remember differently.'],
];
const finishes = [
  [
    'Finish with a two-player challenge. Winner chooses the snack.',
    'Try beating a shared score first, then play a friendly tie-breaker.',
    'End with a competition for the worst portrait drawn in thirty seconds.',
  ],
  [
    '',
    'Finish with a puzzle where you each have a different clue.',
    'Work together to tell a deliberately ridiculous story, one line each.',
  ],
  ['', '', 'End with a dramatic reading of each other’s shopping lists.'],
];
function combine(matrix: string[][], a: number, b: number) {
  return matrix[Math.min(a, b)][Math.max(a, b)];
}
export function results(a: number[], b: number[]) {
  const matches = scenarios.map((_, i) => a[i] === b[i]);
  const breakdown = themes.map((theme, i) => ({
    theme,
    score: matches.slice(3 * i, 3 * i + 3).filter(Boolean).length,
  }));
  const count = matches.filter(Boolean).length;
  return {
    count,
    breakdown,
    firstDifference: matches.indexOf(false),
    plan: combine(plans, a[0], b[0]) + ' ' + combine(finishes, a[2], b[2]),
  };
}
