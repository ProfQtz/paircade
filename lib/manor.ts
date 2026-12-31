import { check, shuffled } from './common';
import type { Match } from './games';

export const manorGame = {
  id: 'manor',
  title: 'Moonlight Manor',
  category: 'Co-op',
  min: 30,
  rounds: 8,
  rules:
    'Someone at the manor is planning a surprise. Take turns opening three glowing windows for clues, then agree on one guest, room and object. Each selection passes the turn. Tap a different choice to change it. Only one combination fits every clue. Start each case with 3 stars. Hints and wrong accusations cost 1 each, down to 1 for solving it yourselves. After two hints you can ask the butler to solve it for 0.',
} as const;

// The labels are shuffled independently for each case. Codes below are predicates
// over a candidate triple, kept server-side until the mystery is solved.
// > implication, = both or neither, - cannot both occur, + at least one.
// A leading number means exactly that many of the following tokens apply.
type Chapter = {
  title: string;
  scene: string;
  items: string[];
  clues: [string, string][];
  hints: [string, string];
  why: string;
  twist: string;
  ask: string;
};
export const manorGuests = ['Pip', 'Basil', 'Cleo', 'Lulu', 'Hugo', 'Kit', 'Mira', 'Ziggy'];
const rooms = ['Attic', 'Library', 'Kitchen', 'Study', 'Gallery', 'Ballroom', 'Cellar', 'Hall'];
const chapters: Chapter[] = [
  {
    title: 'The biscuit bandit',
    scene:
      'A midnight ball for two. Eight suspicious cats. And someone has hidden every last heart biscuit. Who, where and with what?',
    items: ['Tin', 'Box', 'Bag', 'Basket', 'Sack', 'Jar'],
    clues: [
      ['-b', '{b} was asleep on the invitation list the entire time.'],
      ['+xy', 'Crumbs match the {x} or the {y}.'],
      ['>cz', '{c} would only take biscuits in the {z}.'],
      ['+rs', 'The stash is in the {r} or the {s}.'],
      ['-as', '{a} never sets paw in the {s}.'],
      ['>rx', 'Only the {x} fits the hiding spot in the {r}.'],
    ],
    hints: [
      '{c} needs the {z}. Does it match the crumbs?',
      'That leaves {a}. Which hiding spot would {a} avoid?',
    ],
    why: 'The crumbs exclude the {z}, so {c} is out. {b} was asleep. {a} avoids the {s}, leaving the {r}, where only the {x} fits.',
    twist: 'The biscuits have tiny arrows iced on them. They point to a portrait that just sneezed.',
    ask: 'What snack would I catch you sneaking at midnight?',
  },
  {
    title: 'The haunted portrait',
    scene:
      'A portrait sneezes every time you walk past. Find the cat behind the trick, the room and the prop.',
    items: ['Feather', 'Fan', 'Whisk', 'Brush', 'Plume', 'Duster'],
    clues: [
      ['-t', 'The {t} has no portraits.'],
      ['-z', 'The {z} is still sealed in its wrapper.'],
      ['1sx', 'Exactly one detail is right — the {s} or the {x}.'],
      ['-sy', 'Nobody brought the {y} into the {s}.'],
      ['+ab', 'The reflection shows either {a} or {b}.'],
      ['>bs', 'If {b} pulled the prank, it happened in the {s}.'],
    ],
    hints: [
      'Try the {s}. The {x} would be out. Which prop could still work?',
      'No prop fits the {s}. That rules out {b} too.',
    ],
    why: 'The {s} rules out the {x} and the {y}. The {z} is sealed. So it was the {r}, with the {x}. Of the two cats in the reflection, only {a} fits.',
    twist: 'Behind the frame you find a note. “Sorry. Needed a distraction. Check the flowers.”',
    ask: 'What harmless prank could I actually fool you with?',
  },
  {
    title: 'A rose goes missing',
    scene:
      'One cat has borrowed the prize rose. Track down the guest, the room and the object hiding the stem.',
    items: ['Boot', 'Vase', 'Cup', 'Bottle', 'Hat', 'Pot'],
    clues: [
      ['+ab', 'Only {a} and {b} had keys to the rose garden.'],
      ['-y', 'The {y} is empty.'],
      ['-bs', '{b} never entered the {s}.'],
      ['>zb', 'Only {b} could have used the {z}.'],
      ['1asy', 'Exactly one of these is correct — {a}, the {s}, the {y}.'],
      ['-at', 'No sign of {a} in the {t}.'],
    ],
    hints: [
      'Cross out the {y}. The note leaves either {a} or the {s}.',
      'If it were {b}, the note would require the {s}. That contradicts the guest log.',
    ],
    why: 'With the {y} out, {b} would need to enter the {s}. So it was {a}, ruling out the {s} and the {t}. Only {b} can use the {z}, leaving the {x}.',
    twist: 'A tiny label on the stem reads “For table two”. The table itself is missing.',
    ask: 'Which tiny gift would make an ordinary day special for you?',
  },
  {
    title: 'Table for two',
    scene:
      'Someone rolled the dinner table away and left a trail of cutlery. Which guest took it, to which room and with which utensil?',
    items: ['Fork', 'Spoon', 'Whisk', 'Ladle', 'Tongs', 'Spatula'],
    clues: [
      ['0cd', '{c} and {d} were both busy untangling fairy lights.'],
      ['+rs', 'Wheel marks lead to the {r} or the {s}.'],
      ['>zc', 'Only {c} ever carries the {z}.'],
      ['=sy', 'The {s} and the {y} go together. Either both are correct or neither is.'],
      ['+xz', 'The culprit carried the {x} or the {z}.'],
      ['1auz', 'Only one detail is correct — {a}, the {u}, the {z}.'],
    ],
    hints: [
      'Look at who tangled the lights. Can anyone left carry the {z}?',
      'The {x} is certain. Without the {y}, the {s} is out too.',
    ],
    why: '{c} was busy, so the {z} is out. That leaves the {x}. No {y} means no {s}, leaving the {r}. With the {u} and {z} out, the trio containing {a} settles it.',
    twist:
      'The table has reappeared under a velvet cloth. Both place cards bear your names, written backwards.',
    ask: 'What would we put on our dream three-course menu?',
  },
  {
    title: 'Mirror writing',
    scene:
      'The place cards now read “Do not open before midnight”. Identify the writer, the room and the writing tool.',
    items: ['Pen', 'Pencil', 'Crayon', 'Quill', 'Chalk', 'Marker'],
    clues: [
      ['+xy', 'The marks match the {x} or the {y}.'],
      ['-d', '{d} spent the whole hour watching a moth.'],
      ['1brw', 'Exactly one fits — {b}, the {r}, the {w}.'],
      ['+drw', 'At least one fits — {d}, the {r}, the {w}.'],
      ['-cr', '{c} cannot get into the {r}.'],
      ['>yd', 'Nobody but {d} knows how to use the {y}.'],
    ],
    hints: [
      'The moth rules out {d}, and with them the {y}.',
      'The tool was the {x}. One list must now contain the {r}. Check what that means for the other list.',
    ],
    why: '{d} was busy, so no {y}. The {x} rules out the {w}. The “at least one” list now requires the {r}. That excludes {b} from the other list. {c} cannot enter, leaving {a}.',
    twist: 'As you read the tiny print, all the clocks strike thirteen. A paw has tampered with time.',
    ask: 'If we had one extra hour together tonight, how would we spend it?',
  },
  {
    title: 'The thirteenth chime',
    scene:
      'One cat rewound the master clock. Find the time thief, the workshop they used and the tool they took.',
    items: ['Magnet', 'Spring', 'Key', 'Cog', 'Wire', 'Bell'],
    clues: [
      ['2ary', 'Two details are right and one is wrong — {a}, the {r}, the {y}.'],
      ['>zd', 'Only {d} has access to the {z}.'],
      ['1cry', 'Exactly one detail is right — {c}, the {r}, the {y}.'],
      ['-aw', '{a} never handles the {w}.'],
      ['=bs', '{b} and the {s} are either both correct or both wrong.'],
      ['+rs', 'The workshop was in the {r} or the {s}.'],
    ],
    hints: [
      'Two lists share the {r} and the {y}. Which extra name must be true to make one list score higher?',
      '{a} is right. That rules out {b}, and the {s} goes with them.',
    ],
    why: 'The two lists differ only in name. The higher count means {a} is correct. No {b} means no {s}, so the room is the {r}. That excludes the {y}. Neither {z} nor {w} fits {a}, leaving the {x}.',
    twist: 'The clocks were buying someone time to hang an entire sky of paper stars.',
    ask: 'What moment together would you rewind for a second go?',
  },
  {
    title: 'The false sky',
    scene:
      'Someone put a paper constellation on the wrong ceiling. Name the artist, the room and the shape at its centre.',
    items: ['Moon', 'Star', 'Sun', 'Heart', 'Comet', 'Planet'],
    clues: [
      ['1asw', 'Exactly one fits — {a}, the {s}, the {w}.'],
      ['>sz', 'A sky in the {s} must feature the {z}.'],
      ['+ac', 'The artist is {a} or {c}.'],
      ['1btx', 'Exactly one fits — {b}, the {t}, the {x}.'],
      ['1crz', 'Exactly one fits — {c}, the {r}, the {z}.'],
      ['>ty', 'A sky in the {t} must feature the {y}.'],
    ],
    hints: [
      'Either artist rules out {b}. Try the {t}. That forces the {y}. Which artist would the list containing the {r} then require?',
      'The {t} requires {c}. That forces the {w}, contradicting the {y}. So the {x} is correct. Now try {c} again.',
    ],
    why: 'The artist is not {b}, so either the {t} or the {x} is right. The {t} forces the {y}, then {c}, leaving none of {a}, the {s} or the {w} true. So it is the {x}. No {z} means no {s}, forcing {a} and then the {r}.',
    twist: 'The stars spell out “FIND THE KEY”. Someone has locked the roof terrace.',
    ask: 'If we named a constellation after an inside joke, what would it be?',
  },
  {
    title: 'The rooftop secret',
    scene:
      'One final lock stands between you and the surprise. Find the keeper, the room and the object concealing the key.',
    items: ['Teapot', 'Globe', 'Clock', 'Crown', 'Lantern', 'Book'],
    clues: [
      ['2crx', 'Exactly two of these are right — {c}, the {r}, the {x}.'],
      ['>sz', 'If the key is in the {s}, look inside the {z}.'],
      ['>ta', 'Only {a} can enter the {t}.'],
      ['1bx', 'Exactly one of these is right — {b} or the {x}.'],
      ['>uw', 'If the key is in the {u}, look inside the {w}.'],
      ['=dy', '{d} and the {y} are either both correct or both wrong.'],
    ],
    hints: [
      'Suppose the keeper were {c}. That rules out {b}. Which object and which rooms could still work?',
      'With {c}, the {x} must be right, leaving no possible room. So {c} is out. Lock in the other two details from that trio.',
    ],
    why: 'If {c} kept the key, the {x} would be right and the {r} wrong. The {s} and {u} need other objects. The {t} needs {a}. So {c} is impossible. The {r} and {x} rule out {b} and {d}, leaving {a}.',
    twist:
      'The key turns. Up on the roof, eight cats are pretending not to watch you find your candlelit table under a sky of paper stars.',
    ask: 'What little surprise could we hide in our next date?',
  },
];

export type ManorMove = {
  type: 'manor';
  step: number;
  action: 'search' | 'pick' | 'check' | 'hint' | 'solve';
  index?: number;
};
type RecordEntry = { title: string; who: string; where: string; what: string; stars: number };
type Clue = { test: string; text: string };
export type ManorState = {
  step: number;
  labels: string[][];
  scene: string;
  title: string;
  order: string[][];
  windows: Clue[][];
  opened: number[];
  picks: number[];
  hints: string[];
  help: string[];
  misses: number;
  conflict: number;
  why: string;
  twist: string;
  ask: string;
  log: RecordEntry[];
};

const groups = ['abcd', 'rstu', 'xyzw'];
const solution = 'arx';
function fill(order: string[][], labels: string[][], text: string) {
  return text.replace(/\{([a-z])\}/g, (_, token: string) => {
    const group = order.findIndex((list) => list.includes(token));
    return labels[group][order[group].indexOf(token)];
  });
}

export function manorFits(hypothesis: string, test: string) {
  const op = test[0],
    parts = test.slice(1);
  const n = [...parts].filter((s) => hypothesis.includes(s)).length;
  if (op === '>') return !hypothesis.includes(parts[0]) || hypothesis.includes(parts[1]);
  if (op === '=') return n === 0 || n === parts.length;
  if (op === '-') return n !== parts.length;
  if (op === '+') return n > 0;
  return n === Number(op);
}

export function prepareManor(m: Match) {
  const c = chapters[m.round],
    n = m.round < 3 ? 3 : 4;
  const order = groups.map((s) => shuffled(s.slice(0, n).split('')));
  const labels = [manorGuests, rooms, c.items].map((a) => shuffled(a).slice(0, n));
  const render = (s: string) => fill(order, labels, s);
  const clues = shuffled(c.clues.map(([test, text]) => ({ test, text: render(text) })));
  m.manor = {
    title: c.title,
    scene: c.scene,
    step: m.manor?.step ?? 0,
    labels,
    order,
    windows: [clues.slice(0, 2), clues.slice(2, 4), clues.slice(4)],
    opened: [],
    picks: [-1, -1, -1],
    hints: [],
    help: c.hints.map(render),
    misses: 0,
    conflict: -1,
    why: render(c.why),
    twist: c.twist,
    ask: c.ask,
    log: m.manor?.log ?? [],
  };
  m.turn = (m.starter + m.round) % 2;
}
export function hideManor(v: Match, _seat: number) {
  const s = v.manor;
  if (!s) return;
  v.manor = {
    ...s,
    order: [],
    help: [],
    windows: s.windows.map((w, i) =>
      s.opened.includes(i) ? w.map((c) => ({ text: c.text, test: '' })) : [],
    ),
    ...(!v.revealed ? { why: '', twist: '', ask: '' } : {}),
  };
}

// Legal next actions use only public fields. Hidden facts never enter this list.
export function manorActions(m: Match): ManorMove[] {
  const s = m.manor;
  if (!s || m.finished || m.revealed) return [];
  const option = (action: ManorMove['action'], index?: number): ManorMove => ({
    type: 'manor',
    step: s.step,
    action,
    index,
  });
  if (s.opened.length < 3)
    return [0, 1, 2].filter((i) => !s.opened.includes(i)).map((i) => option('search', i));
  const actions = [option(s.hints.length === 2 ? 'solve' : 'hint')];
  if (s.picks.every((n) => n >= 0) && s.conflict < 0) actions.push(option('check'));
  s.labels.forEach((row, j) => row.forEach((_, i) => actions.push(option('pick', j * 4 + i))));
  return actions;
}
export function moveManor(m: Match, seat: number, a: ManorMove) {
  const s = m.manor;
  check(s && a.type === 'manor' && seat === m.turn && a.step === s.step, 'Wait for your turn.');
  check(
    manorActions(m).some((v) => v.action === a.action && v.index === a.index),
    'Pick an available lead.',
  );
  if (a.action === 'search') s.opened.push(a.index!);
  else if (a.action === 'hint') s.hints.push(s.help[s.hints.length]);
  else if (a.action === 'pick') {
    const group = Math.floor(a.index! / 4),
      which = a.index! % 4;
    s.picks[group] = s.picks[group] === which ? -1 : which;
    s.conflict = -1;
  } else {
    const hypothesis = s.picks.map((n, i) => s.order[i][n]).join('');
    if (a.action === 'check' && hypothesis !== solution) {
      s.conflict = s.opened.flatMap((i) => s.windows[i]).findIndex((c) => !manorFits(hypothesis, c.test));
      s.misses++;
    } else {
      const stars = a.action === 'solve' ? 0 : Math.max(1, 3 - s.misses - s.hints.length);
      s.picks = s.order.map((row, i) => row.indexOf(solution[i]));
      const [who, where, what] = s.picks.map((n, i) => s.labels[i][n]);
      s.log.push({ title: s.title, who, where, what, stars });
      s.conflict = -1;
      m.score += stars;
      m.revealed = true;
      m.correct = stars > 0;
    }
  }
  s.step++;
  m.turn = 1 - seat;
}
