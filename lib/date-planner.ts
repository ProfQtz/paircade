export const settings = ['At home', 'Video call', 'Out together'] as const;
export const moods = ['Cosy', 'Playful', 'Creative'] as const;
export type Setting = (typeof settings)[number];
export type Mood = (typeof moods)[number];
export type Plan = { place: Setting; mood: Mood; title: string; how: string; min: number; cost: number };
function group(place: Setting, mood: Mood, entries: [string, string, number?, number?][]): Plan[] {
  return entries.map(([title, how, min = 15, cost = 0]) => ({ place, mood, title, how, min, cost }));
}
export const plans: Plan[] = [
  ...group('At home', 'Cosy', [
    [
      'The photo you nearly deleted',
      'Find a blurry photo that still makes you smile. Tell the story behind it and let your partner write a new caption.',
    ],
    [
      'The best seat in the house',
      'Make each other a reading nook using only things within reach. Trade places and read a favourite paragraph out loud.',
    ],
    [
      'Breakfast club',
      'Plan the perfect slow morning for each other. Agree on one thing you can actually do tomorrow and leave a reminder by the kettle.',
    ],
    [
      'A table for two on the floor',
      'Bring a blanket and two favourite snacks to the floor. Take turns retelling your first meeting from completely different points of view.',
      30,
      8,
    ],
    [
      'Bookshop after hours',
      'Turn five books into a shop window. Recommend one to each other, then spend twenty minutes reading side by side.',
      45,
    ],
    [
      'The Sunday supper swap',
      'Each pick one ingredient from your childhood. Combine them in a new dish, give it a family name and write down the recipe.',
      75,
      18,
    ],
  ]),
  ...group('At home', 'Playful', [
    [
      'Museum of us',
      'Pick three ordinary objects. Give your partner a museum tour explaining their extraordinary role in the history of your relationship.',
    ],
    [
      'Kitchen commentary',
      'Make an imaginary cup of tea in slow motion. Your partner commentates as if it’s the final of a major sporting event. Swap roles.',
    ],
    [
      'Silent movie',
      'Act out how your morning went without making a sound. Your date has to dub every character, including the alarm clock.',
    ],
    [
      'Biscuit awards',
      'Pick three biscuits and stage a tasting. Give out prizes for best dunk, best crunch and most likely to crumble under pressure.',
      25,
      6,
    ],
    [
      'The backwards treasure hunt',
      'Hide three notes that lead to a final spot. Begin at the end and give your partner increasingly silly hints to work backwards.',
      30,
    ],
    [
      'The pizza exchange',
      'Design a tiny pizza for each other with one unexpected topping. Bake them and give each invention a menu description.',
      60,
      15,
    ],
  ]),
  ...group('At home', 'Creative', [
    [
      'One line at a time',
      'Take turns adding one line to a drawing. After twelve turns, each write a title before revealing both.',
    ],
    [
      'Pillow architecture',
      'Build a tiny dream home from cushions. Take a photo from floor level and give your partner the estate agent tour.',
    ],
    [
      'Five-word postcard',
      'Write five words to yourselves a year from now. Tell each other which day you hope you’re having when you read them.',
    ],
    [
      'A film in six frames',
      'Act out a tiny mystery with kitchen objects. Take six still photos and show them in order without explaining the twist.',
      30,
    ],
    [
      'Portraits in two colours',
      'Use two different coloured pens to draw each other. Swap papers halfway through and add a background to the portrait.',
      35,
      5,
    ],
    [
      'Make a tiny zine',
      'Fold a sheet of paper into pages. Each fill half with memories, pressed tickets or drawings. Choose the cover together.',
      60,
      8,
    ],
  ]),
  ...group('Video call', 'Cosy', [
    [
      'The view from here',
      'Show each other three details you can see from your window. Pick one you’d point out if you were standing there together.',
    ],
    [
      'The last photo',
      'Find a photo from today that you’re happy to share. Explain what happened a minute before you took it.',
    ],
    [
      'A very small reunion',
      'Each describe the first ten minutes of your next visit. Agree on a tiny ritual for the first hello.',
    ],
    [
      'Tea across time zones',
      'Bring a warm drink to the call. Take turns asking what felt hard today and what made the day a little easier.',
      25,
    ],
    [
      'A quiet reading date',
      'Read separately with the call open. Stop every fifteen minutes to tell each other about one line you loved.',
      45,
    ],
    [
      'Two tables, one menu',
      'Choose one easy recipe and each make it before the call. Compare your plates and award prizes for the best improvised ingredient.',
      75,
      20,
    ],
  ]),
  ...group('Video call', 'Playful', [
    [
      'Three things in a minute',
      'Race to bring back something soft, something older than your relationship and something you’d take to the moon. Compare the finds.',
    ],
    [
      'Mystery close-up',
      'Hold something so close to the camera that only its texture is visible. Pull back a centimetre after every wrong guess.',
    ],
    [
      'Weather from the sofa',
      'Report live on the conditions in your room. Your partner interrupts with three urgent questions from the studio.',
    ],
    [
      'Household quiz show',
      'Pick a household object as a buzzer. Make up five questions about the last time you saw each other, then swap hosts.',
      30,
    ],
    [
      'Same snack, different verdict',
      'Each choose a snack you can both find. Score them in secret and predict the other person’s favourite before revealing.',
      30,
      8,
    ],
    [
      'Travel agents for a night',
      'Each plan a dream day in the other person’s town. Give a five-minute pitch and choose one stop to visit for real.',
      60,
    ],
  ]),
  ...group('Video call', 'Creative', [
    [
      'Portrait without peeking',
      'Look at each other on screen and draw without looking down at the paper. Give the portraits grand names before revealing them.',
    ],
    [
      'A radio ad for us',
      'Choose one object in the other person’s room. Invent a ridiculously dramatic thirty-second advert for it.',
    ],
    [
      'The other half of a heart',
      'Use your hand or objects to make half a heart on camera. Take turns directing the other half until the shapes line up.',
    ],
    [
      'Room with a story',
      'Choose a background object on each screen. Invent a detective story that connects them, taking turns one sentence at a time.',
      30,
    ],
    [
      'Two kitchens, one colour',
      'Pick a colour, find three ingredients in that colour and assemble matching snack plates. Compare your most unexpected finds.',
      35,
      10,
    ],
    [
      'The tiniest exhibition',
      'Choose a theme, then spend half an hour taking five photos each. Rejoin the call for a personal gallery tour.',
      60,
    ],
  ]),
  ...group('Out together', 'Cosy', [
    [
      'The quiet bench',
      'Find a spot to sit and notice three sounds together. Compare which one you would miss if you moved away.',
    ],
    [
      'A walk with one question',
      'Walk for seven minutes, then turn back. On each half, one partner describes a place they want to show the other.',
    ],
    [
      'Neighbourhood favourites',
      'Point out one detail you usually hurry past. Take turns choosing the most charming doorway, sign or garden on the street.',
    ],
    [
      'A two-stop hot chocolate walk',
      'Choose a drink to share and find two very different spots to enjoy it. Pick one to revisit on another date.',
      30,
      8,
    ],
    [
      'Bookshop introductions',
      'In a bookshop or library, each find a cover that reminds you of your partner. Meet at the entrance to explain your choices.',
      40,
    ],
    [
      'Three-course picnic',
      'Pick a starter, main and sweet treat to share. Change the view between courses, even if it’s just the next bench.',
      75,
      20,
    ],
  ]),
  ...group('Out together', 'Playful', [
    [
      'Alphabet sprint',
      'Pick a letter. Take turns spotting things beginning with it until you run out. The last person to find one chooses the next letter.',
    ],
    [
      'The unofficial walking tour',
      'Invent a harmless local legend for an ordinary landmark. Swap guide duties after the next corner.',
    ],
    [
      'Spot the odd one out',
      'Each name three things you can see. Your partner has to explain which one doesn’t belong and defend the choice.',
    ],
    [
      'The £5 surprise',
      'Set a limit of £5 each and choose a small treat for the other person. Meet at the same spot to unwrap them.',
      30,
      10,
    ],
    [
      'Coin-toss walk',
      'Choose a familiar park and let heads mean left and tails mean right at each fork. After fifteen minutes, find your way back together.',
      35,
    ],
    [
      'The street food jury',
      'Pick two stalls and order one thing from each. Score presentation, flavour and the chance you’d come back.',
      60,
      25,
    ],
  ]),
  ...group('Out together', 'Creative', [
    [
      'Photo alphabet',
      'Find letters from your initials in the shapes of railings, trees or signs. Take a photo and let your partner guess the letter.',
    ],
    [
      'A colour each',
      'Choose one colour for each other. Find the most unusual example within a short walk and meet to compare.',
    ],
    [
      'Postcard from here',
      'Choose a view together. Each describe it in one sentence as if you were sending a postcard from a faraway holiday.',
    ],
    [
      'The tiny mural hunt',
      'Look for public artwork or interesting lettering. Pick three favourites and give your little walking route a name.',
      30,
    ],
    [
      'Charity shop stylists',
      'Choose an imaginary occasion and pick an outfit for each other. If you find a favourite accessory, agree a £5 limit each.',
      45,
      10,
    ],
    [
      'An afternoon in six shots',
      'Set six photo themes, from reflections to the colour of a good day. Take a walk, alternate photographers and arrange your results into a story.',
      75,
    ],
  ]),
];
export function shuffled<T>(items: readonly T[], rng = Math.random) {
  const list = items.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function fits(p: Plan, place: string, mood: string, time: number, budget: number) {
  return (!place || p.place === place) && (!mood || p.mood === mood) && p.min <= time && p.cost <= budget;
}
export const wheels = {
  'Stay in': [
    'Movie night',
    'Blind portraits',
    'Mini quiz',
    'Pillow fort',
    'Snack tasting',
    'Story swap',
    'Living room picnic',
    'Love notes',
  ],
  'Go out': [
    'Photo walk',
    'Hot chocolate',
    'Mini golf',
    'Street food',
    'Bookshop',
    'Park picnic',
    'Museum date',
    'Market hunt',
  ],
  'Video date': [
    'Show & tell',
    'Guess the photo',
    'Draw together',
    'Tea break',
    'Virtual tour',
    'Couples quiz',
    'Map memories',
    'Plan a trip',
  ],
};
export function spinTarget(from: number, index: number, n: number) {
  const target = 360 - ((index + 0.5) * 360) / n;
  return from + 4 * 360 + ((target - (from % 360) + 360) % 360);
}
export const squares = {
  'At home': [
    'Wear cosy socks',
    'Build a den',
    'Make a toast',
    'Name a houseplant',
    'Dance together',
    'Swap seats',
    'Find an old photo',
    'Try a new snack',
    'Tell a bad joke',
    'Fold a paper plane',
    'Draw each other',
    'Share a dessert',
    'Pick a film',
    'Spot a heart shape',
    'Make a wish',
    'Recreate a selfie',
    'Give a compliment',
    'Do an impression',
    'Invent a handshake',
    'Guess a scent',
    'Tell a tiny story',
    'Swap jumpers',
    'Make a pillow throne',
    'Read aloud',
    'Draw a map',
    'Light a lamp',
    'Share a memory',
    'Make a funny face',
    'Swap a recipe',
    'Plan a day trip',
    'Do a magic trick',
    'Choose a nickname',
  ],
  'Video call': [
    'Wave in sync',
    'Show a mug',
    'Match colours',
    'Freeze on purpose',
    'Find a souvenir',
    'Play charades',
    'Show your view',
    'Swap a fact',
    'Draw a portrait',
    'Make a heart',
    'Find a book',
    'Meet a plant',
    'Mirror a pose',
    'Guess an object',
    'A pet appears',
    'Air high five',
    'Share a dream',
    'Raise a glass',
    'A surprise noise',
    'Mime an emoji',
    'Both speak at once',
    'Plan a visit',
    'Read one line',
    'Matching snacks',
    'Spot a reflection',
    'Tell a secret talent',
    'Share a photo',
    'Swap a joke',
    'Dress up a little',
    'Compare the sky',
    'Show a doodle',
    'End with a wish',
  ],
  'Out together': [
    'Find a mural',
    'Spot a bicycle',
    'Count five birds',
    'See a rainbow colour',
    'Walk past flowers',
    'Share a snack',
    'Find a funny sign',
    'Cross a bridge',
    'Spot your initials',
    'Try a new route',
    'Find a view',
    'Take a selfie',
    'See a dog',
    'Hear a bell',
    'Pick a dream home',
    'Find an old date',
    'Make up a legend',
    'Do a little dance',
    'Spot a red door',
    'See a bus',
    'Choose a bench',
    'Find a heart shape',
    'See the moon',
    'Name a cloud',
    'Take a shadow photo',
    'Spot a fountain',
    'Find a map',
    'Choose a café',
    'Count ten steps',
    'Walk in sync',
    'Hear music',
    'Pose like a statue',
  ],
};
export function bingoCard(deck: readonly string[], shuffle = true) {
  const result = (shuffle ? shuffled(deck) : deck).slice(0, 24);
  result.splice(12, 0, 'Free heart');
  return result;
}
export const lines = [
  ...Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => 5 * i + j)),
  ...Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => 5 * j + i)),
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];
export const wins = (marked: number[]) =>
  lines.filter((line) => line.every((i) => i === 12 || marked.includes(i)));
