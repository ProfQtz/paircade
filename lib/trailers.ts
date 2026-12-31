// Slots 0 and 1 go to one writer, slots 2 and 3 to the other.
export const trailers = [
  {
    genre: 'Heist',
    title: 'One Last Job',
    cues: [
      'A building you could sneak into',
      'A weird getaway vehicle',
      'Something tiny worth stealing',
      'A ridiculous disguise',
    ],
    story:
      'We have eleven minutes to break into {0} and steal {2}. Our entire disguise budget went on {3}. Waiting outside with the engine running? {1}.',
  },
  {
    genre: 'Romantic comedy',
    title: 'Table for Two',
    cues: [
      'A strange place to meet someone',
      'An unexpected first date activity',
      'A reason to be running late',
      'Something you might accidentally knock over',
    ],
    story:
      'We meet at {0}. One of us arrives late because of {2}. The other has already knocked over {3}. Somehow we still agree to a second date involving {1}.',
  },
  {
    genre: 'Space adventure',
    title: 'We Have a Problem',
    cues: [
      'A made-up planet name',
      'Something you can find in a kitchen',
      'A snack for a long journey',
      'A talent you wish you had',
    ],
    story:
      'Stranded on planet {0} with only {2} left to eat, we discover our escape pod is powered by {1}. Unfortunately, take-off requires a very particular skill. {3}.',
  },
  {
    genre: 'Haunted house',
    title: 'Do Not Disturb',
    cues: [
      'A room in a house',
      'Something you might shout in a panic',
      'A noise you hate',
      'A very ordinary household item',
    ],
    story:
      'Every night at midnight, we hear {2} coming from {0}. Armed with nothing but {3}, we finally open the door. Two thousand ghosts shout “{1}” in perfect unison.',
  },
  {
    genre: 'Reality TV',
    title: 'The Final Couple',
    cues: [
      'An oddly specific competition',
      'A ridiculous prize',
      'A terrible team name',
      'Something you should never do on live TV',
    ],
    story:
      'Competing as “{2}”, we reach the world finals of {0}. Winning means taking home {1}. All we have to do is resist the urge to {3}.',
  },
  {
    genre: 'Detective mystery',
    title: 'The Missing Piece',
    cues: [
      'Something that often goes missing',
      'A suspicious place to hide',
      'An unlikely suspect',
      'An excuse for being somewhere odd',
    ],
    story:
      'It’s 3 am. Someone has stolen {0}. We catch {2} hiding in {1}. The only explanation we get is “{3}”. One of us believes it.',
  },
  {
    genre: 'Time travel',
    title: 'See You Yesterday',
    cues: [
      'A year, past or future',
      'Something you would change about the world',
      'A way to travel',
      'Something you cannot live without',
    ],
    story:
      'We travel to the year {0} by {2}. Our mission is simple. Change {1} and come straight home. One tiny mistake later, we return to a world without {3}.',
  },
  {
    genre: 'Cooking show',
    title: 'Kiss the Cook',
    cues: [
      'A name for our restaurant',
      'An unusual thing to cook with',
      'The last thing you ate',
      'A dramatic three-word review',
    ],
    story:
      'On opening night at {0}, we serve {2} with a generous helping of {1}. The toughest critic in town takes a bite, looks us in the eye and whispers “{3}”.',
  },
  {
    genre: 'Fantasy',
    title: 'A Very Small Curse',
    cues: [
      'A name for a magical kingdom',
      'An embarrassing thing to do in public',
      'A villain’s nickname',
      'A completely useless superpower',
    ],
    story:
      'The kingdom of {0} has fallen under the spell of {2}. Once a day, everyone must {1}. We have until sunset to break the curse using our only power, {3}.',
  },
  {
    genre: 'Disaster movie',
    title: 'The Big One',
    cues: [
      'A city you’d love to visit',
      'An unlikely place to take shelter',
      'Something you wish would fall from the sky',
      'Something to put on a warning sign',
    ],
    story:
      'A storm of {2} is heading straight for {0}. We rush to take cover in {1}. Then the lights come on and we see the sign. “{3}”.',
  },
  {
    genre: 'Road trip',
    title: 'No Way Home',
    cues: [
      'A destination for our dream trip',
      'An object to use as a map',
      'A pet’s name',
      'A very bad piece of travel advice',
    ],
    story:
      'Trying to reach {0} using {1} as a map, we pick up a talking dog called {2}. Its advice? “{3}”. Three borders later we regret listening.',
  },
  {
    genre: 'Spy thriller',
    title: 'Love Under Cover',
    cues: [
      'A secret code name',
      'Something in your pocket or bag',
      'A secret meeting place',
      'A line to say to your secret contact',
    ],
    story:
      'Our contact, Agent {0}, is waiting at {2}. We hand over {1} and deliver the password. “{3}”. Every person in the room stands up.',
  },
  {
    genre: 'Wildlife documentary',
    title: 'Rare Behaviour',
    cues: [
      'An animal that looks friendly',
      'Something you do when nobody’s looking',
      'Somewhere to go on holiday',
      'A silly name for a dance move',
    ],
    story:
      'Deep in {2}, we spot {0} attempting a manoeuvre known as “{3}”. It’s the first time anyone has filmed this species trying to {1}. Then it spots us.',
  },
  {
    genre: 'Musical comedy',
    title: 'Opening Night',
    cues: [
      'A terrible name for a band',
      'Something loud',
      'A place for a live concert',
      'A reason to cancel a date',
    ],
    story:
      'Our band, {0}, sells out {2}. Minutes before the curtain rises, the drummer quits because of {3}. The show goes on with {1} keeping the beat.',
  },
  {
    genre: 'Pirate adventure',
    title: 'X Marks the Spot',
    cues: [
      'A name for our pirate ship',
      'A thing you’d hate to find in a chest',
      'An island name',
      'An unexpected item to dig with',
    ],
    story:
      'We sail aboard the {0} to the island of {2}. After six hours of digging with {3}, we finally open the legendary treasure chest. Inside sits {1}. It blinks.',
  },
  {
    genre: 'Superhero comedy',
    title: 'Out of Office',
    cues: [
      'A name for our superhero duo',
      'An everyday chore',
      'An unusual thing to wear',
      'A minor inconvenience',
    ],
    story:
      'By night, we are {0}. By day, we’re busy with {1}. But when the city is threatened by {3}, we put on {2} and rush to the rescue.',
  },
  {
    genre: 'Sports comeback',
    title: 'Extra Time',
    cues: ['A name for our fan club', 'A strange sport', 'A lucky charm', 'A noise to make in a stadium'],
    story:
      'We retired from {1} ten years ago. Now the final is tied, {0} are chanting “{3}” and we’ve just found {2} in the bottom of our kit bag.',
  },
  {
    genre: 'Courtroom comedy',
    title: 'Exhibit A',
    cues: [
      'Something you’d ban in your house',
      'An unexpected witness',
      'An item of evidence',
      'A two-word excuse',
    ],
    story:
      'We’re on trial for {0}. The judge calls {1} to the stand. Out comes {2}. Our lawyer slides us a note with just two words. “{3}.”',
  },
  {
    genre: 'Period drama',
    title: 'Yours in Haste',
    cues: ['A fancy surname', 'A place to hide a letter', 'A scandalous hobby', 'A flower, in the plural'],
    story:
      'At the ball, Lady {0} slips us a note scented with {3}. By dawn, the whole county knows about our secret love of {2}. Who found the note in {1}?',
  },
  {
    genre: 'Creature feature',
    title: 'It Came from the Drain',
    cues: ['A tiny animal', 'A food that expands', 'A household appliance', 'A smell you love'],
    story:
      'It started with {0} and a bowl of {1}. Now something the size of a bus is chasing us through town. It smells of {3}. All we have is {2}.',
  },
  {
    genre: 'Silent film',
    title: 'Mind the Step',
    cues: ['An object that rolls', 'A tall building', 'Something slippery', 'A short warning'],
    story:
      'At the top of {1}, we drop {0}. Down on the pavement someone spills {2}. A single title card flashes up, just a second too late. “{3}!”',
  },
  {
    genre: 'Mockumentary',
    title: 'Under New Management',
    cues: [
      'A local business',
      'A fancy job title',
      'Something to give away for free',
      'A reason to go on strike',
    ],
    story:
      'Our first act as joint owners of {0} is to name you {1}. By lunch we’ve given away {2} and the staff are on strike over {3}. The cameras keep rolling.',
  },
  {
    genre: 'Wilderness survival',
    title: 'Two Left Boots',
    cues: [
      'A remote place',
      'A survival skill ending in “ing”',
      'Something from a handbag',
      'A ridiculous rescue signal',
    ],
    story:
      'Lost in {0}, we have only {2} and a working knowledge of {1}. On day six we try {3}. A helicopter finally turns round. It wants instructions.',
  },
  {
    genre: 'Body swap',
    title: 'Trading Tuesdays',
    cues: [
      'A job you’d try for a day',
      'An awkward place to wake up',
      'A talent you’d love',
      'A drink to share',
    ],
    story:
      'One sip of {3} and we wake up in each other’s bodies in {1}. I’ve somehow picked up a knack for {2}. You start work as {0} in ten minutes.',
  },
  {
    genre: 'Western',
    title: 'High Tea at Noon',
    cues: [
      'A cowboy nickname',
      'An animal you could ride',
      'A prize worth fighting for',
      'Something you’d find in a café',
    ],
    story:
      'They call me {0}. You ride into town on {1} and challenge me to a duel for {2}. At noon, we each take ten paces and reach for {3}.',
  },
  {
    genre: 'Magical realism',
    title: 'A Pocketful of Rain',
    cues: ['Something you could fit in a pocket', 'A day of the week', 'A feeling', 'A city'],
    story:
      'Every {1}, a shop appears in {3} where you can trade a memory for {0}. We go looking for our first kiss. All the clerk can remember is a feeling of {2}.',
  },
  {
    genre: 'Travel show',
    title: 'Wish You Were Here',
    cues: [
      'A fictional resort name',
      'A thing you’d expect by the pool',
      'A noisy activity',
      'A review in three words',
    ],
    story:
      'Welcome to {0}, home of competitive {2}. Our room has a sea view, a private terrace and {1} in the shower. The last guests left us a warning. “{3}.”',
  },
  {
    genre: 'Dance battle',
    title: 'Left Feet Only',
    cues: [
      'A name for a dance move',
      'A place with a shiny floor',
      'A thing to balance on your head',
      'A style of music',
    ],
    story:
      'The lights go down in {1}. The DJ drops a blast of {3}. We’ve practised the {0} a thousand times, but never with {2} balanced on our heads.',
  },
  {
    genre: 'Wedding farce',
    title: 'With This Thing',
    cues: [
      'Someone you’d invite to a wedding',
      'An odd filling for a cake',
      'A substitute for a ring',
      'A line from a disastrous speech',
    ],
    story:
      'The rings are gone. We’re making do with {2}. The cake is full of {1}. Just as we think we’ve got away with it, {0} taps a glass. “{3}.”',
  },
  {
    genre: 'Office comedy',
    title: 'Reply All',
    cues: [
      'A name for a company',
      'A terrible email subject line',
      'A new staff perk',
      'A place to hide at work',
    ],
    story:
      'All 4,000 employees of {0} just got our email about {2}. The subject line reads “{1}”. We have until the boss finds us in {3} to come up with a plan.',
  },
  {
    genre: 'Train thriller',
    title: 'The Last Carriage',
    cues: [
      'A train station',
      'Something to leave on a seat',
      'A number between 1 and 99',
      'A message in four words',
    ],
    story:
      'Our train left {0} an hour ago. In seat {2} we find {1} and a note in our own handwriting. “{3}.” Outside the window we pass the same tree again.',
  },
  {
    genre: 'Monster romance',
    title: 'Love at First Bite',
    cues: ['A monster', 'A dating app name', 'An ideal first date activity', 'A surprising dealbreaker'],
    story:
      'Our monster dating app, {1}, has its first client. It’s {0}. They’re keen on {2}, love a full moon and will bolt at the first sign of {3}.',
  },
  {
    genre: 'Festival film',
    title: 'Backstage Pass',
    cues: [
      'A festival name',
      'An object to wave in the air',
      'A snack sold from a van',
      'A performer’s stage name',
    ],
    story:
      'We came to {0} for {2}. We leave with a record deal after {3} spots us waving {1} in the crowd and mistakes us for the headline act.',
  },
  {
    genre: 'Medieval contest',
    title: 'Knight on Standby',
    cues: [
      'A knight’s name',
      'An object longer than your arm',
      'A reason to be late',
      'An unlikely royal command',
    ],
    story:
      'Sir {0} is late for the joust because of {2}. Armed with {1}, we offer to ride in his place. The queen leans over the balcony and shouts “{3}!”',
  },
  {
    genre: 'Holiday special',
    title: 'Wrapped in Secret',
    cues: ['A present nobody asked for', 'A place with a chimney', 'A festive treat', 'A silly password'],
    story:
      'We’ve delivered {0} to every door except one. To get inside {1} we must offer the guard {2} and whisper “{3}”. We’ve already eaten half the offering.',
  },
  {
    genre: 'Talent show',
    title: 'The Wild Card',
    cues: [
      'A double act name',
      'An unexpected skill ending in “ing”',
      'A prop that needs two hands',
      'A dramatic compliment',
    ],
    story:
      'Please welcome {0}, the only act brave enough to try {1} with {2}. Two judges hit the buzzer. The third stands up, wipes away a tear and says “{3}”. We’re through to the final.',
  },
];
