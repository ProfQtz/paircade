import { cannonGame } from './cannon';
import { ginGame } from './gin';
import { bowlingGame } from './bowling';
import { blocksGame } from './blocks';
import { hoopsGame } from './hoops';
import { wordsGame } from './words';
import { fruitGame } from './fruit';
import { mysteryGame } from './mystery';
import { gemsGame } from './gems';
import { pongGame } from './pong';
import { insideGame } from './inside';
import { worldGame } from './world';
import type { GameId, Match } from './games';
import type { Lineup } from './night';

type Edition = {
  name: string;
  classic: string;
  min: number;
  rounds: number;
  full: number;
  hook: string;
  rules: string;
};
export const editions: Partial<Record<GameId, Edition>> = {
  world: {
    name: 'City break',
    classic: 'World tour',
    min: 5,
    rounds: 3,
    full: 8,
    hook: 'Pin three mystery destinations. Reveal how far apart your guesses landed.',
    rules: worldGame.rules.replace('eight mystery', 'three mystery'),
  },
  inside: {
    name: 'Mini album',
    classic: 'Scrapbook',
    min: 9,
    rounds: 4,
    full: 8,
    hook: 'Connect your secret pictures with one clue and let your partner find the link.',
    rules: insideGame.rules.replace('eight scrapbook', 'four scrapbook'),
  },
  pong: {
    name: 'Three cups',
    classic: 'Six cups',
    min: 4,
    rounds: 1,
    full: 1,
    hook: 'Flick a ball into three cups before the breeze changes. You get six throws each.',
    rules: pongGame.rules.replace('six cups', 'three cups').replace('twelve throws', 'six throws'),
  },
  gems: {
    name: 'Quick swaps',
    classic: 'Full board',
    min: 5,
    rounds: 1,
    full: 1,
    hook: 'Share a board for eight swaps each. Set off cascades or steal the best move.',
    rules: gemsGame.rules.replace('16 swaps', '8 swaps'),
  },
  mystery: {
    name: 'Single case',
    classic: 'Best of three',
    min: 5,
    rounds: 1,
    full: 1,
    hook: 'One case. Deduce the secret cat before your partner finds yours.',
    rules: mysteryGame.rules.replace('Win two cases', 'Win one case'),
  },
  fruit: {
    name: 'Mini harvest',
    classic: 'Full harvest',
    min: 6,
    rounds: 1,
    full: 1,
    hook: 'Share 24 drops. Merge fruit in the golden lane to double your juice.',
    rules: fruitGame.rules.replace('54 drops', '24 drops'),
  },
  words: {
    name: 'One race',
    classic: 'Four races',
    min: 3,
    rounds: 1,
    full: 4,
    hook: 'Find as many words as you can in 90 seconds. Words your partner missed earn a bonus.',
    rules: wordsGame.rules.replace('on four grids for 90 seconds each', 'on one grid for 90 seconds'),
  },
  hoops: {
    name: 'Four shots',
    classic: 'Eight shots',
    min: 4,
    rounds: 4,
    full: 8,
    hook: 'One moving hoop, four shots each. Do you risk a bank shot for a third point?',
    rules: hoopsGame.rules.replace('eight rounds', 'four rounds'),
  },
  blocks: {
    name: 'Half board',
    classic: 'Full battle',
    min: 7,
    rounds: 1,
    full: 1,
    hook: 'Fit twelve shapes each. Clear a line to send a rock to the other board.',
    rules: blocksGame.rules.replace('24 placements', '12 placements'),
  },
  bowling: {
    name: 'Three frames',
    classic: 'Ten frames',
    min: 6,
    rounds: 3,
    full: 10,
    hook: 'Play three frames with spin, strikes and bonus rolls in the last frame.',
    rules: bowlingGame.rules.replace('ten frames', 'three frames'),
  },
  gin: {
    name: 'First to 25',
    classic: 'First to 100',
    min: 10,
    rounds: 1,
    full: 1,
    hook: 'Build runs and sets, then knock before your partner goes gin.',
    rules: ginGame.rules.replace('100 points', '25 points'),
  },
  cannon: {
    name: 'Three shots',
    classic: 'Six shots',
    min: 5,
    rounds: 1,
    full: 1,
    hook: 'Three shots each and one super blast. Read the wind and reshape the hills.',
    rules: cannonGame.rules.replace('six shots', 'three shots'),
  },
  trail: {
    name: 'Mini trek',
    classic: 'Full journey',
    min: 9,
    rounds: 4,
    full: 12,
    hook: 'Four trails, two cats. Open gates for each other and collect all 12 stars.',
    rules:
      'Guide both cats home on four trails. Take one step or wait while your partner moves. Stand on a pad to open the matching gate. Help each other collect the two bonus stars before reaching both cottages. A hint shows you the best way forward.',
  },
  cup: {
    name: 'Mini Cup',
    classic: 'Championship',
    min: 10,
    rounds: 10,
    full: 20,
    hook: 'Five events, two laps. Turn a loss into a win on lap two for a bonus point.',
    rules:
      'Play five events each across two laps. Have a go in private, then compare your results. A win earns two points and a tie earns one each. Win an event you lost in the first lap for an extra comeback point. Highest total wins.',
  },
  arch: {
    name: 'Coastal sprint',
    classic: 'Full tour',
    min: 12,
    rounds: 4,
    full: 8,
    hook: 'Four ranges, one golden arrow each per range. Do you save it for a better wind?',
    rules:
      'Take three shots each on four ranges. Each pair shares the same wind. Aim higher at long distances and into the wind. The dotted line shows half the drift and drop. Rings score 10, 8, 6, 4 or 2. Your golden arrow doubles one shot per range and fires automatically on the last shot if unused.',
  },
  auction: {
    name: 'Winning bids',
    classic: 'Classic auction',
    min: 12,
    rounds: 6,
    full: 12,
    hook: 'Win more bids to put your favourite idea on your six-date shortlist.',
    rules:
      'Split seven coins between three dates, choose your favourite and predict your partner’s. Each high bid scores two points. Matching non-zero bids earn one each. Predict correctly for two more. Win more of the three bids and your favourite goes on your list. If you tie, the star breaks it.',
  },
  dive: {
    name: 'Expedition',
    classic: 'Full voyage',
    min: 11,
    rounds: 3,
    full: 8,
    hook: 'Choose your next reef together as you pilot one submarine through three dives.',
    rules:
      'Take turns moving the submarine. Find the creature, collect up to two pearls and return to the buoy before your air runs out. After a dive, one of you rules out a reef and the other picks where to go. Swap roles next time.',
  },
  emoji: {
    name: 'Free guess',
    classic: 'Four choices',
    min: 5,
    rounds: 6,
    full: 6,
    hook: 'Read your partner’s emoji clue for double points, or ask for four choices.',
    rules:
      'Take turns describing a phrase with up to five emoji. Guess the phrase unaided for two points. A miss or a request for a hint reveals four choices for one point. Aim for 12 points together across six rounds.',
  },
  speed: {
    name: 'Secret moves',
    classic: 'Full circuit',
    min: 10,
    rounds: 3,
    full: 8,
    hook: 'Pick a lane and gear in secret. Watch both cars move together across three tracks.',
    rules:
      'Race three tracks. Both drivers choose a lane and gear in secret. Charge moves two and adds a can. Drift moves three and skips cones. Nitro moves five and costs one can. Win a race for two points or draw for one each. Switching lanes costs one space unless you drift. Your moves resolve together. Hit the same gold bolt and you both gain two spaces.',
  },
  bingo: {
    name: 'One card',
    classic: 'Both cards',
    min: 12,
    rounds: 12,
    full: 24,
    hook: 'Play one 12-turn card, then try the other setting in a rematch.',
    rules:
      'Pick a date and predict your partner’s pick for one point. If only one player guesses correctly, their pick gets stamped on both cards. Otherwise the alternating star decides. Complete a row, column or diagonal for three points. After twelve turns, choose the next card to play in the other setting.',
  },
  pet: {
    name: 'Short visit',
    classic: 'Two weeks',
    min: 9,
    rounds: 4,
    full: 14,
    hook: 'Spend four days with your dragon and save it for your next date on this device.',
    rules:
      'Raise a little dragon together for four days. Watch its needs, choose treats and take turns caring for it. Aim for ten hearts. Save the dragon on this device after a visit to bring it along next time.',
  },
  show: {
    name: 'On a call',
    classic: 'Collection',
    min: 3,
    rounds: 2,
    full: 5,
    hook: 'Two quick finds. Show an object on your call or type a clue to reveal together.',
    rules:
      'Each find something nearby or think of an object you remember. On a call, pick a hint if you like and try to guess each other’s object before showing it. You can also type your find in secret. When both are ready, reveal the objects and answer the follow-up together. No camera access needed.',
  },
  dig: {
    name: 'Fossil sprint',
    classic: 'Full dig',
    min: 12,
    rounds: 3,
    full: 6,
    hook: 'Three sites to explore. Dig deep or leave an irresistible find for your partner.',
    rules:
      'Take eight turns each at three sites. Pick the top tile, exposing the next find for your partner. Fossils score two points or four for the favourite. A skull, egg and claw earn six extra. Mystery rocks score six or zero. Once per site, brush to double a find or drill to claim a buried tile.',
  },
  house: {
    name: 'Free design',
    classic: 'Colour briefs',
    min: 12,
    rounds: 10,
    full: 10,
    hook: 'Decorate ten rooms your way. Earn hearts for predicting your partner’s taste.',
    rules:
      'Choose your favourite piece and predict which one your partner wants for the other half of the room. Reveal the two real choices together. Each correct prediction earns a heart. Swap roles each room. Save your finished home.',
  },
  dice: {
    name: 'Risk together',
    classic: 'Race to 30',
    min: 3,
    rounds: 3,
    full: 1,
    hook: 'Both bet on the same dice. How far will you push your luck before a one appears?',
    rules:
      'Secretly choose how many rolls to risk, from one to six. Both of you face the same dice. Score the rolls up to your chosen limit, unless a one wipes out your round. Highest total after three rounds wins.',
  },
  story: {
    name: 'Plot twists',
    classic: 'Long story',
    min: 4,
    rounds: 4,
    full: 8,
    hook: 'Write four lines together. While one of you writes, the other picks a surprise word.',
    rules:
      'Take turns adding a line that includes the highlighted word. While your partner writes, choose the word for the next line. If nobody picks, the story deals a word automatically. Use a suggestion or write your own ending. Save the story to read it again.',
  },
  dots: {
    name: 'Quick boxes',
    classic: 'Full board',
    min: 3,
    rounds: 1,
    full: 1,
    hook: 'A 3×3 board with six lines already drawn. Set up a chain or steal one.',
    rules:
      'Take turns adding a line between two dots. Six lines are already in place. Complete a box to claim it and play again. One line can win two boxes. Most of the nine boxes wins.',
  },
  scoop: {
    name: 'Wobbly scoops',
    classic: 'Classic stack',
    min: 3,
    rounds: 1,
    full: 1,
    hook: 'Stack eight scoops of different shapes. A perfect drop makes your partner’s job easier.',
    rules:
      'Take turns dropping scoops onto your sundae. Watch the landing area as each new shape shifts the target. A perfect landing gives your partner a wider catch. Stack eight before you lose three lives.',
  },
};

// Missing flags identify original games and rooms created before the new modes.
export function roundCount(m: Pick<Match, 'id' | 'quick'>, original?: number) {
  const mode = editions[m.id];
  return mode ? (m.quick ? mode.rounds : mode.full) : (original ?? 1);
}
export function useEdition(id: GameId, quick?: boolean) {
  return quick === true && !!editions[id];
}
export function playlistEdition(list: Lineup, id: GameId) {
  return useEdition(id, list.quick) && !(list.id === 'rivals' && id === 'dice');
}
export function variantInfo<T extends { id: GameId; min: number; rounds: number; rules: string }>(
  game: T,
  quick?: boolean,
) {
  const mode = quick && editions[game.id];
  return mode ? { ...game, min: mode.min, rounds: mode.rounds, rules: mode.rules } : game;
}
