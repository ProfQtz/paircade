import { check, shuffled } from './common';
import type { Match } from './games';
import { roundCount } from './length';
import { fresh } from './rotation';

type Ticket = [icon: string, title: string, plan: string];
type Sale = [theme: string, prompt: string, tickets: Ticket[]];
// Every idea works on a video call, including the outings.
const originalSales: Sale[] = [
  [
    'Sofa club',
    'What would you wear if this date had a dress code?',
    [
      ['🍿', 'Trailer roulette', 'Each bring three film trailers. Take turns vetoing one until a film wins.'],
      ['🏕️', 'Sofa campsite', 'Build blanket forts and give each other a torchlit tour.'],
      ['🎬', 'Bad film awards', 'Watch a terrible film together. Give speeches for its three worst moments.'],
      [
        '🧸',
        'Cosy scavenger hunt',
        'Find the softest, oldest and strangest things within reach. Swap stories.',
      ],
      ['💤', 'Pillow talk', 'Switch the lights off and each tell a two-minute bedtime story.'],
      ['📺', 'Pilot night', 'Each pick the first episode of a series. Vote on which gets a second date.'],
      ['🕯️', 'Quiet hour', 'Set up a candlelit reading nook. Read separately, then swap the best line.'],
      ['🥣', 'Saturday cartoons', 'Put on pyjamas, pour cereal and revisit a favourite childhood cartoon.'],
      [
        '🛋️',
        'Living room cinema',
        'Make tickets and a snack menu. One hosts the show, the other reviews it.',
      ],
    ],
  ],
  [
    'Snack attack',
    'What snack do you refuse to share, even with me?',
    [
      ['🍕', 'Pizza swap', 'Choose three toppings for each other. Compare the results over dinner.'],
      ['🥞', 'Pancake portraits', 'Make each other’s face out of pancake toppings and reveal together.'],
      [
        '🧀',
        'Fancy snack boards',
        'Build a tiny grazing board from what you have. Give every item a fancy name.',
      ],
      ['🍫', 'Chocolate league', 'Each try three chocolates. Compare scores for snap, melt and flavour.'],
      [
        '🥪',
        'Sandwich studio',
        'Direct each other to make a signature sandwich and name it after your date.',
      ],
      ['🧋', 'Café at home', 'Make matching drinks and invent the worst possible café specials.'],
      ['🍱', 'Mystery takeaway', 'Swap three clues about your meal. Guess before the big reveal.'],
      ['🍪', 'Cookie showdown', 'Pick a shared recipe and race to decorate the funniest biscuit.'],
      ['🍎', 'Lunchbox time machine', 'Recreate a school snack and trade a story from break time.'],
    ],
  ],
  [
    'Out in the world',
    'Which place near you would you show me first?',
    [
      ['📸', 'Colour safari', 'Pick a colour each. Take five photos on separate walks and compare finds.'],
      ['🌳', 'Park bench club', 'Call from a favourite park bench. Sketch the view for each other.'],
      ['☁️', 'Sky swap', 'Take a photo of the sky at the same moment. Find shapes in both.'],
      ['🐕', 'Dog spotting', 'Go on separate walks and dream up jobs for every dog you spot.'],
      ['🌇', 'Sunset relay', 'Capture your local sunset and watch both clips back together.'],
      ['🛍️', 'Window shopping', 'Find a window display your partner would love. Explain your pick.'],
      ['📚', 'Bookshop quest', 'Find the funniest cover in a local bookshop. Invent what happens inside.'],
      [
        '🌼',
        'Pocket nature trail',
        'Spot a tiny outdoor detail and show it so close up they have to guess it.',
      ],
      ['🏙️', 'Local postcards', 'Photograph one overlooked corner each. Write the postcard you’d send.'],
    ],
  ],
  [
    'Made by us',
    'Which of us would turn this into a serious competition?',
    [
      ['🎨', 'Portrait swap', 'Draw each other without looking at the paper. Reveal at the same time.'],
      ['🗞️', 'Tiny magazine', 'Make a magazine cover about your week with one ridiculous headline.'],
      ['👕', 'Merch design', 'Design matching T-shirts for a private joke only you two understand.'],
      ['💐', 'Paper florist', 'Make a flower each from scrap paper and give the bouquet a name.'],
      ['🧶', 'Sock theatre', 'Give an old sock a face. Let the two puppets have a first date.'],
      ['✈️', 'Paper pilots', 'Fold paper planes. Compare hang time over three flights each.'],
      ['🧱', 'Tiny towers', 'Use a sheet of paper and tape each. Tallest freestanding tower wins.'],
      ['🖼️', 'Art forgery', 'Describe a drawing one line at a time. Compare the copy with the original.'],
      ['🪐', 'Planet builders', 'Draw two sides of a new planet. Decide where to build your first home.'],
    ],
  ],
  [
    'Memory lane',
    'Which ordinary moment with me would you like to live twice?',
    [
      [
        '🗓️',
        'That day again',
        'Choose a date you remember. Retell it from both sides without checking photos.',
      ],
      ['🎒', 'School reunion', 'Draw maps of your childhood playgrounds and introduce your old friends.'],
      ['📷', 'Photo detectives', 'Crop a familiar photo down to a clue. Guess where and when it was taken.'],
      ['🎁', 'Best gift ever', 'Show or describe a gift that meant a lot. Swap the story behind it.'],
      ['📼', 'Childhood adverts', 'Recreate an old advert from memory and see if the other can name it.'],
      ['🗺️', 'Little landmarks', 'Mark three places from your life on a map and take turns being the guide.'],
      ['🧩', 'First impressions', 'Write down three early impressions of each other. Which got closest?'],
      ['🏅', 'Our firsts', 'Make five awards for your funniest, sweetest or most chaotic firsts.'],
      ['👶', 'Mini me', 'Bring a childhood photo and tell the other what that kid wanted to be.'],
    ],
  ],
  [
    'Faraway places',
    'What would be the very first thing we’d do after checking in?',
    [
      [
        '🚆',
        'Last train out',
        'Pick a station name at random. Build a dream day at the far end of the line.',
      ],
      ['🏝️', 'Island desk', 'Draw your fantasy island and pitch each other a weekend itinerary.'],
      [
        '🏛️',
        'Museum curators',
        'Explore an online collection. Find one object to give each other and say why.',
      ],
      [
        '🧳',
        'Carry-on challenge',
        'Pack a tiny bag for a pretend mystery trip. Guess each other’s destination.',
      ],
      ['⛰️', 'Cabin weekend', 'Find a dream cabin each and plan a rainy day there together.'],
      ['🎡', 'Theme park pitch', 'Design a theme park based on your partner, including its signature ride.'],
      ['🛵', 'Street food tour', 'Pick a city. Build an imaginary three-stop street food crawl from photos.'],
      ['🌍', 'Map pin escape', 'Drop a random pin and plan a holiday as close to that spot as possible.'],
      ['🏨', 'Hotel reviewers', 'Find the strangest hotel rooms you can. Pitch them in a luxury advert.'],
    ],
  ],
  [
    'Big laughs',
    'What’s my biggest tell when I’m trying to keep a straight face?',
    [
      ['📢', 'Bad sales pitches', 'Grab a household item and pitch it as a life-changing invention.'],
      ['🎭', 'Genre switch', 'Act out an everyday task as a thriller, then a tragic romance.'],
      [
        '💼',
        'Absurd interviews',
        'Take turns interviewing for jobs like cloud wrangler or royal snack tester.',
      ],
      ['🕵️', 'Alibi night', 'Invent an unlikely crime involving dessert. Cross-examine each other.'],
      ['📰', 'Breaking news', 'Report on a mundane event in your room as if the whole planet is watching.'],
      ['🧑‍⚖️', 'Petty court', 'Put a harmless habit on trial. Swap sides halfway through the case.'],
      ['🥸', 'Secret character', 'Join the call as a made-up character. Try to make the other one crack.'],
      ['🪑', 'Furniture confessions', 'Give a piece of furniture a voice and tell its most dramatic story.'],
      ['📦', 'Mystery shopping', 'Pack three silly items into a box. Unbox them like precious antiques.'],
    ],
  ],
  [
    'Game faces',
    'What silly prize should the winner get?',
    [
      ['🏀', 'Bin basketball', 'Shoot paper balls into a basket from five spots. Copy each other’s shots.'],
      ['🎯', 'Ten-second sketches', 'Set a ten-second timer and race to draw the same five things.'],
      ['🃏', 'Memory tray', 'Show ten objects for twenty seconds. Hide them and test each other’s recall.'],
      ['📝', 'Alphabet sprint', 'Choose a category and race to find one word for every letter.'],
      ['🥄', 'Spoon Olympics', 'Balance a spoon, flip it and spin it. Award points for style.'],
      ['🧠', 'Our trivia final', 'Write five questions each about your week and host a mini game show.'],
      ['🎈', 'Keep it up', 'See who can keep a scrunched paper ball in the air for the most taps.'],
      ['🗣️', 'Don’t say yes', 'Interview each other for a minute. Saying yes or no loses the round.'],
      ['📏', 'Guess the size', 'Show an object and guess its length. Measure to settle the score.'],
    ],
  ],
  [
    'Dress to impress',
    'Which outfit of mine would you pick for a surprise date?',
    [
      ['🧢', 'Hat couture', 'Make an outrageous hat out of household supplies. Walk the runway.'],
      [
        '👗',
        'Wardrobe roulette',
        'Pick a colour and an occasion for each other. Allow three minutes to change.',
      ],
      ['🕶️', 'Movie stars', 'Style a red carpet outfit using only things already in the room.'],
      ['🧦', 'Sock styling', 'Start with odd socks and build two complete looks around them.'],
      ['🪩', 'Decade night', 'Pick a decade and turn up in its finest fashion. Compare mood boards.'],
      ['🧥', 'Closet stories', 'Find the oldest item you still wear. Give its life story in sixty seconds.'],
      ['👑', 'Royal portraits', 'Make paper crowns and pose for grand portraits of each other.'],
      ['🌈', 'One-colour catwalk', 'Find five things in one colour and create a monochrome outfit.'],
      ['👒', 'Alter egos', 'Use one accessory to become a brand-new person. Meet again for the first time.'],
    ],
  ],
  [
    'Hidden talents',
    'What could you teach me that I’d never think to ask about?',
    [
      ['🪄', 'Magic school', 'Master a simple trick each. Put on a tiny show and explain the secret.'],
      ['👐', 'Mirror moves', 'Take turns leading a silent mirror routine. Try to switch without a cue.'],
      ['📖', 'Story voices', 'Read a familiar scene in five different character voices. Swap directors.'],
      [
        '💬',
        'Language café',
        'Learn how to order your favourite snack in a new language. Practise together.',
      ],
      ['✏️', 'Off-hand art', 'Draw your favourite animal with your non-dominant hand. Trade scores.'],
      [
        '🧑‍🏫',
        'Five-minute lessons',
        'Teach each other a small skill and give the most dramatic graduation speech.',
      ],
      ['🪢', 'Knot club', 'Learn a decorative knot each and talk the other through it using a shoelace.'],
      ['👋', 'Secret handshake', 'Invent a mirrored handshake for the start of your next video call.'],
      ['🤹', 'Juggle school', 'Try juggling rolled-up socks. Set a shared record for catches.'],
    ],
  ],
  [
    'A little romance',
    'What tiny gesture would make this feel like a special occasion?',
    [
      [
        '💌',
        'Letters at eight',
        'Write a note to each other, fold it and read both out at the same time of night.',
      ],
      ['🌹', 'First date replay', 'Pretend you’ve never met. Try to impress each other all over again.'],
      ['⭐', 'Three good things', 'Find three photos of little things you appreciate about each other.'],
      ['🌙', 'Moon club', 'Compare the night skies from your windows. Make up a constellation together.'],
      ['📮', 'Digital postcards', 'Make a postcard of something that reminded you of each other this week.'],
      ['🎟️', 'Favour vouchers', 'Design a tiny book of favours you can do from afar. Trade one tonight.'],
      ['🫶', 'Compliment clues', 'Describe a moment you admired your partner. See if they remember it too.'],
      ['🍽️', 'Dinner for two', 'Set a place for a video date and find something on the table with a story.'],
      ['💝', 'Just because', 'Plan a zero-cost surprise for each other and reveal it before the call ends.'],
    ],
  ],
  [
    'Someday together',
    'Which part of this dream could we try this week?',
    [
      ['🏡', 'Sunday morning', 'Describe your ideal shared Sunday in hourly detail and merge the plans.'],
      ['📬', 'Future inbox', 'Write a message to yourselves a year from now. Decide when to open it.'],
      [
        '🌱',
        'Balcony dreams',
        'Design the smallest garden that could grow ingredients for your favourite meal.',
      ],
      [
        '🐾',
        'The pet interview',
        'Draw a dream pet each and interview one another for the role of co-parent.',
      ],
      [
        '🛶',
        'Bucket list bingo',
        'Make a grid of nine adventures, from a rainy walk to a once-in-a-lifetime trip.',
      ],
      [
        '🔑',
        'First place',
        'Draw a floor plan for your ideal home, including one gloriously pointless room.',
      ],
      ['📆', 'New tradition', 'Invent a holiday just for you two. Pick a date, a tradition and a snack.'],
      ['🚐', 'Life on wheels', 'Design a camper van for two. Debate the one luxury worth squeezing in.'],
      [
        '🏖️',
        'Retirement club',
        'Make up a day in your lives at eighty. Include one hobby you’d start together.',
      ],
    ],
  ],
];
// Keep these groups in theme order. New tickets come after the 108 saved ticket IDs.
const extraTickets: Ticket[][] = [
  [
    [
      '🕵️',
      'Pause detectives',
      'Watch a mystery. Pause halfway to pitch rival theories and name the culprit.',
    ],
    [
      '🛋️',
      'Nest inspectors',
      'Make the comfiest seat possible in two minutes. Tour the features like estate agents.',
    ],
    [
      '📚',
      'Page turners',
      'Read each other the first paragraph of three books. Pick one story to carry on together.',
    ],
    [
      '🦦',
      'Wildlife whispers',
      'Find a live animal camera. Give the regulars names and invent a neighbourhood feud.',
    ],
    [
      '🌧️',
      'Rainy day radio',
      'Make a rainstorm with fingers, paper and mugs while the other tells a cosy story.',
    ],
    [
      '💤',
      'Dream hotline',
      'Recount the weirdest dreams you remember. Take turns offering gloriously bad interpretations.',
    ],
  ],
  [
    [
      '🍋',
      'Lemonade lab',
      'Mix a cold drink from what you have. Design a matching summer special for your partner.',
    ],
    ['🥣', 'Cereal critics', 'Try two breakfast foods together and film a very serious ten-second review.'],
    [
      '🍝',
      'Menu translation',
      'Give everyday dinners outrageous restaurant names. Guess the humble dishes behind them.',
    ],
    ['🍎', 'Still life supper', 'Arrange a snack as a famous landmark and guess the city before eating it.'],
    [
      '🧊',
      'Freezer rescue',
      'Find the most neglected item in each freezer. Write it a starring role on a menu.',
    ],
    ['🧂', 'Seasoning school', 'Choose a spice each. Design a starter, main and pudding that use both.'],
  ],
  [
    ['🗿', 'Pose patrol', 'Find a statue or mural on a walk. Recreate its pose for each other back home.'],
    [
      '🔤',
      'Street alphabet',
      'Collect photos of letters on signs. Use them to spell out a secret word for each other.',
    ],
    ['🦆', 'Sound postcards', 'Record three outdoor sounds each. Guess the locations with your eyes shut.'],
    [
      '🪟',
      'Tiny estate agents',
      'Look for a perfect little home for a mouse on your walk. Pitch the local amenities.',
    ],
    [
      '🛞',
      'Wheels tally',
      'Predict how many different things on wheels you’ll spot in a ten-minute stroll. Compare notes.',
    ],
    ['🌿', 'Same spot', 'Both pick a view nearby. Sketch it today and book a return visit next season.'],
  ],
  [
    ['🗞️', 'Word ransom', 'Cut or copy words from packaging. Make a tiny love poem using only those words.'],
    [
      '🎲',
      'Board game lab',
      'Draw a race track each. Your partner decides what happens on the five special squares.',
    ],
    [
      '🏺',
      'Foil sculptures',
      'Shape a sheet of foil into a creature. Have your partner name it and explain its diet.',
    ],
    ['🏳️', 'Flag committee', 'Each design half of a flag for the two of you. Hold them up side by side.'],
    [
      '📖',
      'Flipbook night',
      'Draw six frames of a tiny adventure in a notebook corner. Premiere both animations.',
    ],
    [
      '🛏️',
      'Wallpaper studio',
      'Make a repeating doodle inspired by each other. Swap photos to use as phone backgrounds.',
    ],
  ],
  [
    ['🎒', 'School bag dig', 'List everything you carried to school. Guess which item the other still owns.'],
    [
      '🎟️',
      'Ticket stubs',
      'Pick a gig, match or show you remember. Recreate the best ten seconds for each other.',
    ],
    [
      '🕹️',
      'Playground rules',
      'Teach a game you played at break. Compare the odd rules your schools made up.',
    ],
    [
      '🚌',
      'Journey home',
      'Draw the route home from a place you loved. Talk your partner through the stops.',
    ],
    ['🧸', 'Lost property', 'Sketch a favourite thing you lost years ago. Write a reward poster together.'],
    [
      '☎️',
      'Old phone tour',
      'Describe your first phone. Predict each other’s ringtone, wallpaper and most used feature.',
    ],
  ],
  [
    [
      '🧳',
      'Wrong suitcase',
      'Choose five odd items from home. Your partner plans a trip where all five are essential.',
    ],
    [
      '🌋',
      'Extreme honeymoon',
      'One plans a date in a volcano, the other on an iceberg. Compare survival plans.',
    ],
    [
      '🪙',
      'Last coin',
      'Pick a destination. Each choose one little souvenir you’d spend your last coin on for the other.',
    ],
    [
      '🚲',
      'Slow travellers',
      'Plot a journey between two cities using as many types of transport as possible.',
    ],
    [
      '🌉',
      'Bridge hunt',
      'Hunt for unusual bridges on a map. Pick the best place to meet halfway for a picnic.',
    ],
    [
      '🗺️',
      'Postcard puzzle',
      'Describe a place you’ve visited without naming it. Draw the scene before seeing a photo.',
    ],
  ],
  [
    [
      '👽',
      'Earth for beginners',
      'An alien has landed in your kitchen. Explain a household ritual without using its name.',
    ],
    [
      '🥇',
      'Tiny triumphs',
      'Give an emotional acceptance speech for your partner’s least impressive achievement today.',
    ],
    [
      '🤐',
      'Silent soap',
      'Act out a dramatic family secret on mute. Your partner provides the entire dialogue.',
    ],
    [
      '🫧',
      'Apology tour',
      'Apologise publicly for a harmless habit. Take three hostile questions from the press.',
    ],
    [
      '📞',
      'Hold please',
      'Run a helpline for ridiculous problems. Each caller must reject the first two solutions.',
    ],
    [
      '🔮',
      'Budget psychics',
      'Read each other’s future in the contents of a pocket. Include a very specific Tuesday.',
    ],
  ],
  [
    ['🧦', 'Sock curling', 'Slide rolled socks towards a target on the floor. Closest in three shots wins.'],
    ['✏️', 'Maze exchange', 'Draw a maze each. Swap photos and race to trace a route with a fingertip.'],
    [
      '🔊',
      'Mystery noises',
      'Make five sound effects out of view. Score a point for each object correctly identified.',
    ],
    [
      '🔺',
      'Shape hunt',
      'Take turns naming shapes. First to show three different objects of that shape wins.',
    ],
    [
      '⏱️',
      'Human clocks',
      'Hide the clock and call out when you think a minute is up. Your partner tries to distract you.',
    ],
    [
      '🥤',
      'Cup stacks',
      'Build a pyramid with six cups. Race to stack and unstack it three times without a tumble.',
    ],
  ],
  [
    [
      '🧣',
      'Scarf challenge',
      'Find five ways to style a scarf or towel. Give the boldest look a runway debut.',
    ],
    [
      '🎨',
      'Matching by memory',
      'Choose outfits you think will match without giving clues. Reveal on three.',
    ],
    [
      '💍',
      'Paper jewels',
      'Make statement jewellery with paper and tape. Tell the scandalous tale of its previous owner.',
    ],
    [
      '🧥',
      'Lost in layers',
      'Add a layer every time your partner says a chosen word. See who spots the rule first.',
    ],
    [
      '🌦️',
      'Weather wardrobe',
      'Take turns forecasting impossible weather. Dress for the forecast in sixty seconds.',
    ],
    [
      '👓',
      'Accessory swap',
      'Choose an accessory for each other from what’s on hand. Invent an occasion to wear it.',
    ],
  ],
  [
    ['🪄', 'Shadow zoo', 'Use a lamp to make hand shadows. Guess the animal before it makes a noise.'],
    [
      '🖋️',
      'Signature school',
      'Design autographs for each other. Practise signing as if you’re both wildly famous.',
    ],
    [
      '🧭',
      'Backseat artists',
      'Describe a simple doodle one line at a time. Compare the drawing to the original.',
    ],
    [
      '👂',
      'Rhythm relay',
      'Tap a beat on the table. Copy it and add one sound per turn until someone slips.',
    ],
    [
      '🧠',
      'Memory palace',
      'Make up a story linking ten household objects. Test each other on the order after a break.',
    ],
    [
      '📸',
      'Trick photography',
      'Use perspective to shrink a chair or grow a giant spoon. Teach each other the trick.',
    ],
  ],
  [
    [
      '🗓️',
      'Save the date',
      'Pick a completely ordinary day next month. Give it a name and a tiny ritual just for you.',
    ],
    [
      '🪞',
      'Through your eyes',
      'Describe a tiny detail you notice when the other is happy. Guess which one they’ll pick.',
    ],
    [
      '🫖',
      'Kettle notes',
      'While the kettle boils, write the message you’d love to find beside your morning mug. Swap.',
    ],
    [
      '🏆',
      'Quiet victories',
      'Toast something your partner did recently that deserves more applause. Make it specific.',
    ],
    [
      '🌸',
      'Pocket bouquets',
      'Build each other a bouquet out of emojis. Explain the secret meaning of every stem.',
    ],
    [
      '💡',
      'Light signals',
      'Invent three silent ways to say something sweet on camera. Try them in a normal chat.',
    ],
  ],
  [
    [
      '🎠',
      'Funfair founders',
      'Design a fair based on your lives. Name the big ride, the snack stall and a dubious prize.',
    ],
    [
      '🪴',
      'Community club',
      'Imagine running a free local club together. Plan the first meeting and recruit a mascot.',
    ],
    [
      '🛶',
      'Our gap year',
      'Split a year into four adventures. Give each other one skill to learn along the way.',
    ],
    [
      '📦',
      'Time capsule',
      'Each choose three things to open together in ten years. Predict what will need explaining.',
    ],
    [
      '🎪',
      'Joint venture',
      'Invent a weekend market business combining your oddest skills. Pitch your opening offer.',
    ],
    [
      '🌅',
      'Day one',
      'Imagine moving somewhere neither of you knows. Plan the first 24 hours with a tiny budget.',
    ],
  ],
];
const extraPrompts: string[][] = [
  [
    'What’s missing from your perfect night in?',
    'What could make you stay up an extra hour?',
    'Which spot on the sofa are you claiming?',
    'What would tempt you to put your phone away?',
  ],
  [
    'Which food reminds you of a person you love?',
    'What would our signature flavour be?',
    'What’s the strangest thing you’d happily eat twice?',
    'Which kitchen job would you volunteer for?',
  ],
  [
    'Where do you go when you need a change of scene?',
    'Which local sight do you always point out?',
    'What would you show me on a five-minute walk?',
    'What’s the happiest sound in your neighbourhood?',
  ],
  [
    'What should we sign our creations with?',
    'What’s the last thing you made with your hands?',
    'Where would we display our masterpiece?',
    'What tool would you be in charge of?',
  ],
  [
    'What little thing instantly takes you back to childhood?',
    'Which story of mine could you tell from memory?',
    'What would younger you love about us?',
    'Who remembers the little details better?',
  ],
  [
    'Which holiday habit of mine could you predict?',
    'What would you pack for both of us?',
    'What’s worth a two-hour detour together?',
    'How early would you set our holiday alarm?',
  ],
  [
    'What’s the last thing that made you laugh in public?',
    'Which accent or impression can I never quite manage?',
    'Who would crack first if we had to improvise?',
    'What’s an inside joke we could never explain?',
  ],
  [
    'What’s your victory pose?',
    'Which rule would I try to bend first?',
    'How would I know you want a rematch?',
    'What would your fan club shout from the stands?',
  ],
  [
    'What’s your most complimented item of clothing?',
    'What would be our matching accessory?',
    'Which colour do you love seeing me wear?',
    'What outfit always gives you confidence?',
  ],
  [
    'Which skill would you secretly love to show off?',
    'What could I do to make practising fun?',
    'What’s the hardest thing you’ve taught yourself?',
    'What would our double act be called?',
  ],
  [
    'What tiny detail tells you someone is thinking of you?',
    'When did I last make you blush?',
    'What would you put in a care package for me?',
    'Which everyday moment feels surprisingly romantic?',
  ],
  [
    'What role would each of us take on?',
    'What would our friends find surprising about this plan?',
    'Which little luxury would you save up for?',
    'Which future memory would you love a photo of?',
  ],
];
export const sales: Sale[] = originalSales.map(([name, question, tickets], i) => [
  name,
  question,
  [...tickets, ...extraTickets[i]],
]);

export function auctionPrompt(m: Match) {
  const state = m.auction!;
  const group = state.theme ?? m.round;
  const [, original, tickets] = sales[group];
  // The first ticket is public to both players, even when the future order is hidden.
  const index = tickets.findIndex((ticket) => ticket[1] === state.tickets[0]?.[1]);
  const prompts = [original, ...extraPrompts[group]];
  return prompts[index % prompts.length] ?? original;
}

export const auctionGame = {
  id: 'auction',
  title: 'Date Auction',
  category: 'Questions',
  min: 25,
  rounds: sales.length,
  rules:
    'In each of 12 auctions, secretly split 7 coins between three dates. Bid up to 5 per date. Highest bid on each earns 2 points. Matching bids earn 1 each, unless both bid zero. Choose your real favourite and guess theirs for 2 bonus points. Favourites can differ from bids. Together you’ll make a list of 12 video dates. Matching favourites go straight on it. When you disagree, take turns getting your pick.',
} as const;
export const budget = 7;
export const bidLimit = 5;
export type AuctionPick = { bids: number[]; heart: number; guess: number };
type Log = { pick: Ticket; owner: number; earned: number[]; guesses: boolean[] };
export type AuctionState = { theme?: number; tickets: Ticket[]; log: Log[]; decider: number };
const catalogue = [...originalSales.flatMap((s) => s[2]), ...extraTickets.flat()];
const ticketPools = sales.map(([, , tickets]) => tickets.map((ticket) => catalogue.indexOf(ticket)));
export function auctionOrder(prior: number[]) {
  return ticketPools.flatMap((pool) => fresh(pool, 3, prior));
}
export function prepareAuction(m: Match) {
  const g = (m.auction ??= { tickets: [], log: [], decider: m.starter } as AuctionState);
  if (m.quick && !m.round) {
    // Keep groups of three intact so the conversation prompt always fits the date.
    const lots = sales.map((_, i) => m.order.slice(3 * i, 3 * i + 3));
    m.order = shuffled(lots).slice(0, roundCount(m)).flat();
  }
  g.tickets = m.order.slice(m.round * 3, m.round * 3 + 3).map((i) => catalogue[i]);
  if (m.quick) g.theme = sales.findIndex((s) => s[2].includes(g.tickets[0]));
  m.prompt = sales[g.theme ?? m.round][0];
}
export function unpackBid(answer: string): AuctionPick {
  return {
    bids: answer.slice(0, 3).split('').map(Number),
    heart: Number(answer[3]),
    guess: Number(answer[4]),
  };
}
export function bidValue(a: number, b: number) {
  return a > b ? 2 : a === b && a > 0 ? 1 : 0;
}
// Predictions still affect the scoreboard, never the couple's actual date choice.
export function bidWinner(pair: AuctionPick[]) {
  const lead = pair[0].bids.reduce((v, bid, i) => v + Math.sign(bid - pair[1].bids[i]), 0);
  return lead === 0 ? -1 : lead > 0 ? 0 : 1;
}
export function answerAuction(m: Match, seat: number, value: string) {
  const g = m.auction!;
  check(
    !m.finished &&
      !m.revealed &&
      m.answers[seat] === null &&
      typeof value === 'string' &&
      /^[0-5]{3}[0-2]{2}$/.test(value),
    'Choose three bids, a favourite and a prediction.',
  );
  const entry = unpackBid(value);
  check(entry.bids.reduce((n, v) => n + v, 0) === budget, 'Spend exactly seven coins.');
  m.answers[seat] = value;
  if (m.answers.includes(null)) return;
  const pair = m.answers.map((a) => unpackBid(a!));
  const guesses = pair.map((p, i) => p.guess === pair[1 - i].heart);
  const earned = pair.map((p, i) =>
    p.bids.reduce((n, v, j) => n + bidValue(v, pair[1 - i].bids[j]), guesses[i] ? 2 : 0),
  );
  m.correct = pair[0].heart === pair[1].heart;
  const leader = m.quick ? bidWinner(pair) : -1;
  const owner = m.correct ? -1 : leader < 0 ? g.decider : leader;
  const pick = g.tickets[pair[owner < 0 ? 0 : owner].heart];
  g.log.push({ pick, owner, guesses, earned });
  if (m.correct) m.score++;
  else if (leader < 0) g.decider = 1 - g.decider;
  for (const i of [0, 1]) m.points[i] += earned[i];
  m.revealed = true;
  if (m.round === roundCount(m) - 1)
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}
