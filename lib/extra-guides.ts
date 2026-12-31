import type { Guide } from './discovery';

export const extraGuides = [
  {
    slug: 'games-to-play-over-text',
    title: 'Games for couples to play over text',
    metaTitle: 'Games for couples to play over text',
    description:
      'Send a mystery advert, a suspiciously specific alibi or a one-word picture clue. Try three texting games with messages you can copy and send.',
    intro:
      'Here are three games you can play straight in your usual messages. Each starts with one text and works even if the reply takes all afternoon. The game links are for later, when you’re both free to join a room.',
    hero: 'inside',
    sections: [
      {
        heading: 'Sell me something you can see',
        body: 'Choose an object within reach. Write a terrible advert for it without naming it. Your partner gets three guesses and you owe them another selling point after each miss. Try sending this advert for a mug.',
        prompts: [
          'For sale. One tiny bath with a handle. Usually occupied by a bag. What am I selling?',
          'Clue two. The last tenant left a brown ring.',
          'Final offer. I’ll throw in a biscuit.',
        ],
        picks: [
          {
            id: 'forbidden',
            reason:
              'For a harder version, try giving clues with the three most useful words taken away. See whether the advert trick still works.',
          },
        ],
      },
      {
        heading: 'Find the fake alibi',
        body: 'Think of two true excuses you’ve used for being late. Invent a third and send all three together. Your partner can ask one follow-up about a single excuse before naming the fake. The best bit is explaining the unlikely true one.',
        prompts: [
          'Which excuse did I make up? A seagull stole my lunch, I got locked in a garden centre, or I had to take a tortoise home.',
          'One question before I guess. What were you buying in the garden centre?',
        ],
        picks: [
          {
            id: 'truths',
            reason:
              'Write your own set of three and let the game shuffle the order. Change the theme to odd jobs, kitchen disasters or childhood ambitions.',
          },
        ],
      },
      {
        heading: 'Connect two emoji with one word',
        body: 'Send four emoji and one clue that fits exactly two of them in your mind. Give your partner one guess at the pair. Ask how they got there before giving away your answer. Trade roles for the next message.',
        prompts: [
          '⛺ 🧀 🍕 🗺️ · My clue is “fold”. Which two did I mean?',
          'I meant the map and the slice of pizza. If you picked the tent, you can pack it away next time.',
        ],
        picks: [
          {
            id: 'inside',
            reason:
              'Try a Mini album together. Use a shared memory as the clue to link pictures, then compare the connections you each spotted.',
          },
          {
            id: 'emoji',
            reason:
              'Reverse the puzzle. Pick up to five emoji to explain one phrase and see if your partner can guess it unaided in Free guess mode.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Which game works best if we’re in different time zones?',
        answer:
          'Send the four emoji and the clue before bed. Your partner can reply with their guess and set a fresh puzzle for you to wake up to. Keep the answers in the same message thread.',
      },
      {
        question: 'How do we play without giving away the answer in a notification?',
        answer:
          'Send just the challenge. Wait for a guess before sending any clues or the solution. For the advert, write your own object and keep its name out of the opening message.',
      },
      {
        question: 'Do we need to be online together to use the game links?',
        answer:
          'Yes. The linked games are live rounds for two. To play at different times, use the examples above in your messages instead.',
      },
    ],
  },
  {
    slug: 'facetime-games-for-couples',
    title: 'FaceTime games for couples to play on a video call',
    metaTitle: 'FaceTime games for couples on a video call',
    description:
      'Try a camera trick, swap silly acting challenges or solve a night train mystery together. Choose a FaceTime game for a quick call or an hour-long date.',
    intro:
      'Start your call as usual. For the first two ideas, all you need is a camera and whatever happens to be in the room. For a longer date, open a game in a browser alongside your call. One person creates the room and sends the other an invite.',
    hero: 'show',
    sections: [
      {
        heading: 'Give each other a very close tour',
        body: 'Pick an object and hold it so close to the camera that only a tiny piece is visible. Slowly pull it back. Your partner gets three guesses. Award a bonus point if they can tell you where you got it. A fraying cuff or the sole of a favourite shoe works beautifully.',
        prompts: [
          'Find something that has been on holiday with you.',
          'Find something you meant to replace ages ago.',
          'Find something you’d rescue from a charity shop bag.',
        ],
        picks: [
          {
            id: 'show',
            reason:
              'Choose On a call for two quick finds. Share a hint first and hold up your object only after your partner has guessed.',
          },
        ],
      },
      {
        heading: 'Dub a scene from the other end',
        body: 'One of you mimes a silent five-second scene. The other supplies the dialogue live. Repeat the scene with a different ending, then swap jobs. Play the same character twice to see how much the voice changes the story.',
        prompts: [
          'A weather presenter realises it’s raining chips.',
          'A magician recognises the rabbit in the audience.',
          'A hotel receptionist has to explain why your room is on a boat.',
        ],
        picks: [
          {
            id: 'dare',
            reason:
              'Keep the acting going with a dare you can do in the frame. Either of you can swap the prompt or pass.',
          },
          {
            id: 'movie',
            reason:
              'Combine secret details into three film trailers. Have one person read every line while the other plays all the characters on camera.',
          },
        ],
      },
      {
        heading: 'One Hour Date · sketch, solve and predict',
        body: 'If you have a second screen, put the call there so you can see each other’s reactions. Keep the game screens private for the first and last rounds. In the middle, talk through the train clues and take turns making the final call.',
        picks: [
          {
            id: 'draw',
            reason:
              'Spend about ten minutes sketching. Watch your partner’s face when the four possible answers appear.',
          },
          {
            id: 'express',
            reason:
              'Leave half an hour for eight puzzles. One of you can read out a clue while the other explains what would have to be true for a solution to work.',
          },
          {
            id: 'quiz',
            reason:
              'Finish with 25 predictions each. Before the next question, explain one answer that surprised you and see if your partner can guess the story behind it.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Does Paircade start a FaceTime call?',
        answer:
          'No. Use FaceTime or another video calling app separately. Paircade handles the game and the room invite. The camera activities above work on their own.',
      },
      {
        question: 'What if I can’t see my partner and the game at once?',
        answer:
          'Try the close-up tour and the dubbing game first. For the longer date, keep talking over audio while you play and switch back to video between games.',
      },
    ],
  },
  {
    slug: 'competitive-games-for-couples',
    title: 'Competitive games for couples who love a rematch',
    metaTitle: 'Competitive games for couples to play online',
    description:
      'Set up a best-of-three date, play 12 holes of mini golf or hold a five-event couples cup. Includes scoring ideas, handicaps and a quick tie-break.',
    intro:
      'Agree on the prize before anyone sees the score. The winner could pick Saturday’s breakfast or name the houseplant. Pick one format below, depending on whether you fancy a quick decider or a whole evening of friendly rivalry.',
    hero: 'cup',
    sections: [
      {
        heading: 'Play a best of three in about 16 minutes',
        body: 'Try the Competitive Couple playlist. Count a win as one point and a draw as half each on a slip of paper. Ignore the size of each win so a brilliant first game can’t settle the whole date. Play all three, even if the last one is only for pride.',
        picks: [
          {
            id: 'curl',
            reason:
              'Start on the ice. Do you protect your best stone or nudge your partner out of the centre? Only the final positions after four shots count in each round.',
          },
          {
            id: 'four',
            reason:
              'Switch to a quieter duel. Try to leave two ways to finish a line so your partner can only block one.',
          },
          {
            id: 'dice',
            reason:
              'Finish with Race to 30 in the playlist. Tell your partner how many points you plan to bank this turn, then see if you can resist another roll.',
          },
        ],
      },
      {
        heading: 'Level the odds with a house rule',
        body: 'If one of you plays far more often, give the newer player a small advantage by agreement. Try one of these house rules for a single match. The game keeps its usual score, so choose a restriction you can both see.',
        picks: [
          {
            id: 'putt',
            reason:
              'Over 12 holes, let the beginner ask for a suggested line before any putt. The experienced player has to give their best advice, even on the last hole.',
          },
          {
            id: 'arch',
            reason:
              'Try Coastal sprint. The regular player has to use the double-scoring golden arrow on the first shot at every range, regardless of the wind.',
          },
          {
            id: 'speed',
            reason:
              'Play Secret moves. Give the newer driver a head start by asking the experienced driver to choose Charge for the first turn of every race.',
          },
        ],
      },
      {
        heading: 'Let one game run the tournament',
        body: 'Pick the Mini Cup for two laps of five events. The second lap rewards a comeback, so take a moment between laps to work out where you can steal a point. If the match ends level, play Three shots in Cannon Chaos and give the prize to whoever wins that duel. If you tie again, share it.',
        picks: [
          {
            id: 'cup',
            reason:
              'Take your turns in private and compare the results together. The Championship version stretches the competition to four laps.',
          },
          {
            id: 'cannon',
            reason:
              'Choose Three shots for a short decider. You each get one super blast. Decide whether to use it early or wait until you know how the wind affects the arc.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Which games give us time to chat between moves?',
        answer:
          'Four in a Row and Pocket Curling work well. You can talk through a move as long as you like. Pick the Couples Cup if you enjoy short bursts of timed play.',
      },
      {
        question: 'What can we do if we start taking the score too seriously?',
        answer:
          'Call the contest there and set a shared target. Try to put all four curling stones in the scoring rings by the end of a round. You can still knock each other out by accident.',
      },
    ],
  },
  {
    slug: 'online-board-games-for-two',
    title: 'Online board and card games for two players',
    metaTitle: 'Online board and card games for two players',
    description:
      'Compare eight online board and card games for two. Find a first move in chess, a fast card duel or a game with secret choices to play together.',
    intro:
      'The easiest way to choose a game for two is to ask what you’d like to know about the other player. Do you want to see every move coming, work out what’s in their hand or take a wild guess at what they’re about to do?',
    hero: 'chess',
    sections: [
      {
        heading: 'See the whole board',
        body: 'Both players can study exactly the same position. These are good games for sharing a laptop. If one of you is learning, play the first few turns out loud and give two possible moves before choosing one.',
        picks: [
          {
            id: 'checkers',
            reason:
              'Start with English draughts if you like clear choices. A jump is compulsory. Before moving, check where your piece will land after a second jump.',
          },
          {
            id: 'chess',
            reason:
              'Choose chess for an unhurried match with no clock. Try moving a centre pawn and bringing a knight towards the middle. Check what your partner’s last move threatens each turn.',
          },
          {
            id: 'garden',
            reason:
              'Try a board where you can both benefit from sitting next to each other. Matching a neighbour earns points even if the other gardener planted it. Keep an eye on the third flower in each bed.',
          },
        ],
      },
      {
        heading: 'Read the clues in each other’s hand',
        body: 'An unwanted tile and a discarded card can be useful information. As a little side challenge, try to name one thing your partner needed by the end of each hand. Let them confirm your theory after the score appears.',
        picks: [
          {
            id: 'domino',
            reason:
              'A forced draw tells you your partner couldn’t play on either end. See whether you can leave those same two numbers facing them again.',
          },
          {
            id: 'gin',
            reason:
              'Choose First to 25 for a shorter match. If your partner takes the seven of hearts, think twice about throwing away the six of hearts or another seven.',
          },
        ],
      },
      {
        heading: 'Commit to a choice before you see theirs',
        body: 'These duels are fun when you know each other’s habits. On separate screens, you can watch your partner’s expression change as the choices come out. On one screen, look away during their private turn.',
        picks: [
          {
            id: 'tides',
            reason:
              'A five-minute card bluff. You each have one of every number from one to seven. If you both save your seven for the same island, the treasure rolls over unless it’s the final island.',
          },
          {
            id: 'clash',
            reason:
              'Plan four turns of animal cards at a time. Winning one clearing by a mile can leave the other two undefended, so count the berries before choosing a side.',
          },
          {
            id: 'dice',
            reason:
              'Choose Risk together for a dice break between matches. Pick a secret stopping point, then watch the same rolls unfold. A single one can wipe out the bolder player’s round.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Which board game is easiest to explain in a minute?',
        answer:
          'Start with Checkers. Red goes first. Move diagonally forwards, take a jump when you can and keep jumping with that piece while captures are open. A piece that reaches the far side becomes a king and can move backwards.',
      },
      {
        question: 'Can we play online from different homes?',
        answer:
          'Yes. Choose a game, create a room and send your partner the invite link. For cards, keep your screens separate so you can each look at your hand without giving it away.',
      },
      {
        question: 'Which game should we pick for a ten-minute break?',
        answer:
          'Try First to 25 in Gin Rummy if you know the rules, or play Treasure Tides and leave time for a rematch. Allow a little longer for a close finish. Neither game ends on a timer.',
      },
    ],
  },
  {
    slug: 'games-for-couples-when-bored',
    title: 'Games for couples when you’re bored and can’t decide',
    metaTitle: 'Games for couples when you’re bored',
    description:
      'Try a quick way to pick a game when you’re both bored. Race on a track, look after a dragon or play a three-game date that ends with teamwork.',
    intro:
      'Each hold up one finger for a quiet game, two for a challenge or three for a bit of both. If the numbers match, go straight to that section. If they differ, use the number neither of you picked. You each get one veto.',
    hero: 'pet',
    sections: [
      {
        heading: 'One finger · something gentle to do together',
        body: 'Put a snack between you or stay on the call while you settle in. Choose one small shared aim for the next ten minutes. The sillier the aim, the less it matters if you miss the score you wanted.',
        prompts: [
          'What would our pet dragon be banned from doing in the kitchen?',
          'What should we call a juice bar that only opens at midnight?',
        ],
        picks: [
          {
            id: 'pet',
            reason:
              'Choose Short visit to care for a dragon for four days in the game. Pick an outing and take turns making sure your tiny guest is ready for it.',
          },
          {
            id: 'fruit',
            reason:
              'Try Mini harvest and decide where to build a pair of matching fruits. If the board gets crowded, tell each other before using your one chance each to trade fruit.',
          },
        ],
      },
      {
        heading: 'Two fingers · a proper challenge',
        body: 'Let one person choose the game and the other set a personal challenge. Try to clear two lines at once, finish a race with fuel to spare or make a museum set without digging up any dust. Compare your proudest moves at the end.',
        picks: [
          {
            id: 'blocks',
            reason:
              'Pick Half board if you like instant consequences. Clearing a line sends a rock to the other board, where a clever placement can turn it into part of a new line.',
          },
          {
            id: 'speed',
            reason:
              'Race three tracks in Secret moves. Try to predict when your partner will switch lanes. If you both land on the same gold bolt, you both get the boost.',
          },
          {
            id: 'dig',
            reason:
              'Choose Fossil sprint. Every dig leaves a fresh choice for your partner, so look below the tempting skull before you lift it.',
          },
        ],
      },
      {
        heading: 'Three fingers · Rivals to Allies in about 35 minutes',
        body: 'Start on opposite sides of a football goal and finish on the same team. The winner of the shootout gets to choose a theme for the word game. For the last challenge, let the other person talk through the first puzzle.',
        picks: [
          {
            id: 'penalty',
            reason:
              'Watch where your partner keeps diving. For a slower kick, even the right column can be enough to make a save.',
          },
          {
            id: 'balloon',
            reason:
              'Use the theme to invent a phrase the other person could recognise, like a café you always mispronounce. Add a clue that only they would get.',
          },
          {
            id: 'sweep',
            reason:
              'Clear the minefields together. One of you can count the tiles touching a number while the other checks which neighbours have already been flagged.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'What if we’ve only got a few minutes?',
        answer:
          'Pick Mini harvest in Fruit Fusion for about six minutes. If you have even less time, answer the two questions in the first section and see who can come up with a worse name for the juice bar.',
      },
      {
        question: 'Can we keep playing after a playlist ends?',
        answer:
          'Yes. You can go back to the games in your room. Give the person who used their veto the first pick next time.',
      },
    ],
  },
  {
    slug: 'indoor-date-night-ideas',
    title: 'Indoor date night ideas for two at home',
    metaTitle: 'Indoor date night ideas for couples at home',
    description:
      'Turn your living room into a design studio, a tiny golf course or a date night auction. Three indoor dates for couples using things you already own.',
    intro:
      'Choose a spot in the house you don’t normally use for a date. A kitchen table makes a good studio and a stretch of carpet makes an excellent putting green. Each plan starts away from the screen and has a game for when you sit down together.',
    hero: 'house',
    sections: [
      {
        heading: 'The ten-minute room makeover',
        body: 'Choose a corner and give yourselves five minutes each to redesign it using just three things from elsewhere in the house. Take a before photo. At the end, agree on one thing you want to keep there, even if it’s the cushion from the other room.',
        prompts: [
          'Make a reading nook for someone who keeps falling asleep on page four.',
          'Set up a tiny hotel lobby with a place to leave an umbrella.',
          'Build a breakfast spot with the best view in the house.',
        ],
        picks: [
          {
            id: 'house',
            reason:
              'Choose Free design to discover which furniture your partner would actually pick. For a bigger challenge, try furnishing ten rooms with a shared budget in Colour briefs.',
          },
          {
            id: 'future',
            reason:
              'Write a postcard from your home a year from now. Compare where you imagined that cushion would end up, then jump ahead to years five and ten.',
          },
        ],
      },
      {
        heading: 'A living room sports club',
        body: 'Roll a pair of socks towards a small basket lying on its side on the carpet. Mark a starting line with a book and give yourselves three rolls each. Move the basket behind a chair leg for the final. The winner chooses the next sport.',
        picks: [
          {
            id: 'putt',
            reason:
              'Carry on over 12 miniature golf holes. Aim for a gentle finish because a fast ball can roll straight over the cup.',
          },
          {
            id: 'pong',
            reason:
              'Switch to a virtual table with a breeze. Choose Three cups and make a prediction together about how far the first throw will drift.',
          },
        ],
      },
      {
        heading: 'Bid for the next date',
        body: 'Write three dates on scraps of paper. Try a blind biscuit tasting, a backwards dinner with pudding first and a living room photo booth. Each take seven counters, secretly divide them between the ideas and reveal together. Try the date with the highest combined bid next week.',
        picks: [
          {
            id: 'auction',
            reason:
              'For a competitive twist, use Classic auction to bid on video dates and predict each other’s favourites. A big bid and a genuine favourite can be different choices.',
          },
          {
            id: 'bingo',
            reason:
              'Prefer a longer list? Look for lines on your date cards and try to predict the next stamp. Pick one idea you can do indoors before you pack up.',
          },
          {
            id: 'bucket',
            reason:
              'If choosing in front of each other is hard, pick privately from 30 ideas. Only the dates you both fancy appear on the shared list.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Can we do these dates without buying supplies?',
        answer:
          'Yes. Reuse what you have for the makeover and the putting game. For the auction, write three numbers that add to seven on your phone instead of using counters.',
      },
      {
        question: 'What works in a shared flat with very little space?',
        answer:
          'Try a tabletop makeover. Use a lamp, a book and something you’d normally keep in a drawer. Follow it with Free design in Dream House and compare your choices quietly on one screen.',
      },
      {
        question: 'How could we adapt this for a video date?',
        answer:
          'Give each other a room brief, turn your cameras away for five minutes and do a simultaneous reveal. For the auction, send your three bids at the same time in a message.',
      },
    ],
  },
  {
    slug: 'creative-virtual-date-ideas',
    title: 'Creative virtual date ideas for couples who love making things',
    metaTitle: 'Creative virtual date ideas for couples',
    description:
      'Invent a pixel pet, write a comic or swap letters from a fictional town. Three creative dates you can make together on a video call, with prompts.',
    intro:
      'Pick a setting for tonight and make three things that belong there. Try a seaside town where the tide brings in lost property, a museum open only at midnight or a station with a platform for yesterday. You can do the whole date on a call with paper and pens, or use the games below.',
    hero: 'comic',
    sections: [
      {
        heading: 'Design the local mascot',
        body: 'Agree on one feature, like an enormous scarf. Draw a head and a pair of arms while your partner draws the legs and feet. Keep the drawings hidden until you can hold them up to the camera together. For a digital version, play the Creative Date playlist. Give the finished creature a job before you start the story.',
        picks: [
          {
            id: 'pixel',
            reason:
              'Use the join guides to line up your halves. Save the creature you like best, even if its scarf has somehow turned into a tail.',
          },
          {
            id: 'story',
            reason:
              'Make your mascot the main character. Start on the day it gets the sack and work each surprise word into the next line.',
          },
          {
            id: 'colour',
            reason:
              'Name each mystery shade after a detail from the story. Can your partner mix the exact colour of a furious lighthouse keeper?',
          },
        ],
      },
      {
        heading: 'Write the front page of the local paper',
        body: 'One of you invents a headline. The other plays a witness who saw it all. Ask three questions, then have the witness write a correction to the published story. Use that correction as the opening line of a comic.',
        prompts: [
          '“Seafront closed after 800 left shoes wash ashore.” Where are the right ones?',
          '“Museum guard caught teaching skeletons to dance.” Who asked for the first lesson?',
          '“Yesterday’s train arrives early tomorrow.” Which ticket will get us home?',
        ],
        picks: [
          {
            id: 'comic',
            reason:
              'Choose a setting and let the two cats tell the story. Guess the expression behind each line before replying. Save the eight-panel comic in Memories.',
          },
          {
            id: 'draw',
            reason:
              'Illustrate a few mystery objects together. After each reveal, invent a reason that object would be front-page news in your town.',
          },
        ],
      },
      {
        heading: 'Write home before you leave',
        body: 'Take two minutes to write a postcard from the trip. Include a bad souvenir, one apology and a detail you genuinely noticed about your partner tonight. Read the messages aloud and keep the best sentence as the title of your next date.',
        prompts: [
          'I’ve brought you something from the gift shop. Please keep it away from water.',
          'Sorry about what I said to the mayor. I thought the chain meant it was fancy dress.',
        ],
        picks: [
          {
            id: 'letters',
            reason:
              'Invent an occasion such as “Open when you need to escape for five minutes”. Address a letter from your imaginary town and leave another place to explore.',
          },
          {
            id: 'notes',
            reason:
              'End with a real compliment. Think of a tiny detail from the date when you finish the same sentence in secret.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Can we do a creative date if neither of us draws?',
        answer:
          'Start with the headline and witness interview. One person can dictate the whole story while the other writes it up. For the comic, you choose expressions and write the lines.',
      },
      {
        question: 'How do we keep what we make?',
        answer:
          'Download the pixel art after the reveal, copy the finished story in the original Story Swap mode and save the comic to Memories. Keep using the same browser to find saved memories again.',
      },
    ],
  },
  {
    slug: 'games-for-new-couples',
    title: 'Games for new couples who are still getting to know each other',
    metaTitle: 'Games for new couples on early dates',
    description:
      'Get to know someone through small choices, funny guesses and stories from home. Try gentle games for early dates, with easy ways to change the subject.',
    intro:
      'A shared history helps with some couples quizzes. These games work when you’ve only just learnt how the other person takes their tea. Take turns guessing, offer your own answer first and agree that either of you can change the subject without explaining why.',
    hero: 'scale',
    sections: [
      {
        heading: 'Start with the Getting Closer playlist',
        body: 'Compare your answers to a dilemma, find out what you each mean by words like “fancy” and show each other something from your day. Leave space between rounds for an unexpected story. One good follow-up is “When did you last do that?”',
        picks: [
          {
            id: 'rather',
            reason:
              'After you both choose, ask which detail would change the answer. A rainy forecast can turn an enthusiastic camper into a very committed hotel guest.',
          },
          {
            id: 'scale',
            reason:
              'Give an example for a secret number. Does a picnic with linen napkins count as extravagant? Explain the guess when the number appears.',
          },
          {
            id: 'show',
            reason:
              'Share the story behind an everyday object. If you’d rather leave your camera off, type a description or pick something you remember.',
          },
        ],
      },
      {
        heading: 'Swap predictions about small things',
        body: 'Choose one of the lists below. Each rank the four treats from best to worst and guess the other person’s top choice before revealing your lists. Whoever picked the most surprising favourite gets to explain how they’d spend a perfect hour with it.',
        prompts: [
          'A bookshop voucher, a late checkout, a table by the window or a lift home in the rain?',
          'A still-warm loaf, a bunch of tulips, a fresh notebook or a ticket to a tiny gig?',
        ],
        picks: [
          {
            id: 'rank',
            reason:
              'Predict all four places in a fresh ranking. Look for a shared last place as well as a favourite. It might save you planning exactly the wrong second date.',
          },
          {
            id: 'flags',
            reason:
              'Try a few fictional dating habits. Ask when a beige quirk could be a green flag, and keep the discussion about the example on the card.',
          },
        ],
      },
      {
        heading: 'Leave with a small invitation',
        body: 'Finish one of these sentences separately and compare. If both of you want another date, choose one detail from each answer. A person who wants a walk and someone who loves a bakery could meet for a pastry and a wander.',
        prompts: [
          'A place I’ve walked past a hundred times but never been inside is…',
          'If I had a free Sunday morning, I’d probably start with…',
          'One thing I’d happily be a complete beginner at is…',
        ],
        picks: [
          {
            id: 'finish',
            reason:
              'Write six endings independently, then reveal them in pairs. Pick a favourite line to keep the conversation going.',
          },
          {
            id: 'date',
            reason:
              'For another video call, make five secret choices together. Read the plan back and check that the result sounds good to both of you.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'What if we barely know each other yet?',
        answer:
          'Start with Would You Rather. You’re choosing between two possibilities for yourself. You can play a whole round without knowing a single fact about the other person.',
      },
      {
        question: 'How do we avoid turning the date into an interview?',
        answer:
          'Take one question each and tell a short story before asking for a reply. If you get talking, leave the next card for another time. You can also switch to a drawing game to give the questions a rest.',
      },
    ],
  },
  {
    slug: 'two-player-browser-games',
    title: 'Two-player browser games you can play without a download',
    metaTitle: 'Two-player browser games with no download',
    description:
      'Play two-player games in a web browser on a laptop or phone. Choose a shared puzzle, a turn-based adventure or an arcade night on separate screens.',
    intro:
      'Pick one screen or two before you choose a game. A shared screen suits a puzzle you can both point at. Two devices give you space to hide a fleet, type a guess or keep a secret word to yourself. The games run in your browser without a separate app installation.',
    hero: 'pool',
    sections: [
      {
        heading: 'One screen · take turns on a shared board',
        body: 'Choose Play on one device, enter both names and put the screen where you can both reach it. For the first move, say what you’re trying to do before you touch anything. It’s an easy way to learn the controls together.',
        picks: [
          {
            id: 'gems',
            reason:
              'Choose Quick swaps for eight moves each. A big cascade can leave a double-scoring gem lined up beautifully for the other player.',
          },
          {
            id: 'scoop',
            reason:
              'Take turns timing a drop onto the same cone. In Wobbly scoops, a perfect landing gives your partner a wider target on the next go.',
          },
          {
            id: 'island',
            reason:
              'Set aside about 25 minutes for a shared adventure. One of you chooses a route and the other decides what to do there. Swap jobs each day and keep enough food for supper.',
          },
        ],
      },
      {
        heading: 'Two screens · Arcade Night in about 42 minutes',
        body: 'Open the playlist, create a room and send your partner the invite link. If you’re sitting together, they can choose Join room and enter the eight-character code. Keep both screens facing their players so the clues stay secret.',
        picks: [
          {
            id: 'sprint',
            reason:
              'Draw with a finger or a mouse. Your partner has 75 seconds to guess and can type several ideas while the picture takes shape.',
          },
          {
            id: 'pool',
            reason:
              'Tap or drag to aim. Check where the dotted line sends the first colour and lower the power if the white ball is heading towards a pocket.',
          },
          {
            id: 'fleet',
            reason:
              'Hide three boats each. Use a sonar scan to count hidden pieces in a patch, then decide where to fire. Keep a scan in reserve for the final small boat.',
          },
        ],
      },
      {
        heading: 'A phone and a laptop · take the pressure off typing',
        body: 'If one person has a keyboard and the other has a phone, try a turn-based game with taps on both sides. Each player can make a choice at their own pace. You’ll still need to be in the room together.',
        picks: [
          {
            id: 'mystery',
            reason:
              'Ask about a trait and watch the impossible cats disappear. One careful question can be worth more than a risky early guess.',
          },
          {
            id: 'four',
            reason:
              'Tap a column to drop a disc. The same seven columns are available to each player regardless of screen size.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Do both players need the same browser or device?',
        answer:
          'No. One player can open the game on a laptop and the other on a phone. Use the same room link or code so you join each other.',
      },
      {
        question: 'Do we need to install a video calling app to play?',
        answer:
          'No. You can play with the game screen alone. Use the room chat if you want to discuss a move, or start a separate call if you prefer to talk.',
      },
      {
        question: 'What if I close my tab during an online game?',
        answer:
          'Reopen the invite in the same browser first. If the room is still active and you need help returning, join with the room code and ask your partner to approve your return.',
      },
    ],
  },
  {
    slug: 'five-minute-games-for-couples',
    title: 'Five-minute games for couples with a little time to spare',
    metaTitle: 'Five-minute games for couples',
    description:
      'Try three games you can stop after five minutes or pick a short browser round for two. Includes a word race, a tiny tournament and a shared challenge.',
    intro:
      'If the bus is due in five minutes, play one of the timed challenges below. Each has a clear stopping point. If you have a bit more leeway, the linked games have short modes with estimated playing times. Allow a little extra for setting up a room.',
    hero: 'hoops',
    sections: [
      {
        heading: 'Minute by minute · the alphabet picnic',
        body: 'Set a five-minute timer. In minute one, pick a letter and a place. In minute two, write three things you’d bring that start with the letter. Spend minute three comparing lists. In minute four, invent one use for your partner’s strangest item. In minute five, pick the best idea.',
        prompts: [
          'Try P on a pier. Would you bring a pineapple, a parasol or a penguin?',
          'Try B at a bus stop. How would a beach ball make the wait better?',
        ],
        picks: [
          {
            id: 'words',
            reason:
              'Choose One race for a 90-second grid. You play at the same time online or take a private 90-second turn each on one device.',
          },
          {
            id: 'sync',
            reason:
              'For a five-minute change of pace, try to think of the same word. Take a moment after each miss to explain which detail sent you in different directions.',
          },
        ],
      },
      {
        heading: 'Five throws each · the kitchen table cup',
        body: 'Put an empty bowl at the far end of a table. Roll a scrap of paper into a ball. Take five throws each from the same spot, scoring one for a basket. Give yourselves one minute to set up, three to play and one to clear up. If time runs out, compare only the turns you both took.',
        picks: [
          {
            id: 'hoops',
            reason:
              'Try Four shots for about four minutes. Take the direct shot for two points or risk a longer bounce off the wall for three.',
          },
          {
            id: 'pong',
            reason:
              'Choose Three cups for about four minutes. You have up to six throws each and the same breeze, so learn from the other person’s miss.',
          },
        ],
      },
      {
        heading: 'Five clues · a mystery in the room',
        body: 'One person secretly chooses a visible object. Give a clue at the start of each 30-second slot. Your partner gets one guess per clue. Award five points for a first-clue win, then four, three, two, one or zero for a miss. Swap roles after two and a half minutes. Try this set for a fridge magnet.',
        prompts: [
          'I came home from a trip.',
          'I’m smaller than a playing card.',
          'I spend most of my time in the kitchen.',
          'I sometimes hold up a shopping list.',
          'I stick to the outside of something cold.',
        ],
        picks: [
          {
            id: 'mystery',
            reason:
              'Play Single case for about five minutes. Spot the secret cat by ruling out suspects one trait at a time.',
          },
          {
            id: 'scoop',
            reason:
              'If you’ve already spent two minutes setting up, try a three-minute team challenge. See if you can balance eight scoops on a cone together.',
          },
        ],
      },
    ],
    faq: [
      {
        question: 'Do I need to finish a full game to play for five minutes?',
        answer:
          'The three activities above end when your timer goes off. The browser links are separate games with their own finishing rules. Use the shorter mode on the game page if there’s a choice.',
      },
      {
        question: 'Which quick game can we play over a call without any props?',
        answer:
          'Try the alphabet picnic. Keep your three items in your head or type them as an unsent message. Say them on the call when the second minute ends.',
      },
    ],
  },
] as const satisfies readonly Guide[];
