import { fresh } from './rotation';
import { check, shuffled } from './common';
import type { Match } from './games';
import { roundCount } from './length';

export const bingoTurns = 12;
export const bingoGame = {
  id: 'bingo',
  title: 'Bucket List Bingo',
  category: 'Questions',
  min: 25,
  rounds: bingoTurns * 2,
  rules:
    'You have different bingo cards with the same dates. Pick the one you want and guess your partner’s pick. A correct guess earns 1 point. If only one of you guesses right, their pick gets stamped on both cards. Otherwise the player with the star decides with their pick. The star alternates. Each row, column or diagonal of four earns 3 points. Play 12 turns at home and 12 out together, then keep your date ideas.',
} as const;

type Idea = [name: string, plan: string];
// Stored IDs are row * 4 + slot. Append complete sets of 16 symbols without moving old dates.
// Each row holds two video dates and two outings.
const boardSize = 16;
const deck: [symbol: string, homeA: Idea, homeB: Idea, outA: Idea, outB: Idea][] = [
  [
    '🎨',
    ['Blind portraits', 'Draw each other without looking down at the page. Who deserves a frame?'],
    ['Colour hunt', 'Choose a colour. Find three objects in two minutes and tell the story behind one.'],
    ['Pottery date', 'Paint each other a tiny bowl. What goes inside yours?'],
    ['Gallery swap', 'Each pick a painting for the other person’s imaginary mansion. Where does it hang?'],
  ],
  [
    '🍓',
    ['Jam lab', 'Make toast on camera. Invent a topping using three things in your fridge.'],
    ['Fruit tasting', 'Pick a fruit the other has never tried. How would you sell it on a cooking show?'],
    ['Berry picking', 'Pick a punnet together. Will you make a crumble or eat them on the walk home?'],
    ['Farm shop feast', 'Each bring one local ingredient back for a surprise picnic. Who brings dessert?'],
  ],
  [
    '🌙',
    [
      'Moon watch',
      'Meet by your windows after dark and send a photo of the view. What do you wish was closer?',
    ],
    ['Midnight radio', 'Host a late-night call-in show for one listener. What’s your opening question?'],
    ['Dusk walk', 'Follow the streetlights to a new view. Where would you pause for a photo?'],
    [
      'Stargazing',
      'Bring a warm drink and name a constellation after an inside joke. What does it look like?',
    ],
  ],
  [
    '🎬',
    ['Dub a scene', 'Mute a short video and improvise matching dialogue. Who plays the villain?'],
    [
      'Tiny film fest',
      'Both shoot a ten-second film called The Missing Sock. Pick an award for each director.',
    ],
    ['Outdoor cinema', 'Pack a blanket and see a film outside. What snack are you sneaking in?'],
    ['Movie tour', 'Find a street that could be a film set. What would the opening scene be?'],
  ],
  [
    '🍕',
    ['Pizza portraits', 'Arrange toppings to look like each other. What makes the resemblance uncanny?'],
    ['Takeaway pitch', 'Pitch a ridiculous new takeaway to each other. What will everyone order?'],
    ['Slice safari', 'Share a slice at two pizza spots. Which would you put on your own menu?'],
    ['Pizza class', 'Stretch dough together and design a half-and-half pizza. Who gets the last slice?'],
  ],
  [
    '🌱',
    ['Plant pals', 'Grow a herb each on your windowsills. What names will you put on the pots?'],
    ['Garden sketch', 'Sketch a dream garden over a call. What would you build just for your partner?'],
    [
      'Glasshouse walk',
      'Visit a botanical garden and pick the plant that suits each of you best. Why that one?',
    ],
    ['Flower market', 'Choose a flower for each other in secret. What memory made you choose it?'],
  ],
  [
    '📸',
    ['Photo rewind', 'Recreate an old photo using whatever is nearby. Which picture are you choosing?'],
    ['Camera roll quiz', 'Show a close-up crop of an ordinary photo. Can your partner guess the occasion?'],
    ['Photo booth', 'Find a photo booth and plan four poses before you sit down. Which pose comes last?'],
    ['Photo walk', 'Choose a theme and take five photos on a stroll. Which would you print?'],
  ],
  [
    '🧁',
    ['Cake rescue', 'Give a plain biscuit a fancy makeover on camera. What would a critic say about it?'],
    ['Dessert draft', 'Pick an incredible dessert one ingredient at a time. Who adds something chaotic?'],
    ['Bakery crawl', 'Share pastries from two bakeries. Which one gets a second date?'],
    ['Cake workshop', 'Decorate cupcakes for each other. What tiny message would you write on top?'],
  ],
  [
    '🧩',
    ['Riddle mail', 'Hide a clue in a photo of your room. Which object will lead to the answer?'],
    ['Mystery box', 'Put an object in a bag and give three strange clues. What would stump your partner?'],
    ['Puzzle room', 'Try an escape room together. Who spots clues and who keeps the team on task?'],
    ['Town treasure', 'Make a mini treasure hunt with three local clues. Where should the prize be?'],
  ],
  [
    '🧸',
    ['Desk mascots', 'Make tiny mascots out of paper. What jobs do they have while you’re away?'],
    ['Toy reunion', 'Introduce a childhood toy or draw one from memory. What was its biggest adventure?'],
    ['Arcade prize', 'Pick out a silly arcade prize for each other. What would you name it?'],
    ['Toy museum', 'Track down a toy you both remember. Which one would still keep you busy for hours?'],
  ],
  [
    '☕',
    [
      'Latte letters',
      'Make hot drinks and write each other a one-sentence café napkin note. What would yours say?',
    ],
    ['Café callers', 'Set up two cafés on a call. What would you name the other person’s signature drink?'],
    [
      'Coffee roulette',
      'Each choose a drink for the other within a shared budget. How brave are you feeling?',
    ],
    ['Window seats', 'Find a café with a view and invent a story about a passing dog. Where is it headed?'],
  ],
  [
    '🎭',
    ['Silly auditions', 'Audition for an imaginary advert using a kitchen utensil. Who gets the part?'],
    ['Accent swap', 'Tell a story as a pirate and a very proper butler. What went missing at dinner?'],
    ['Comedy show', 'Go to a small comedy night. Who would be most tempted to sit in the front row?'],
    ['Improv night', 'Try a beginner improv session. What unlikely duo could you play?'],
  ],
  [
    '🗺️',
    [
      'Dream detour',
      'Open a map and point to a place at random. What would you do in your first hour there?',
    ],
    [
      'Virtual hometown',
      'Give a map tour of three places from childhood. Which stop deserves the most time?',
    ],
    [
      'Train adventure',
      'Choose a nearby stop neither of you knows and spend an hour exploring. What do you hope to find?',
    ],
    ['Coin flip walk', 'Pick a safe walking area and flip a coin at each fork. Where do you hope to end up?'],
  ],
  [
    '📚',
    [
      'Page exchange',
      'Each pick a page from a favourite book and explain why it stayed with you. Who would play the lead?',
    ],
    ['Six-word tales', 'Write your love story in exactly six words. Which word has to stay?'],
    ['Bookshop date', 'Pick a book for each other using only the cover. Which shelf will you check first?'],
    ['Library hunt', 'Find your partner a book that describes their week. What will the title sound like?'],
  ],
  [
    '💌',
    [
      'Future post',
      'Write a note for your next anniversary and set a date to read it. What do you hope has changed?',
    ],
    ['Kindness coupons', 'Design a tiny voucher for your next call. What would you be delighted to cash in?'],
    ['Postcard hunt', 'Find a postcard of your own town. What would you tell each other as tourists?'],
    [
      'Wish bench',
      'Find a bench with a view and trade one wish for this year. Which could you start tomorrow?',
    ],
  ],
  [
    '🎲',
    ['Dice dinner', 'Assign six easy dinners to a die and roll together. What would you put at number six?'],
    ['Game inventors', 'Invent a two-minute game using a coin and a mug. What makes it tricky?'],
    ['Board game café', 'Try a game neither of you knows. Who reads the rules and who learns as they go?'],
    ['Mini golf', 'Play a round and give the funniest shot a special award. What should the trophy be?'],
  ],

  // Dates 64–127
  [
    '🎨',
    [
      'One-line zoo',
      'Pick an animal for each other to draw in one unbroken line. Would a zookeeper recognise it?',
    ],
    ['Album artists', 'Design a cover for an album about your week. What’s the title of the worst track?'],
    ['Mural trail', 'Follow the colours in local street art. Can you spot a tiny detail the other missed?'],
    [
      'Sketch picnic',
      'Bring sandwiches and two pencils. Swap drawings halfway through and finish each other’s view.',
    ],
  ],
  [
    '🍓',
    ['Smoothie duel', 'Blend drinks to match each other’s moods. Can you explain every ingredient?'],
    [
      'Fruit flags',
      'Make a flag for your own tiny island using slices of fruit. What’s the national pastime?',
    ],
    [
      'Orchard outing',
      'Pick apples, then compare the crunchiest with the prettiest. Which wins the walk home?',
    ],
    ['Ice lolly walk', 'Choose ice lollies for a sunny stroll. Who can finish theirs without a sticky hand?'],
  ],
  [
    '🌙',
    [
      'Shadow shapes',
      'With a lamp behind you, put on a shadow puppet show. Can you make a creature with six ears?',
    ],
    ['Night sounds', 'Open your windows for one quiet minute. Which sound would you bottle to share later?'],
    ['Lantern walk', 'Follow a lantern trail or light display. Where would you stop for a slow dance?'],
    [
      'Late museum',
      'Try a museum after hours. Which exhibit seems most likely to come alive once you leave?',
    ],
  ],
  [
    '🎬',
    [
      'Prop department',
      'Turn a kitchen object into a sci-fi gadget. Demonstrate its powers in a ten-second close-up.',
    ],
    [
      'Credits quiz',
      'Describe a film by listing three tiny background details. How soon will the title click?',
    ],
    [
      'Matinée luck',
      'Set a budget and see the next suitable film starting at the cinema. Who’s choosing seats?',
    ],
    ['Film festival', 'Pick a programme of short films. Agree on one winner to recommend to your friends.'],
  ],
  [
    '🍕',
    [
      'Tiny trattoria',
      'Set a table for one at each end of the call. Agree on a dress code and a house special.',
    ],
    [
      'Pantry bingo',
      'Write down five things you think are in the other kitchen. Cook with one you got right.',
    ],
    ['Dough show', 'Find an open kitchen and watch a pizza take shape. Which part would you want to try?'],
    [
      'Picnic delivery',
      'Meet in the park with a hot pizza and two cold drinks. Choose a bench with a good view.',
    ],
  ],
  [
    '🌱',
    [
      'Sprout race',
      'Start seeds on damp kitchen paper and check in daily. What prize will the first sprout win?',
    ],
    ['Leaf prints', 'Use fallen leaves to make pencil rubbings. Can you match each leaf to its print?'],
    ['Seed swap', 'Visit a community seed exchange. Which plant could you both try growing this year?'],
    ['Tree hunt', 'Look for the widest tree in a local park. Can the two of you reach all the way round?'],
  ],
  [
    '📸',
    [
      'Freeze frame',
      'Take turns shouting “freeze” during a dance on camera. Which pose belongs on a magazine?',
    ],
    ['Tiny worlds', 'Photograph a small object so it looks enormous. How did you fool the camera?'],
    [
      'Reflection hunt',
      'Find your reflections in three things that aren’t mirrors. Which makes the best portrait?',
    ],
    ['Golden hour', 'Take turns directing a sunset portrait. Do you want a silhouette or a sunlit smile?'],
  ],
  [
    '🧁',
    [
      'Mug cake date',
      'Make mug cakes at the same time and compare the rise. What goes on top of the winner?',
    ],
    ['Sweet memories', 'Bring a sweet you loved as a child to the call. Does it taste like you remember?'],
    ['Tea for two', 'Share an afternoon tea stand. What’s your strategy for splitting the last cake?'],
    [
      'Ice cream flight',
      'Try three ice cream flavours between you. Which two would make an excellent double scoop?',
    ],
  ],
  [
    '🧩',
    [
      'Secret codes',
      'Invent an alphabet of doodles and exchange short messages. Can you crack the sign-off?',
    ],
    [
      'Jigsaw chat',
      'Work on separate puzzles for twenty minutes while you talk. Who’s an edges-first person?',
    ],
    ['Maze date', 'Find a hedge or mirror maze. Who takes the lead on the way in and who gets you back out?'],
    [
      'Quiz partners',
      'Make up a team name and try a local quiz. Which category would you trust each other with?',
    ],
  ],
  [
    '🧸',
    ['Blanket dens', 'Join the call from matching blanket forts. Which comfort item gets the best seat?'],
    [
      'Sock puppets',
      'Give two socks voices and let them gossip about you. What secret are they about to spill?',
    ],
    ['Teddy picnic', 'Pack a childhood snack each and invite a cuddly mascot to lunch. Where will it sit?'],
    [
      'Puppet theatre',
      'Find a puppet performance or workshop. Which character would you take home as a flatmate?',
    ],
  ],
  [
    '☕',
    [
      'Cupboard tour',
      'Show the oddest mug you own and explain how it got there. Does it have a regular drink?',
    ],
    [
      'Tea timer',
      'Make tea on camera and take turns asking quick questions while it brews. Who forgets to pour?',
    ],
    ['Roastery visit', 'Visit a coffee roaster and compare tasting notes. What do you smell besides coffee?'],
    [
      'Cat café',
      'Book a café visit with resident cats. Which one has the strongest opinions about your order?',
    ],
  ],
  [
    '🎭',
    ['Soap opera', 'Act out a dramatic reunion between two things in your fridge. Why did they fall out?'],
    [
      'Mirror actors',
      'Lead a slow series of silly gestures for the other to copy. Can you swap leads seamlessly?',
    ],
    ['Backstage tour', 'See behind the curtain at a local theatre. Which costume would you like to borrow?'],
    ['Open mic', 'Attend an open mic and choose a favourite act each. What could the two of you perform?'],
  ],
  [
    '🗺️',
    [
      'Kitchen atlas',
      'Pick a country together and find a recipe you can both try. What ingredient is new to you?',
    ],
    ['Map memories', 'Mark three spots on a map that changed your life. Share the moment behind each pin.'],
    [
      'Bus terminus',
      'Ride a local bus to its final stop and find a good lunch nearby. What surprised you en route?',
    ],
    [
      'River ramble',
      'Follow a waterside path to a bridge you rarely cross. What’s different on the other side?',
    ],
  ],
  [
    '📚',
    ['Story relay', 'Write alternate sentences of a mystery on a call. Who introduces the first suspect?'],
    [
      'Book spines',
      'Arrange books so their titles read like a poem. Perform it with a completely straight face.',
    ],
    ['Poetry night', 'Go to a live poetry reading and each pick a theme to write about on the journey back.'],
    ['Zine fair', 'Browse a small press fair together. What niche subject deserves a magazine of its own?'],
  ],
  [
    '💌',
    [
      'Voice postcard',
      'Record a thirty-second message from your favourite corner of home. Give it a sound effect.',
    ],
    [
      'Tiny thank-yous',
      'Write down three little kindnesses you noticed this week. Read the most unexpected one aloud.',
    ],
    [
      'Stationery date',
      'Try the pens at a stationery shop on a sample pad. Can you recognise each other’s handwriting?',
    ],
    [
      'Flower notes',
      'Choose one stem each at a florist and swap them with handwritten notes. What made you smile?',
    ],
  ],
  [
    '🎲',
    [
      'Dice doodles',
      'Number six features of a monster and roll to pick each addition. How many eyes did yours get?',
    ],
    [
      'Card castle',
      'Both build a house of cards on camera. Who can manage two floors without holding their breath?',
    ],
    ['Bowling night', 'Go bowling and let the lower scorer pick a silly celebration for the next strike.'],
    ['Table tennis', 'Try to keep a rally going together. Can you beat your best score while chatting?'],
  ],

  // Dates 128–191
  [
    '🎨',
    [
      'Paper outfits',
      'Dress two stick figures in scraps of paper for a red carpet debut. Who made the shoes?',
    ],
    [
      'Inkblot beasts',
      'Fold a dab of paint inside paper and open it on camera. Do you see the same creature?',
    ],
    ['Print workshop', 'Try printing your own tote bags. What tiny symbol would make yours a matching set?'],
    [
      'Market muse',
      'Meet a local artist at a craft fair. Which of their pieces would you put above your bed?',
    ],
  ],
  [
    '🍓',
    ['Picnic basket', 'Lay out a floor picnic on a call. Hide one surprise in your basket for a big reveal.'],
    ['Peel challenge', 'Peel an orange in one strip and curl it into a shape. Can your partner name it?'],
    [
      'Juice bar',
      'Build a juice together at a market stall, taking turns to pick flavours. Name the result.',
    ],
    ['Harvest day', 'Visit a harvest fair. Find the biggest vegetable there and plan a feast around it.'],
  ],
  [
    '🌙',
    ['Dream news', 'Read out the strangest dream you remember as breaking news. Who’s your eyewitness?'],
    [
      'Pyjama gala',
      'Dress up your sleepwear for a video awards night. What’s this year’s comfiest accessory?',
    ],
    ['Night market', 'Split a warm snack under the market lights. What would you queue twice for?'],
    [
      'Skyline supper',
      'Take a simple supper to a lookout at dusk. Race to spot the first lights switching on.',
    ],
  ],
  [
    '🎬',
    [
      'Trailer voices',
      'Narrate mundane chores like an epic film trailer. How will you make laundry sound dangerous?',
    ],
    ['Costume race', 'Pick a film genre and dress the part in two minutes. Freeze on camera for the poster.'],
    ['Studio secrets', 'Tour a studio or cinema behind the scenes. Which crew job would you try for a day?'],
    [
      'Silent cinema',
      'Find a silent film screening with live music. Which expression would you steal for selfies?',
    ],
  ],
  [
    '🍕',
    ['Menu remix', 'Combine both your favourite dinners into a new dish. Draw the menu picture to sell it.'],
    ['Leftover lunch', 'Each turn yesterday’s leftovers into a café lunch. What price belongs on the menu?'],
    ['Lunch lottery', 'Each pick a food stall, then share one item from both. Which flavours work together?'],
    [
      'Recipe hunt',
      'Take a shopping list in Italian to a deli. Can you spot every ingredient for your supper?',
    ],
  ],
  [
    '🌱',
    ['Plant hotel', 'Give your houseplants a holiday brochure for the sunniest window. What’s included?'],
    [
      'Green futures',
      'Design a tiny park on paper for your partner’s street. What would bring them out every day?',
    ],
    ['Garden helpers', 'Try a community garden session together. Which job makes time fly?'],
    [
      'Flower pressing',
      'Collect fallen petals on a walk where allowed. Which colours would you press into a card?',
    ],
  ],
  [
    '📸',
    ['Time capsule', 'Choose five photos to explain this year to yourselves in ten years. What’s missing?'],
    [
      'Memory shuffle',
      'Scroll back with eyes closed and pick a photo you’re happy to share. Tell the untold bit.',
    ],
    [
      'Postcard angles',
      'Take a classic tourist photo and then the reverse view. Which side tells the better story?',
    ],
    [
      'Animal snaps',
      'Spend half an hour photographing park wildlife from afar. Give the best shot a funny caption.',
    ],
  ],
  [
    '🧁',
    ['Sundae swap', 'Each direct the other’s ice cream toppings from afar. What’s the wild card ingredient?'],
    ['Biscuit towers', 'Build towers with biscuits and icing. Whose design can support a chocolate on top?'],
    [
      'Chocolate class',
      'Try making truffles together. Which filling would you put in a box just for your partner?',
    ],
    ['Pudding quest', 'Go out just for pudding. Find one with a name that makes you both curious.'],
  ],
  [
    '🧩',
    [
      'Logic lunch',
      'Invent three rules for packing a lunchbox. Can the other person build a lunch that fits?',
    ],
    [
      'Pencil puzzle',
      'Lay out a pattern with pencils. Challenge each other to make a new shape in just two moves.',
    ],
    [
      'Puzzle exchange',
      'Go to a charity shop and find a jigsaw with the most chaotic picture. How long will it take?',
    ],
    ['Codebreakers', 'Try a museum activity trail together. Which clue sends you back to the start?'],
  ],
  [
    '🧸',
    [
      'Toy adverts',
      'Pitch an old toy as a luxury product. What’s the most extravagant feature you can promise?',
    ],
    [
      'Mascot diaries',
      'Sketch a day off for your partner’s favourite plush toy. Where would it sneak away to?',
    ],
    [
      'Flea market',
      'Find a toy from before you were born at a flea market. Can you work out how to play with it?',
    ],
    [
      'Teddy workshop',
      'Make a stuffed animal together at a sewing workshop. What small detail makes it yours?',
    ],
  ],
  [
    '☕',
    ['Cocoa contest', 'Dress up a hot chocolate for a winter menu. How high can you pile the toppings?'],
    [
      'Coffee break',
      'Book a ten-minute call in the middle of an ordinary day. Bring one tiny piece of good news.',
    ],
    ['Tea tasting', 'Try a tea flight together. Which blend would you pick for a slow Sunday morning?'],
    [
      'Barista lesson',
      'Learn to pour a milk pattern together. Does the first heart turn out more like a potato?',
    ],
  ],
  [
    '🎭',
    [
      'Voice casting',
      'Give three different voices to the same lost umbrella. Let your partner cast the winner.',
    ],
    ['Magic night', 'Learn one simple trick each before the call. Can you spot how the magic happens?'],
    [
      'Dress rehearsal',
      'Stand in the fancy dress aisle and plan matching looks. Which pair would win a party prize?',
    ],
    [
      'Matinée date',
      'Catch an afternoon play and give one character advice on the walk home. Would they take it?',
    ],
  ],
  [
    '🗺️',
    ['Lost landmarks', 'Draw a landmark from memory in thirty seconds. Can your partner place it on a map?'],
    [
      'Budget getaway',
      'Set a tiny pretend budget and plan a trip for two. What’s worth saving most of it for?',
    ],
    ['Tourist day', 'Visit the local attraction you always walk past. What have you been missing?'],
    [
      'Ferry hop',
      'Take a short ferry ride together. Which part of the shoreline looks different from the water?',
    ],
  ],
  [
    '📚',
    [
      'Reading nook',
      'Set up a cosy corner each and read quietly together for fifteen minutes. Trade one thought.',
    ],
    [
      'Blurb bluff',
      'Invent a plot for a book from its title before you read the back. Whose version is wilder?',
    ],
    [
      'Author trail',
      'Walk the streets of a local writer’s neighbourhood. What detail might have inspired a story?',
    ],
    [
      'Book exchange',
      'Leave a book in a community book box and find one to read together. Who gets chapter one?',
    ],
  ],
  [
    '💌',
    [
      'First draft',
      'Rewrite your very first hello as a grand romantic letter. Which bit could you never say aloud?',
    ],
    [
      'Care parcels',
      'Build a pretend care package from five things in your room. What’s the one essential item?',
    ],
    [
      'Memory lane',
      'Return to a place you shared a first and trade memories. Which detail did only one of you keep?',
    ],
    [
      'Compliment walk',
      'Stroll somewhere quiet. Each time you pass a bench, tell your partner one thing you admire.',
    ],
  ],
  [
    '🎲',
    [
      'Paper planes',
      'Fold planes and aim for a mixing bowl across the room. Who tweaks the design between throws?',
    ],
    [
      'Number hunt',
      'Roll two dice and race to find that number somewhere at home. What’s the trickiest total?',
    ],
    ['Park games', 'Take a frisbee to the park and invent three trick throws. Which one actually works?'],
    ['Darts date', 'Try a game of darts together. Pick an unusual number to hit before you leave.'],
  ],

  // Dates 192–255
  [
    '🎨',
    ['Colour swap', 'Let each other choose three pens for a sunset drawing. Can you make green skies work?'],
    [
      'Art detectives',
      'Describe a painting from memory while your partner sketches. Unveil the original together.',
    ],
    [
      'Chalk court',
      'At a chalk-friendly play space, draw a hopscotch course with a silly rule for each square.',
    ],
    [
      'Statue poses',
      'Find a sculpture garden and copy the poses. Which one looks most like you on Monday morning?',
    ],
  ],
  [
    '🍓',
    ['Snack map', 'Arrange berries on a plate as a map of a place you miss. Can the other person find home?'],
    [
      'Fruit faces',
      'Give a piece of fruit a paper face and a secret identity. Interview each other’s guests.',
    ],
    [
      'Jam tasting',
      'Visit a preserve stall and try an unusual flavour. What would you put it on besides toast?',
    ],
    [
      'Fruit trail',
      'Look for fruit motifs on signs and shopfronts. The first to find three picks a snack stop.',
    ],
  ],
  [
    '🌙',
    ['Bedtime serial', 'Start a sleepy adventure story together. Leave a cliffhanger for your next call.'],
    [
      'Star projector',
      'Punch a pattern into paper and shine a torch through it. Guess each other’s sky pictures.',
    ],
    ['Twilight bats', 'Join a guided bat walk. How many swoops can you count before you lose track?'],
    [
      'Planetarium',
      'Pick a star show and compare imaginary space holidays afterwards. Who packed for zero gravity?',
    ],
  ],
  [
    '🎬',
    [
      'Sound effects',
      'Make rain, footsteps and a creaky door using household objects. Stage a storm over the call.',
    ],
    [
      'Opening shot',
      'Record the first five seconds of a mystery. Let the other person explain what happens next.',
    ],
    ['Cinema supper', 'See a film and find a dish from it on a nearby menu. How close can you get?'],
    ['Stunt school', 'Try a stage combat workshop together. Who masters the most convincing dramatic fall?'],
  ],
  [
    '🍕',
    ['Pizza jigsaw', 'Cut toast pizzas into odd shapes. Race to rebuild yours before the cheese cools.'],
    [
      'Sauce school',
      'Show each other a family trick for making sauce. Whose kitchen smells best by the end?',
    ],
    [
      'Market mission',
      'Choose a colour and shop for a dinner to match. Does a red meal have to include tomatoes?',
    ],
    [
      'Flatbread tour',
      'Seek out a flatbread you’ve never tried before. What topping deserves a second helping?',
    ],
  ],
  [
    '🌱',
    [
      'Herb detectives',
      'Describe the smell of a dried herb without naming a dish. Can your partner identify it?',
    ],
    [
      'Paper bouquet',
      'Fold paper flowers on a call and give each one a meaning. Which stands for a private joke?',
    ],
    [
      'Butterfly spot',
      'Sit by a flower bed and count the different wing patterns. Which would make a great shirt?',
    ],
    [
      'Plant adoption',
      'Visit a nursery and choose the oddest little plant to care for together. What does it need?',
    ],
  ],
  [
    '📸',
    ['Two halves', 'Each photograph half a heart made from objects. Line up the two pictures on screen.'],
    [
      'Photo alphabet',
      'Search your rooms for objects shaped like letters. Can you spell a pet name between you?',
    ],
    [
      'Perspective fun',
      'Play with distance to make one of you look pocket-sized in a photo. What’s in the background?',
    ],
    [
      'Rainy portraits',
      'Take photos under an umbrella and look for light in the raindrops. Pick a favourite together.',
    ],
  ],
  [
    '🧁',
    ['Cake blueprints', 'Design a cake shaped like a favourite memory. How many tiers can you justify?'],
    [
      'Sweet shop',
      'Turn your snack cupboard into a sweet shop. What would you swap for the final chocolate?',
    ],
    ['Doughnut picnic', 'Share doughnuts on a bench. Guess the filling of each one before the first bite.'],
    ['Pancake brunch', 'Order sweet and savoury pancakes to share. What would you put on a third plate?'],
  ],
  [
    '🧩',
    [
      'Word ladders',
      'Pick two short words and try to link them by changing one letter at a time. Who needs a hint?',
    ],
    ['Tangram date', 'Cut a square of paper into seven pieces. Race to build a boat, a bird and a cat.'],
    [
      'Geocache walk',
      'Try a beginner geocaching route together. What tiny token would you leave for the next pair?',
    ],
    [
      'Sign riddles',
      'Take turns picking a sign in the square and hinting at it in rhyme. Which rhyme is a stretch?',
    ],
  ],
  [
    '🧸',
    [
      'Pillow fashion',
      'Turn a cushion into a runway model using your wardrobe. Give its outfit a grand entrance.',
    ],
    [
      'Toy rescue',
      'Stage a daring rescue of a toy on a bookshelf using only the props your partner suggests.',
    ],
    [
      'Kite flying',
      'Take a kite to a breezy open space. Who can keep it flying long enough for a good photo?',
    ],
    [
      'Bubble break',
      'Take bubble wands to the park and try to blow one bigger than your hand. Who gets closest?',
    ],
  ],
  [
    '☕',
    ['Brew swap', 'Teach your partner exactly how to make your morning drink. What tiny step matters most?'],
    [
      'Breakfast club',
      'Choose a morning paper headline each and chat over breakfast. Which story needs a sequel?',
    ],
    [
      'Café sketchbook',
      'Take a notebook to a café. Draw your orders before the first sip and sign the other’s work.',
    ],
    [
      'Thermos trip',
      'Fill a flask and walk to a quiet spot for a warm drink. What’s your ideal biscuit for the trip?',
    ],
  ],
  [
    '🎭',
    [
      'Emoji actors',
      'Send three emojis and ask your partner to act out a story using all three. Swap directors.',
    ],
    ['Mask makers', 'Craft paper masks for a pretend ball. What clues would give away your identities?'],
    [
      'Street theatre',
      'Find a street performance and stay for the finale. Which moment earns the biggest cheer?',
    ],
    [
      'Dance class',
      'Join a beginners’ partner dance class. Can you remember a whole sequence on the way home?',
    ],
  ],
  [
    '🗺️',
    [
      'Road trip mix',
      'Trace an imaginary drive together. Pick a song for the start, the detour and the home stretch.',
    ],
    [
      'Island builders',
      'Draw neighbouring islands and agree on one way to travel between them. Who runs the border?',
    ],
    [
      'Trail badges',
      'Pick a marked walking trail and design a souvenir badge afterwards. What belongs on it?',
    ],
    [
      'Street names',
      'Find a street with an unusual name and look up its history together. Did either of you guess it?',
    ],
  ],
  [
    '📚',
    [
      'Our dictionary',
      'Make a dictionary of five words only you two use. Which entry needs a pronunciation guide?',
    ],
    [
      'Agony column',
      'Invent dilemmas for fairy-tale characters and take turns giving advice. Who ignores it all?',
    ],
    [
      'Reading picnic',
      'Pack a short story and take turns reading aloud under a tree. Who does the best voices?',
    ],
    [
      'Comic shop',
      'Explore a comic shop and choose an art style each. Which would suit a strip about your lives?',
    ],
  ],
  [
    '💌',
    [
      'Date jar',
      'Each write three date plans on scraps of paper. Draw one on camera and put it in the diary.',
    ],
    [
      'Secret acrostic',
      'Hide a message in the first letters of a note. How quickly will your partner spot it?',
    ],
    [
      'Phone-free hour',
      'Put your phones away for a walk and a bite to eat. What would you like a whole hour to discuss?',
    ],
    [
      'Letter lunch',
      'Write letters over lunch, swap sealed envelopes and agree on a place to open them later.',
    ],
  ],
  [
    '🎲',
    [
      'Coin Olympics',
      'Slide coins across a table towards a paper target. Who ends up in charge of the medal ceremony?',
    ],
    [
      'Lucky dip',
      'Each hide three tiny surprises under mugs and let the other choose one. What did they miss?',
    ],
    [
      'Pool lesson',
      'Book a pool table and teach each other a shot. Who gets to chalk the cue after a lucky pot?',
    ],
    [
      'Fairground fun',
      'Set a small budget for the fair. Which game looks far easier than it turns out to be?',
    ],
  ],
];
export const bingoIdeaCount = deck.length * 4;
export function bingoIdea(id: number) {
  const [icon, ...set] = deck[Math.floor(id / 4)];
  const [title, plan] = set[id % 4];
  return { icon, title, plan };
}
// One pool per picture and setting keeps the pictures distinct, even across mixed sets.
const datePools = deck.slice(0, boardSize).map(([icon]) => {
  const starts = deck.flatMap(([symbol], row) => (symbol === icon ? [row * 4] : []));
  return [starts.flatMap((id) => [id, id + 1]), starts.flatMap((id) => [id + 2, id + 3])];
});
export function bingoOrder(prior: number[]) {
  // In single-card games switch settings each time, even across rooms.
  const nextOut = prior.length > 0 && prior[prior.length - 1] % 4 < 2;
  return (nextOut ? [1, 0] : [0, 1]).flatMap((setting) =>
    datePools.map((pools) => fresh(pools[setting], 1, prior)[0]),
  );
}
export const bingoLines = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];
export function completeLines(card: number[], stamps: number[]) {
  return bingoLines.filter((line) => line.every((i) => stamps.includes(card[i])));
}
export function newBingoLines(card: number[], stamps: number[], stamp: number) {
  return completeLines(card, [...stamps, stamp]).filter((line) => line.some((i) => card[i] === stamp)).length;
}
type BingoResult = {
  stamp: number;
  picks: number[];
  guesses: number[];
  right: boolean[];
  lines: number[];
  gain: number[];
};
export type BingoState = {
  cards: number[][];
  stamps: number[];
  offers: number[];
  seen: number[];
  log: BingoResult[];
};
export const bingoIsOut = (s: BingoState) => s.cards[0][0] % 4 >= 2;
export function prepareBingo(m: Match) {
  if (m.round % bingoTurns === 0) {
    if (m.quick) m.order = m.order.slice(0, boardSize);
    const start = (m.round / bingoTurns) * boardSize;
    const cards = [0, 1].map(() => shuffled(m.order.slice(start, start + boardSize)));
    if (cards[1].every((x, i) => x === cards[0][i])) [cards[1][0], cards[1][1]] = [cards[1][1], cards[1][0]];
    m.bingo = { cards, stamps: [], offers: [], seen: [], log: m.bingo?.log ?? [] };
  }
  const s = m.bingo!;
  const free = shuffled(s.cards[0].filter((n) => !s.stamps.includes(n)));
  // Give previously unseen ideas first dibs. Still offer close calls again later.
  const offered = new Set(s.seen);
  const previous = s.offers;
  const fresh = free.filter((n) => !previous.includes(n) && !offered.has(n));
  const rest = free.filter((n) => !previous.includes(n) && offered.has(n));
  s.offers = shuffled([...fresh, ...rest, ...free.filter((n) => previous.includes(n))].slice(0, 3));
  s.seen = [...new Set([...s.seen, ...s.offers])];
  m.turn = (m.round + m.starter) % 2;
}
export function answerBingo(m: Match, seat: number, value: string) {
  const s = m.bingo;
  check(s && !m.finished && !m.revealed && m.answers[seat] === null, 'You have already voted.');
  check(typeof value === 'string' && /^[0-2]{2}$/.test(value), 'Choose a date and make a prediction.');
  m.answers[seat] = value;
  if (m.answers.includes(null)) return;
  const picks = m.answers.map((v) => s.offers[Number(v![0])]);
  const guesses = m.answers.map((v) => s.offers[Number(v![1])]);
  const right = guesses.map((g, i) => g === picks[1 - i]);
  const chooser = right[0] === right[1] ? m.turn : right[0] ? 0 : 1;
  const stamp = picks[chooser];
  const lines = s.cards.map((card) => newBingoLines(card, s.stamps, stamp));
  const gain = lines.map((n, i) => n * 3 + Number(right[i]));
  gain.forEach((value, i) => (m.points[i] += value));
  s.stamps.push(stamp);
  s.log.push({ stamp, picks, guesses, right, lines, gain });
  m.correct = picks[0] === picks[1];
  if (m.correct) m.score++;
  m.revealed = true;
  if (m.round === roundCount(m) - 1)
    m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
}
