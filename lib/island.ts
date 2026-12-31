import { check, shuffled } from './common';
import type { Match } from './games';

export const islandGame = {
  id: 'island',
  title: 'Castaway Cove',
  category: 'Co-op',
  min: 25,
  rounds: 12,
  rules:
    'Stranded together, you have 12 days to light the beacon. One of you picks a route, the other decides what to do there. Swap roles each day. Reach 16 light to catch the ferry and collect 8 hearts for a special ending. Supper costs 1 food each night, or 1 light if you run out. Gear unlocks extra choices and stays in your pack.',
} as const;

type Gear = 'Rope' | 'Compass' | 'Net' | 'Lantern';
type Reward = { light?: number; food?: number; hearts?: number; gear?: Gear };
type Choice = { name: string; reward: Reward; story: string; need?: Gear };
type Route = { name: string; reward: Reward; scene: string; choices: Choice[]; question: string };
type Entry = { site: string; choice: string; story: string; question: string; supper: string };
export type IslandState = {
  food: number;
  hearts: number;
  gear: Gear[];
  chart?: number[];
  pair: number;
  route?: number;
  log: Entry[];
  ending?: { title: string; text: string };
};
export type IslandMove = { type: 'island'; step: number; pick: number };
export const lightGoal = 16,
  heartGoal = 8;

const act = (name: string, reward: Reward, story: string, need?: Gear): Choice => ({
  name,
  reward,
  story,
  need,
});
const stop = (name: string, reward: Reward, scene: string, choices: Choice[], question: string): Route => ({
  name,
  reward,
  scene,
  choices,
  question,
});

// The outer voyage is shuffled between acts. A route determines the encounter,
// the equipment on hand and which actions become available to the second player.
const coast: [Route, Route][] = [
  [
    stop(
      'The broken jetty',
      { gear: 'Rope' },
      'A length of rope is still looped around the pier. The rest of your boat is bobbing out to sea.',
      [
        act(
          'Haul in the picnic basket',
          { food: 3 },
          'Under a damp napkin you find two sandwiches and a tiny cake that says “Bon voyage”.',
        ),
        act(
          'Tow the signal mirror ashore',
          { light: 2 },
          'You catch a flash of sunlight on the hill. There’s a lighthouse up there!',
        ),
      ],
      'What ridiculous thing would you be most determined to rescue from our boat?',
    ),
    stop(
      'The captain’s cabin',
      { gear: 'Compass' },
      'A brass compass waits on the desk. One last drawer will open before the cabin floods.',
      [
        act(
          'Look for emergency snacks',
          { food: 2, hearts: 1 },
          'The captain kept a tin of biscuits and a stack of terrible puns in the same drawer. You split both.',
        ),
        act(
          'Take the spare beacon lens',
          { light: 2 },
          'The little lens projects a pair of dancing rainbows on the wall. You tuck it into your pack.',
        ),
      ],
      'If we captained a boat together, what would we paint on the side?',
    ),
  ],
  [
    stop(
      'Firefly grotto',
      { gear: 'Lantern' },
      'Someone left a lantern in the cave. Hundreds of green lights blink in time with your footsteps.',
      [
        act(
          'Dance with the fireflies',
          { hearts: 2 },
          'For one gloriously awkward minute every light in the cave follows your feet.',
        ),
        act(
          'Trace the old power line',
          { food: -1, light: 3 },
          'After a long scramble, you reconnect a wire. The tower winks once on the hill.',
        ),
        act(
          'Find the old keeper’s shortcut',
          { light: 2, hearts: 1 },
          'The needle leads you to a battery and a sketch of two keepers holding hands.',
          'Compass',
        ),
      ],
      'What song could get us both dancing in a cave?',
    ),
    stop(
      'Pelican pier',
      { gear: 'Net' },
      'You untangle a fishing net. A pelican drops a shiny parcel on the outermost post.',
      [
        act(
          'Fish for supper',
          { food: 3 },
          'You reel in two silver fish and a surprisingly stylish sun hat. The pelican claims the hat.',
        ),
        act(
          'Wade out to the parcel',
          { food: -1, light: 3 },
          'Inside the parcel are three dry batteries. Your socks are a different story.',
        ),
        act(
          'Lasso the parcel',
          { light: 2, food: 1 },
          'The parcel slides right into your lap, followed by a coconut from the next post.',
          'Rope',
        ),
      ],
      'Which of us is more likely to befriend that pelican, and what would we call it?',
    ),
  ],
  [
    stop(
      'The mango grove',
      { food: 2 },
      'A trail of mango stones leads to a treehouse. A silver wind chime catches the sun.',
      [
        act(
          'Share fruit on the steps',
          { hearts: 2 },
          'Mango juice runs down your elbows. You agree that neither of you saw the other lick it off.',
        ),
        act(
          'Carry the chimes uphill',
          { food: -1, light: 2 },
          'You polish each tiny disc until it can reflect the beacon. The hill sings all night.',
        ),
        act(
          'Swing up to the roof',
          { light: 2, hearts: 1 },
          'You find solar tiles and stay on the roof to watch a pink sunset.',
          'Rope',
        ),
      ],
      'What snack from home would you trade a week of mangoes for?',
    ),
    stop(
      'Glass beach',
      { light: 1 },
      'The tide has polished a thousand glass pebbles. A blue one looks exactly like a little heart.',
      [
        act(
          'Make matching necklaces',
          { hearts: 2 },
          'Neither necklace is quite straight. They fit together perfectly.',
        ),
        act(
          'Build a reflector',
          { food: -1, light: 2 },
          'A hundred beads of sunlight bounce off the sand and gather in one bright spot.',
        ),
        act(
          'Sift the tide for treasure',
          { food: 2, light: 1 },
          'You net a sealed lunchbox and the brightest pebble on the beach.',
          'Net',
        ),
      ],
      'What little thing have you kept because it reminds you of someone?',
    ),
  ],
  [
    stop(
      'The abandoned tram',
      { light: 1 },
      'A tiny red carriage hangs above the canopy. The ticket machine still takes coconuts.',
      [
        act(
          'Hold a picnic beneath it',
          { hearts: 1, food: 1 },
          'A coconut rolls down the ticket chute. Free dessert and two tickets for yesterday.',
        ),
        act(
          'Buy two tickets',
          { food: -2, light: 3 },
          'The carriage rattles uphill, charging its little dynamo all the way.',
        ),
        act(
          'Follow the maintenance tunnel',
          { light: 2, food: 1 },
          'Your lantern reveals a hand crank and the tram driver’s stash of dried apricots.',
          'Lantern',
        ),
      ],
      'Where would we get off if this tram could stop anywhere in the world?',
    ),
    stop(
      'Sunbird ridge',
      { hearts: 1 },
      'Above the clouds you spot a weather vane. A pair of sunbirds has built a nest on top.',
      [
        act(
          'Wait for the birds to fly',
          { light: 1 },
          'After a very long duet the birds lift off. You turn the vane back towards the valley.',
        ),
        act(
          'Take the long way round',
          { food: -1, light: 2 },
          'On the far side is a whole row of vanes feeding power to the tower.',
        ),
        act(
          'Plot a line to the tower',
          { light: 3 },
          'You align the lower mirrors from here. The birds sleep through the whole operation.',
          'Compass',
        ),
      ],
      'Who would insist on one more photo at the top of a mountain?',
    ),
  ],
  [
    stop(
      'The flooded orchard',
      { food: 2 },
      'A little raft is snagged beneath a pear tree. Its sail is sewn from picnic blankets.',
      [
        act(
          'Turn the sail into a hammock',
          { hearts: 2 },
          'You spend the afternoon trying to fit two people into a hammock built for one.',
        ),
        act(
          'Paddle to the waterwheel',
          { light: 1 },
          'A single nudge starts the wheel turning again. All the pears bob in time.',
        ),
        act(
          'Rig a cable ferry',
          { light: 2, food: 1 },
          'A quick pull spins the wheel and brings a basket of pears back across.',
          'Rope',
        ),
      ],
      'Describe our ideal lazy Sunday, right down to the snacks.',
    ),
    stop(
      'The tide mill',
      { light: 2 },
      'The wheel is turning, but the miller’s cat is stranded on an island of flour sacks.',
      [
        act(
          'Float a sack across',
          { hearts: 1 },
          'The cat sails to safety with the dignity of a very small admiral.',
        ),
        act(
          'Bribe the cat with supper',
          { food: -1, hearts: 2 },
          'The cat adopts you on the spot. Both your sleeves are now full of flour.',
        ),
        act(
          'Make a cat-sized bridge',
          { food: 2, hearts: 1 },
          'Your new admiral leads you straight to the pantry, then promptly falls asleep.',
          'Net',
        ),
      ],
      'If we had a tiny island café, what would our signature dish be?',
    ),
  ],
  [
    stop(
      'The blue lagoon',
      { hearts: 1 },
      'A shape under the water glitters like a fallen star. The lagoon is getting darker.',
      [
        act(
          'Collect mussels in the shallows',
          { food: 3 },
          'You fill a pot before the moon comes up. Dinner tastes a little like the sea.',
        ),
        act(
          'Paddle out for a closer look',
          { food: -1, light: 2 },
          'You discover a glass float that concentrates the light of the moon.',
        ),
        act(
          'Guide the float ashore',
          { light: 2, hearts: 1 },
          'Your net catches the float in a shower of blue sparks, like fireworks for two.',
          'Net',
        ),
      ],
      'What’s the most beautiful place you’d like to show me in person?',
    ),
    stop(
      'Echo falls',
      { food: 1 },
      'A cable disappears behind the waterfall. Every word you say comes back in perfect harmony.',
      [
        act(
          'Sing a duet into the mist',
          { hearts: 2 },
          'The waterfall handles the high notes. Your audience of three frogs looks impressed.',
        ),
        act(
          'Wade behind the curtain',
          { food: -1, light: 3 },
          'You find a switch almost as tall as you. Together you throw it and the cable hums.',
        ),
        act(
          'Light the dry passage',
          { light: 2, food: 1 },
          'The dry passage takes you right to the switch, via a patch of wild berries.',
          'Lantern',
        ),
      ],
      'What would be our stage name if we performed as a duo?',
    ),
  ],
  [
    stop(
      'Whispering pines',
      { food: 1 },
      'The wind whispers through old telephone wires. Across the clearing, a cabin door swings open.',
      [
        act(
          'Check the kitchen',
          { food: 2 },
          'The shelves hold rice, cinnamon and a recipe for the world’s slowest pudding.',
        ),
        act(
          'Reconnect the wires',
          { light: 1 },
          'The telephone rings. It’s a recording of someone saying “Have you tried the pudding?”',
        ),
        act(
          'Trace the cable north',
          { light: 2, hearts: 1 },
          'You find a winding handle. Two turns for power, a third for a recorded love letter.',
          'Compass',
        ),
      ],
      'What would you whisper down the line to make me smile on a bad day?',
    ),
    stop(
      'Starlight pool',
      { light: 1 },
      'Two shooting stars streak over the pool. A tiny raft of lilies drifts to your feet.',
      [
        act(
          'Send a wish across the pool',
          { hearts: 2 },
          'You send the raft out with two wishes. It sails exactly halfway and stays there.',
        ),
        act(
          'Follow the glittering trail',
          { food: -1, light: 2 },
          'The trail ends at a bright seam of quartz. You pack a few crystals for the tower.',
        ),
        act(
          'Scan the pool bed',
          { hearts: 1, light: 2 },
          'A second lantern shines back at you. Someone left a waterproof lamp in the reeds.',
          'Lantern',
        ),
      ],
      'What’s one small wish we could make come true this month?',
    ),
  ],
  [
    stop(
      'Bamboo station',
      { light: 1 },
      'A mail cart still runs downhill to the cove. Its last delivery is addressed to “whoever finds this”.',
      [
        act(
          'Open the envelope together',
          { hearts: 1, food: 1 },
          'You find a peppermint and a map of the best kissing spots on the island.',
        ),
        act(
          'Trade a snack for spare parts',
          { food: -1, light: 2 },
          'A vending machine takes your granola bar and dispenses a gleaming switch.',
        ),
        act(
          'Lower the cart into the ravine',
          { light: 2, hearts: 1 },
          'A stash of spare bulbs is tucked beneath the rails, wrapped in handwritten postcards.',
          'Rope',
        ),
      ],
      'Write the first line of a postcard we’d send home from this island.',
    ),
    stop(
      'The blossom maze',
      { hearts: 1 },
      'From above, this maze looks like a shell. From here, it mostly looks like pink walls.',
      [
        act(
          'Follow the smell of oranges',
          { food: 3 },
          'You find the grove. Getting back is much easier with a trail of orange peel.',
        ),
        act(
          'Climb to the sundial',
          { food: -1, light: 2 },
          'The sundial holds a glass ring, just the right size for the beacon.',
        ),
        act(
          'Head due west',
          { light: 2, food: 1 },
          'The compass takes you straight to a solar clock beside a lovely little orange tree.',
          'Compass',
        ),
      ],
      'What would our roles be if we got lost in a new city?',
    ),
  ],
  [
    stop(
      'The lighthouse kitchen',
      { food: 2 },
      'Someone painted a sun on the oven dial. There’s enough warmth for one last bake.',
      [
        act(
          'Bake biscuits with our initials',
          { hearts: 2 },
          'The letters melt into one another. You declare it a new alphabet for two.',
        ),
        act(
          'Dry out the spare fuses',
          { light: 2 },
          'With a soft pop and a puff of cinnamon, both fuses come back to life.',
        ),
        act(
          'Check under the floorboards',
          { light: 2, hearts: 1 },
          'You uncover spare fuses in a tin marked “for rainy dates”. You keep the tin too.',
          'Lantern',
        ),
      ],
      'Which meal would we love to learn to cook together?',
    ),
    stop(
      'The cliff lift',
      { light: 2 },
      'A gust sends your lunch basket sailing over the edge. It lands on a ledge just below.',
      [
        act(
          'Take the stairs to fetch it',
          { food: 2 },
          'Three hundred steps later, you split an extremely well-earned lunch.',
        ),
        act(
          'Spend the afternoon on the swing',
          { hearts: 2 },
          'You kick your feet over the sea until the clouds beneath you turn pink.',
        ),
        act(
          'Reel in the basket',
          { hearts: 1, food: 2 },
          'You pull up the lunch and a tiny bouquet of wildflowers snagged on the handle.',
          'Rope',
        ),
      ],
      'What’s a small surprise that would make an ordinary day feel like a date?',
    ),
  ],
  [
    stop(
      'Storm shelter',
      { food: 1 },
      'Thunder rattles the shutters. You have a blanket, a toolkit and a few hours to spare.',
      [
        act(
          'Make a blanket fort',
          { hearts: 2 },
          'The fort has a skylight, a sea view and a strict maximum occupancy of two.',
        ),
        act(
          'Build a backup battery',
          { food: -1, light: 3 },
          'You take turns cranking until the last little light turns green.',
        ),
        act(
          'Repair the emergency lamp',
          { light: 2, hearts: 1 },
          'By lantern light you fix the lamp, then put on a shadow puppet show.',
          'Lantern',
        ),
      ],
      'What’s our perfect rainy evening indoors?',
    ),
    stop(
      'The kite field',
      { hearts: 1 },
      'A tangle of bright kites is caught in a signal mast. The wind is finally dropping.',
      [
        act(
          'Rescue a kite for two',
          { hearts: 2 },
          'One of you runs, the other steers. The kite draws a wonky heart in the sky.',
        ),
        act('Untangle the mast', { light: 2 }, 'The mast swings free. A light blinks twice across the bay.'),
        act(
          'Scoop up the missing reflectors',
          { light: 3 },
          'Your net catches three tumbling mirrors. The mast shines all the way down to the beach.',
          'Net',
        ),
      ],
      'Which of us would run with the kite, and who would give directions?',
    ),
  ],
  [
    stop(
      'The star chamber',
      { light: 1 },
      'Pinpricks of moonlight cover the floor of the old observatory. The dome groans as you turn it.',
      [
        act(
          'Name a constellation together',
          { hearts: 2 },
          'A lopsided triangle becomes the first constellation named after an inside joke.',
        ),
        act(
          'Align the telescope',
          { food: -1, light: 3 },
          'You angle the polished barrel at the beacon and a white beam lights up the room.',
        ),
        act(
          'Turn the dome to true north',
          { light: 2, hearts: 1 },
          'The stars align over your heads. A hidden mirror opens like a flower.',
          'Compass',
        ),
      ],
      'Which inside joke deserves its own constellation?',
    ),
    stop(
      'Cloud garden',
      { food: 2 },
      'The last tomatoes of the season hang beneath a cracked glass roof. It looks like rain.',
      [
        act(
          'Make a rooftop supper',
          { hearts: 2 },
          'You set the table with petals. The view stretches all the way back to your landing spot.',
        ),
        act(
          'Patch the solar roof',
          { light: 2 },
          'A few careful adjustments and the roof starts sending power to the beacon.',
        ),
        act(
          'Rig a canopy of leaves',
          { light: 2, food: 1 },
          'With your rope holding the leaves in place, you fix the panel and save the harvest.',
          'Rope',
        ),
      ],
      'If we grew a garden together, what would we plant first?',
    ),
  ],
  [
    stop(
      'The signal balcony',
      { light: 2 },
      'A strand of flags flaps in the wind. There’s enough fabric to sew one last thing.',
      [
        act(
          'Make a flag for the two of us',
          { hearts: 2 },
          'It has two handprints, a crooked sun and a suspiciously chocolatey thumbprint.',
        ),
        act(
          'Sew a bright signal sail',
          { food: -1, light: 2 },
          'You stretch the fabric over a frame until every scrap of light points out to sea.',
        ),
        act(
          'Stitch pockets into the flags',
          { food: 2, hearts: 1 },
          'The net pockets catch falling plums. You eat until your fingers turn purple.',
          'Net',
        ),
      ],
      'What three things would we put on our own flag?',
    ),
    stop(
      'The clock tower',
      { food: 1 },
      'The hands point to midnight. The clock has been stuck there for forty years.',
      [
        act(
          'Wind up the music box',
          { hearts: 2 },
          'Two wooden sailors shuffle through a waltz. You try to keep up.',
        ),
        act(
          'Restart the clockwork',
          { light: 2 },
          'The giant gears catch, turning a generator with each tick.',
        ),
        act(
          'Find the brass alignment mark',
          { light: 3 },
          'The compass needle settles. The hands glide into place and the dial lights up.',
          'Compass',
        ),
      ],
      'Which moment together would you like to freeze for an hour?',
    ),
  ],
  [
    stop(
      'The keeper’s attic',
      { hearts: 1 },
      'A half-packed suitcase sits under the eaves. Inside is an invitation to the last island ball.',
      [
        act(
          'Dress up for the ball',
          { hearts: 2 },
          'One feather boa and a pair of enormous boots later, you’re ready for the dance floor.',
        ),
        act(
          'Find the spare chandelier',
          { light: 2 },
          'A bundle of polished crystals turns a single spark into a shower of light.',
        ),
        act(
          'Search the shadowy rafters',
          { light: 3 },
          'The lantern catches a glint of gold. Three spare reflectors are hidden above the trapdoor.',
          'Lantern',
        ),
      ],
      'If we had to dress each other for a fancy party, what would you pick for me?',
    ),
    stop(
      'Seafarer’s market',
      { food: 2 },
      'A crab has taken up shop behind a shell counter. It taps a little bell as you approach.',
      [
        act(
          'Buy matching shell rings',
          { hearts: 2 },
          'The crab measures both your fingers, then chooses two shells far too big for either of you.',
        ),
        act(
          'Trade lunch for polished glass',
          { food: -1, light: 3 },
          'The crab slides three gleaming tiles across the counter and rings the bell twice.',
        ),
        act(
          'Repair the shop awning',
          { light: 2, hearts: 1 },
          'The crab accepts your patchwork net and hands you a mirror wrapped in a pretty red bow.',
          'Net',
        ),
      ],
      'What souvenir would make us laugh every time we saw it at home?',
    ),
  ],
  [
    stop(
      'The beacon room',
      { light: 2 },
      'The ferry rounds the headland. The beacon shivers in its cradle. There’s time for one last adjustment.',
      [
        act(
          'Press the switch together',
          { hearts: 2 },
          'You count to three, hand over hand. For a second the whole island holds its breath.',
        ),
        act(
          'Feed in the last fuel',
          { food: -1, light: 3 },
          'Every mirror turns towards the ferry. The beam stretches out over the dark water.',
        ),
      ],
      'What’s one thing I did on our adventure that you’d want me on your team for again?',
    ),
    stop(
      'Moonrise beach',
      { hearts: 2 },
      'The ferry’s horn rolls across the water. A remote switch for the beacon rests beneath the palms.',
      [
        act(
          'Light the shoreline',
          { light: 2 },
          'Your lanterns shine along the beach. From above, they spell out the word “HELLO”.',
        ),
        act(
          'Lay out a farewell feast',
          { food: -1, hearts: 3 },
          'You clink coconut shells and toast the strangest date you have ever had.',
        ),
      ],
      'What tiny part of this trip could we borrow for our next real date?',
    ),
  ],
];

export const islandStep = (s: IslandState) => s.log.length * 2 + Number(s.route !== undefined);
export const islandRoutes = (s: IslandState) => coast[s.pair];
export const islandEncounter = (s: IslandState) =>
  s.route === undefined ? undefined : coast[s.pair][s.route];
export function unavailable(s: IslandState, pick: Choice) {
  if (pick.need && !s.gear.includes(pick.need)) return 'Needs ' + pick.need.toLowerCase();
  if (s.food + (pick.reward.food || 0) < 0) return 'Needs ' + Math.abs(pick.reward.food!) + ' food';
  return '';
}

export function prepareIsland(m: Match) {
  if (!m.island) {
    // Four trips through the interior and four along the cliffs per voyage.
    const chart = [
      0,
      1,
      2,
      ...shuffled([3, 4, 5, 6, 7]).slice(0, 4),
      ...shuffled([8, 9, 10, 11, 12]).slice(0, 4),
      13,
    ];
    m.island = { food: 4, hearts: 0, gear: [], chart, pair: 0, log: [] };
  }
  const s = m.island;
  check(s.chart && s.log.length === m.round && s.chart[m.round] !== undefined);
  s.pair = s.chart[m.round];
  delete s.route;
}

function collect(m: Match, reward: Reward) {
  const s = m.island!;
  m.score += reward.light ?? 0;
  s.food += reward.food ?? 0;
  s.hearts += reward.hearts ?? 0;
  if (reward.gear) s.gear.push(reward.gear);
}

function ending(score: number, s: IslandState) {
  if (score >= lightGoal) {
    if (s.hearts >= heartGoal)
      return {
        title: 'The moonlight cruise',
        text: 'The beacon shines, the ferry turns and the captain gives you the whole top deck. Wrapped in one blanket, you watch your island turn into a single golden star.',
      };
    return {
      title: 'Tickets for two',
      text: 'A horn answers your beacon. The captain offers you a lift home and a pair of return tickets. Next time, you agree to make more time for dates.',
    };
  }
  if (s.hearts >= heartGoal)
    return {
      title: 'An island of our own',
      text: 'The ferry sails past. In the morning you turn the lighthouse into a tiny guesthouse, with a table for two on the balcony. The next ferry can wait.',
    };
  return {
    title: 'The sunrise crew',
    text: 'Your beam falls short and the ferry slips away. At sunrise a fishing crew spots your camp. They offer you a ride home if you make breakfast.',
  };
}

export function moveIsland(m: Match, seat: number, a: IslandMove) {
  const s = m.island;
  check(m.id === 'island' && s && !m.revealed && !m.finished && a.type === 'island');
  check(m.turn === seat, 'It’s your partner’s turn.');
  check(a.step === islandStep(s) && Number.isInteger(a.pick) && a.pick >= 0);
  const route = islandEncounter(s);
  if (!route) {
    const next = islandRoutes(s)[a.pick];
    check(next);
    collect(m, next.reward);
    s.route = a.pick;
    m.turn = 1 - seat;
    return;
  }
  const choice = route.choices[a.pick];
  check(choice);
  const reason = unavailable(s, choice);
  check(!reason, reason);
  collect(m, choice.reward);
  let supper = 'Supper cost 1 food.';
  if (s.food > 0) s.food--;
  else if (m.score > 0) {
    m.score--;
    supper = 'Out of food. You spent 1 light finding supper.';
  } else supper = 'Out of food. You shared a wild coconut.';
  s.log.push({
    site: route.name,
    choice: choice.name,
    story: choice.story,
    question: route.question,
    supper,
  });
  // Restore the lead seat for the engine's alternating next-day handoff.
  m.turn = 1 - seat;
  m.revealed = true;
  if (m.round + 1 === islandGame.rounds) {
    s.ending = ending(m.score, s);
    m.correct = m.score >= lightGoal;
  }
}

export function hideIsland(v: Match, _seat: number) {
  if (!v.island) return;
  const { chart, ...today } = v.island;
  if (!v.finished) delete today.ending;
  v.island = today;
}
