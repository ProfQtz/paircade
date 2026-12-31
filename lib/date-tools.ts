import type { GameId } from './games';

export type ToolId =
  'ideas' | 'compatibility' | 'letters' | 'wheel' | 'bucket' | 'notes' | 'bingo' | 'questions';
export type DateTool = {
  id: ToolId;
  slug: string;
  title: string;
  label: string;
  badge: string;
  intro: string;
  description: string;
  hero: GameId;
  games: GameId[];
  guides: string[];
  more: ToolId[];
  rounds: GameId;
  tips: [string, string][];
};
export const toolsForTwo: DateTool[] = [
  {
    id: 'ideas',
    slug: 'date-idea-generator',
    label: 'Date idea generator',
    title: 'Random Date Idea Generator',
    badge: 'Plan tonight',
    hero: 'date',
    intro:
      'Pick where you’ll be, how long you have and what you feel like doing. Get three dates you can start with things you already have or a small budget.',
    description:
      'Find three date ideas for your mood, budget and time together. Choose a night in, an outing or a long-distance video date and get a plan for each.',
    games: ['date', 'auction', 'bucket'],
    guides: ['indoor-date-night-ideas', 'virtual-date-night-ideas'],
    more: ['wheel', 'bucket'],
    rounds: 'together',
    tips: [
      [
        'What if we’re in different places?',
        'Choose Video call. For a short date, each find a photo with a good story. Show only a corner and let your partner guess where you were.',
      ],
      [
        'What does the budget cover?',
        'Prices are rough totals for two in pounds, excluding travel. Free ideas assume you can use everyday things you already own. Check local prices before heading out.',
      ],
    ],
  },
  {
    id: 'compatibility',
    slug: 'couples-compatibility-quiz',
    label: 'Compatibility quiz',
    title: 'Couples Compatibility Quiz',
    badge: '12 scenarios',
    hero: 'quiz',
    intro:
      'Take turns on one screen. Choose what feels right for you, pass the device and see which little decisions you’d make the same way.',
    description:
      'Take a 12-scenario compatibility quiz for two on one phone. Answer separately, compare choices and find a date idea that fits the way you both think.',
    games: ['know', 'quiz', 'scale'],
    guides: ['games-for-new-couples', 'games-on-one-phone'],
    more: ['questions', 'ideas'],
    rounds: 'know',
    tips: [
      [
        'What does the score mean?',
        'It describes how often your choices lined up in this round. A different answer makes a good opener. Ask what detail would change the other person’s mind.',
      ],
      [
        'Can we compare answers on two phones?',
        'This quiz uses one shared device. For a live game on two screens, try Couples Quiz Show below. You each make a choice and predict the other person’s answer.',
      ],
    ],
  },
  {
    id: 'letters',
    slug: 'open-when-letter-ideas',
    label: 'Open When letters',
    title: '72 Open When Letter Ideas',
    badge: '72 occasions',
    hero: 'letters',
    intro:
      'Choose a moment when a letter might make a difference. Borrow an opening, add a memory only the two of you share and keep the rest in your own words.',
    description:
      'Browse 72 Open When letter ideas with examples for your partner. Choose an occasion, write a personal letter and copy it for an envelope or message.',
    games: ['letters', 'capsule', 'notes'],
    guides: ['romantic-games-for-couples', 'games-to-play-over-text'],
    more: ['notes', 'questions'],
    rounds: 'midnight',
    tips: [
      [
        'What goes on the envelope?',
        'Write the occasion on the outside. For “Open when the train pulls away”, tuck a memory of the visit inside and finish with the first thing you’ll do next time.',
      ],
      [
        'Can I leave a letter for later?',
        'Copy your draft before leaving. This page doesn’t deliver or store it. For a future date, open Time Capsule below and write your messages together.',
      ],
    ],
  },
  {
    id: 'wheel',
    slug: 'date-night-wheel',
    label: 'Date night wheel',
    title: 'Spin the Date Night Wheel',
    badge: 'Make your own',
    hero: 'auction',
    intro:
      'Choose a wheel or fill it with your own ideas. Each of you gets one veto before the spin. The winner is your plan for tonight.',
    description:
      'Spin a custom date night wheel with ideas for staying in, going out or a video call. Add your own choices and spin without repeating the last pick.',
    games: ['auction', 'date', 'cup'],
    guides: ['games-for-couples-when-bored', 'competitive-games-for-couples'],
    more: ['ideas', 'bingo'],
    rounds: 'quiz',
    tips: [
      [
        'How can we both have a say?',
        'Take turns adding two choices each. Remove anything outside your shared budget and agree to try the winner for at least ten minutes.',
      ],
      [
        'What if we’re on a call?',
        'Share the screen with the wheel. One person adds ideas while the other decides when to spin. Copy the winning idea into your chat so you both have the plan.',
      ],
    ],
  },
  {
    id: 'bucket',
    slug: 'couples-bucket-list',
    label: 'Couples bucket list',
    title: '180 Couples Bucket List Ideas',
    badge: 'Shared checklist',
    hero: 'bucket',
    intro:
      'Save the things you’d love to do together and tick them off as you go. Start on this device or create a shared list for both of you.',
    description:
      'Pick from 180 couples bucket list ideas for local adventures, video dates, travel, food and more. Make a shared checklist and mark off finished dates.',
    games: ['bucket', 'future', 'bingo'],
    guides: ['indoor-date-night-ideas', 'long-distance-games'],
    more: ['bingo', 'ideas'],
    rounds: 'together',
    tips: [
      [
        'Where should we start?',
        'Pick one idea you can do by Sunday, one to plan for next month and one big dream. Put a time against the first one while you’re both here.',
      ],
      [
        'Who can see our choices?',
        'Your device list stays in this browser. Creating a shared link stores the selections and completion marks online. Anyone with the link and site access can edit them. Shared lists expire after 180 days without an edit.',
      ],
    ],
  },
  {
    id: 'notes',
    slug: 'love-note-ideas',
    label: 'Love note ideas',
    title: '100 Love Note Ideas for Your Partner',
    badge: '100 starters',
    hero: 'notes',
    intro:
      'Find a sentence that sounds like you. Finish it with an ordinary detail, an inside joke or something you’ve been meaning to say.',
    description:
      'Explore 100 love note starters and examples for your partner. Write a short, funny or affectionate note, personalise it and copy it into a message.',
    games: ['notes', 'adore', 'little'],
    guides: ['romantic-games-for-couples', 'games-to-play-over-text'],
    more: ['letters', 'questions'],
    rounds: 'midnight',
    tips: [
      [
        'What makes a short note feel personal?',
        'Start with a specific thing you noticed. “You warmed my side of the bed with a hot water bottle before I got home” says exactly what made you feel loved.',
      ],
      [
        'Can we write to each other at the same time?',
        'Try the Love Notes game below. You’ll both finish the same starter privately, then open the two answers together. Copy any draft here before you leave.',
      ],
    ],
  },
  {
    id: 'bingo',
    slug: 'date-night-bingo',
    label: 'Date night bingo',
    title: 'Printable Date Night Bingo for Couples',
    badge: 'Play or print',
    hero: 'bingo',
    intro:
      'Build a card for a night in, an outing or a video call. Mark the little moments as they happen. Five in a row wins.',
    description:
      'Make a printable date night bingo card for two. Pick a theme, shuffle the squares, play on your phone or print a fresh card for your next date.',
    games: ['bingo', 'show', 'together'],
    guides: ['facetime-games-for-couples', 'indoor-date-night-ideas'],
    more: ['wheel', 'bucket'],
    rounds: 'likely',
    tips: [
      [
        'How do we play together?',
        'Use one card as a team. The centre heart is free. Complete any row, column or diagonal. For a race, print two different cards and keep track separately.',
      ],
      [
        'How do we keep the same card on a call?',
        'Choose Print card and use Save as PDF if your device offers it. Send that file to your partner. You can also share a screen and mark one board together.',
      ],
    ],
  },
  {
    id: 'questions',
    slug: 'random-questions-for-couples',
    label: 'Question generator',
    title: 'Random Question Generator for Couples',
    badge: '75 questions',
    hero: 'midnight',
    intro:
      'Choose where you are in your relationship and the mood you’re in. Take turns answering, then try the follow-up if there’s more to tell.',
    description:
      'Shuffle 75 questions for couples by mood and relationship stage. Get follow-ups for first dates, long-distance calls and years of shared stories.',
    games: ['midnight', 'finish', 'truths'],
    guides: ['questions-for-couples', 'games-for-new-couples'],
    more: ['compatibility', 'notes'],
    rounds: 'show',
    tips: [
      [
        'Which question should we start with?',
        'Pick the stage that feels closest, then choose a light mood. Answer the same question before moving on. Either of you can skip a card.',
      ],
      [
        'Can we play over text?',
        'Copy one question into your chat. Take turns sending a short voice note back, then use the follow-up to find out what happened next.',
      ],
    ],
  },
];
export const toolPath = (t: DateTool) => '/tools/' + t.slug;
export const toolAt = (slug: string) => toolsForTwo.find((t) => t.slug === slug);
export const toolById = (id: ToolId) => toolsForTwo.find((t) => t.id === id)!;
export const toolForGame = (id: GameId) =>
  toolsForTwo.find((t) => t.hero === id) ?? toolsForTwo.find((t) => t.games.includes(id));
export function toolForGuide(slug: string) {
  const match = toolsForTwo.find((t) => t.guides.includes(slug));
  if (match) return match;
  switch (slug) {
    case 'creative-virtual-date-ideas':
      return toolById('letters');
    case 'two-player-browser-games':
    case 'online-board-games-for-two':
      return toolById('wheel');
    case 'co-op-games-for-two':
      return toolById('bingo');
    default:
      return toolById('questions');
  }
}
