import { fresh } from './rotation';
import { check, normalise } from './common';
import type { Match, Stroke } from './games';

export const sprintGame = {
  id: 'sprint',
  title: 'Sketch Sprint',
  category: 'Creative',
  min: 15,
  rounds: 10,
  rules:
    'Pick a secret word or write your own. Draw without letters or numbers while your partner types as many guesses as they like. You have 75 seconds. A letter appears every 25 seconds. Earn 2, 3 or 4 stars together, plus one for solving before the first hint. On one device, keep the choices private, then share the screen as soon as you pick. Swap roles every round.',
} as const;
export const seconds = 75;
export const wordSets = [
  'apple banana pear umbrella pencil pizza donut cake taco egg strawberry toast sandwich carrot popcorn lemon grapes burger watermelon mushroom cheese broccoli croissant ice_cream hot_dog coffee teapot bowl bottle lollipop chocolate avocado cherry coconut cookie pineapple pancakes sushi milkshake fries cupcake butterfly turtle snail mouse sheep whale dolphin penguin spider fish duck snake bunny cat dog shark octopus jellyfish elephant chicken owl lion giraffe frog bear pig fox monkey panda bat bee bird hedgehog crab sun rainbow snowman moon star cloud mountain river tree volcano palm_tree flower cactus island boat rocket house tent castle car bus train plane bike balloon kite phone heart ring crown sock watch book key chair bed guitar camera sunglasses shoe sock_puppet',
  'birthday_cake roller_skates paper_plane treasure_map fire_engine windmill lighthouse campfire water_slide hot_air_balloon snow_globe teddy_bear bubble_bath rubber_duck sandcastle goldfish swimming_pool tennis_racket parachute suitcase roller_coaster traffic_lights air_guitar scarecrow jelly_beans wedding_ring laptop milk_carton alarm_clock wishbone chest_of_drawers shooting_star table_tennis rainbow_cake postbox wind_chimes sleeping_bag waterfall steam_train ferry submarine bowling_pin motorbike toothpaste headphones microphone paintbrush chessboard mermaid pirate astronaut flamingo seahorse kangaroo skunk peacock koala chameleon raccoon mosquito gorilla lobster otter dragon dinosaur robot unicorn wizard superhero vampire ghost alien vending_machine trampoline hammock disco_ball dreamcatcher necklace treadmill light_bulb blender skyscraper skateboard spaceship helicopter wheelbarrow crocodile birthday_present doughnut_box hot_chocolate toothbrush binoculars fountain firework mountain_bike playing_cards snowflake igloo detective chef jigsaw_puzzle camp_site cinema bandage fingerprint sunflower',
  'love_at_first_sight first_date breakfast_in_bed bad_hair_day food_fight pillow_fight long_distance double_date slow_dance surprise_party walking_the_dog movie_night picnic_basket singing_in_the_shower falling_in_love first_kiss heart_of_gold cold_feet broken_heart couch_potato happy_tears lost_luggage butterflies_in_my_stomach red_carpet full_moon message_in_a_bottle getting_married throwing_a_party hiding_under_the_bed building_a_snowman thunderstorm sunrise rooftop_garden dog_walker falling_asleep time_machine haunted_house pot_of_gold busy_bee flying_pig bookworm two_left_feet raining_cats_and_dogs making_a_wish baking_a_cake blind_date flying_a_kite blanket_fort hide_and_seek piggyback_ride bowling_alley ice_skating road_trip ghost_train treasure_hunt secret_handshake dancing_in_the_rain swimming_with_sharks midnight_snack water_balloon voice_note moon_landing beach_holiday sleeping_lion running_late sunburn group_selfie ice_cream_van circus_tent talking_parrot magic_carpet science_experiment banana_split starfish mirror_selfie candlelit_dinner roller_disco haunted_castle snowball_fight chocolate_fountain underwater_camera jet_lag walking_on_the_moon car_wash fish_and_chips dog_show mountain_climbing hot_spring cherry_blossom wishing_well magic_trick costume_party fruit_salad bouncy_castle human_pyramid popcorn_machine',
].map((set) => set.split(' ').map((x) => x.replaceAll('_', ' ')));
const words = wordSets.flat();
export function sprintOrder(prior: number[]) {
  let base = 0;
  const choices = wordSets.map((set) => {
    const all = set.map((_, i) => i + base);
    base += set.length;
    return fresh(all,sprintGame.rounds,prior);
  });
  return Array.from({ length: sprintGame.rounds }, (_, i) => choices.map((c) => c[i])).flat();
}
type Guess = { text: string; near: boolean };
export type SprintState = {
  end: number;
  server: number;
  reward: number;
  frame: number;
  guesses: Guess[];
  tries: number;
  mask: string;
  hints: number;
  log: {
    word: string;
    artist: number;
    time: number;
    tries: number;
    gain: number;
    outcome: 'solved' | 'skipped' | 'expired';
  }[];
};
export type SprintMove = { type: 'sprint'; round: number } & (
  | { action: 'pick'; index: number }
  | { action: 'custom'; word: string }
  | { action: 'ink'; frame: number; lines: Stroke[] }
  | { action: 'guess'; text: string }
  | { action: 'skip' | 'timeout' }
);
export function prepareSprint(m: Match) {
  m.turn = (m.round + m.starter) % 2;
  m.options = m.order.slice(3 * m.round, 3 * m.round + 3).map((i) => words[i]);
  m.target = '';
  m.sprint = {
    end: 0,
    server: 0,
    frame: 0,
    reward: 0,
    guesses: [],
    tries: 0,
    mask: '',
    hints: 0,
    log: m.sprint?.log ?? [],
  };
}
export function hintStage(end: number, now: number) {
  return !end || end - now > 50000 ? 0 : end - now > 25000 ? 1 : 2;
}
export function letterClue(word: string, hints: number) {
  const letters = [...word],
    ids = letters.map((t, i) => (/[a-z0-9]/i.test(t) ? i : -1)).filter((i) => i >= 0);
  const visible = [ids[0], ids[Math.floor(ids.length * 0.61)]].slice(
    0,
    Math.min(hints, Math.max(0, ids.length - 1)),
  );
  return letters.map((t, i) => (!ids.includes(i) || visible.includes(i) ? t : '_')).join('');
}
export function hideSprint(m: Match, seat: number, now: number) {
  if (m.revealed) return;
  const s = m.sprint!;
  const hints = hintStage(s.end, now);
  m.sprint = { ...s, server: s.end ? now : 0, hints, mask: letterClue(m.target, hints) };
  if (seat !== m.turn) {
    m.target = '';
    m.options = [];
  }
}
const clean = (s: string) =>
  normalise(s.trim())
    .replaceAll('colour', 'color')
    .replaceAll('doughnut', 'donut')
    .replaceAll('aeroplane', 'airplane');
function almost(a: string, b: string) {
  if (a.length < 3 || b.length < 3 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return almost(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}
export const maxInk = 16000;
function getInk(lines: Stroke[]) {
  check(Array.isArray(lines) && lines.length <= 180, 'Try undoing a stroke.');
  let total = 0;
  return lines.map((line) => {
    check(
      line &&
        Number.isInteger(line.ink) &&
        line.ink >= 0 &&
        line.ink <= 7 &&
        [3, 7, 15, 24].includes(line.size),
    );
    const points = line.points;
    check(Array.isArray(points) && points.length >= 4 && points.length % 2 === 0);
    total += points.length;
    check(
      total <= maxInk && points.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i % 2 ? 300 : 480)),
    );
    return { ink: line.ink, size: line.size, points: points.slice() };
  });
}
export function moveSprint(m: Match, seat: number, v: SprintMove, now: number) {
  const s = m.sprint!;
  check(s && !m.finished && !m.revealed && v.round === m.round);
  const artist = seat === m.turn;
  if (!s.end) {
    check(artist);
    if (v.action === 'pick') {
      check(Number.isInteger(v.index) && v.index >= 0 && v.index < 3);
      m.target = m.options[v.index];
      s.reward = v.index + 2;
    } else {
      check(v.action === 'custom' && typeof v.word === 'string' && v.word.length <= 24);
      const word = v.word.trim().replace(/ +/g, ' ');
      check(
        /^[a-z0-9][a-z0-9' -]*[a-z0-9]$/i.test(word) && clean(word).length >= 3,
        'Use 3–24 letters or numbers.',
      );
      m.target = word.toLowerCase();
      s.reward = 3;
    }
    s.end = now + seconds * 1000;
    m.options = [];
    return;
  }
  function finish(outcome: SprintState['log'][number]['outcome']) {
    m.correct = outcome === 'solved';
    const time = Math.min(seconds, Math.max(0, Math.floor((now - (s.end - seconds * 1000)) / 1000)));
    const gain = m.correct ? s.reward + Number(time < 25) : 0;
    s.log.push({ artist: m.turn, word: m.target, tries: s.tries, time, gain, outcome });
    m.score += gain;
    if (m.correct) m.points[1 - m.turn]++;
    m.revealed = true;
  }
  if (now >= s.end) return finish('expired');
  if (v.action === 'ink') {
    check(artist && Number.isSafeInteger(v.frame) && v.frame === s.frame + 1);
    m.sketch = getInk(v.lines);
    s.frame = v.frame;
    return;
  }
  if (v.action === 'skip') {
    check(artist);
    return finish('skipped');
  }
  check(v.action === 'guess' && !artist && typeof v.text === 'string' && v.text.length <= 48);
  const text = v.text.trim(),
    answer = clean(text),
    target = clean(m.target);
  check(answer.length > 0, 'Try a word.');
  const correct = answer === target;
  s.tries++;
  s.guesses = [...s.guesses.slice(-5), { text, near: !correct && almost(answer, target) }];
  if (correct) return finish('solved');
}
