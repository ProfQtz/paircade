import { freshIndices } from './rotation';
import type { Match } from './games';
import { check } from './common';

export const worldGame = {
  id: 'world',
  title: 'Lost Together',
  category: 'Classics',
  min: 20,
  rounds: 8,
  rules:
    'Explore eight mystery postcards and drop your pins in secret. Look for landmarks or open the free clue. Tap the world map to place a pin, then zoom in to refine it. Each guess earns up to 1,000 points based on distance. Within 25 km is a perfect hit. Highest total wins.',
} as const;

export type Pin = { lat: number; lon: number };
export type Place = Pin & { name: string; scene: string; hint: string; date: string };
const place = (name: string, lat: number, lon: number, scene: string, hint: string, date: string): Place => ({
  name,
  lat,
  lon,
  scene,
  hint,
  date,
});

// The coordinates mark the subject of each illustration, rather than the visitor's viewpoint.
export const places = [
  place(
    'Paris, France',
    48.858,
    2.294,
    'An iron lattice tower above an autumn riverbank.',
    'The Seine flows under those bridges.',
    'Pack a riverside picnic. What goes in the basket?',
  ),
  place(
    'Sydney, Australia',
    -33.857,
    151.215,
    'White sails next to a great steel arch.',
    'Ferries to Manly leave from the quay nearby.',
    'Pick one together. A harbour ferry or a night at the opera?',
  ),
  place(
    'Giza, Egypt',
    29.979,
    31.134,
    'Three stone pyramids in the golden desert.',
    'The Great Sphinx guards this plateau.',
    'Would you go at dawn or wait for sunset?',
  ),
  place(
    'Rio de Janeiro, Brazil',
    -22.949,
    -43.157,
    'A cable car approaches a rounded mountain above a bay.',
    'The summit is called Sugarloaf.',
    'Pick a companion for the cable car. A camera or a guitar?',
  ),
  place(
    'New York, USA',
    40.689,
    -74.045,
    'A green statue holds up a torch across from a city skyline.',
    'The island is a short ferry ride from Manhattan.',
    'Choose your midnight snack after a Broadway show.',
  ),
  place(
    'Kyoto, Japan',
    34.998,
    135.779,
    'A timber pagoda framed by cherry blossom.',
    'This ancient capital is home to the Gion district.',
    'Spring blossom or autumn leaves for our visit?',
  ),
  place(
    'Edinburgh, Scotland',
    55.949,
    -3.201,
    'A castle rises above gardens on a steep volcanic rock.',
    'Follow the Royal Mile from the castle to Holyrood.',
    'Where would we go after a walk up Calton Hill?',
  ),
  place(
    'Venice, Italy',
    45.438,
    12.336,
    'Gondolas and striped poles beside a marble arch.',
    'Look for the Rialto Bridge over the Grand Canal.',
    'Share a gelato. Which two flavours go in the cone?',
  ),
  place(
    'Petra, Jordan',
    30.322,
    35.451,
    'A monumental doorway carved into rose-red cliffs.',
    'A narrow path called the Siq leads to the Treasury.',
    'Would you follow a guide or explore at your own pace?',
  ),
  place(
    'Cape Town, South Africa',
    -33.963,
    18.41,
    'Fishing boats beneath a broad flat mountain.',
    'The mountain above the waterfront is named after a piece of furniture.',
    'Hike up Table Mountain or take the cable car?',
  ),
  place(
    'San Francisco, USA',
    37.82,
    -122.478,
    'An orange suspension bridge emerges from coastal fog.',
    'This bridge spans the Golden Gate.',
    'Choose a date. Cycle the bridge or ride a cable car?',
  ),
  place(
    'Singapore',
    1.284,
    103.86,
    'A ship-shaped rooftop spans three towers beside a luminous bay.',
    'The Merlion watches over this island city.',
    'See the lights from the bay or from the rooftop?',
  ),
  place(
    'London, England',
    51.501,
    -0.125,
    'A red double-decker bus on a bridge by a clock tower.',
    'The clock bell is nicknamed Big Ben.',
    'Pick a rainy-day museum for us.',
  ),
  place(
    'Machu Picchu, Peru',
    -13.163,
    -72.545,
    'A llama overlooks stone terraces high in the cloud forest.',
    'These Inca ruins lie northwest of Cusco.',
    'Would you take the scenic train or trek for days?',
  ),
  place(
    'Agra, India',
    27.175,
    78.042,
    'A white marble dome reflected in a long pool.',
    'This monument to love sits beside the Yamuna River.',
    'What would you put in a garden made for us?',
  ),
  place(
    'Chefchaouen, Morocco',
    35.168,
    -5.264,
    'Blue steps, clay pots and a sleepy alley cat.',
    'They call this town in the Rif Mountains the Blue Pearl.',
    'What colour would you paint our street?',
  ),
  place(
    'Kinderdijk, Netherlands',
    51.884,
    4.639,
    'Historic windmills line a canal in the evening light.',
    'These windmills stand near Rotterdam.',
    'Would we rent two bikes or try a tandem?',
  ),
  place(
    'Toronto, Canada',
    43.642,
    -79.387,
    'A needle-like tower and a domed stadium across a lake.',
    'The CN Tower overlooks Lake Ontario.',
    'Watch the sunset from the islands or the tower?',
  ),
  place(
    'Santorini, Greece',
    36.462,
    25.376,
    'Blue domes on whitewashed terraces above the sea.',
    'This island is part of the Cyclades.',
    'Design our perfect sunset dinner.',
  ),
  place(
    'Istanbul, Türkiye',
    41.008,
    28.98,
    'A waterfront skyline of domes, minarets and seagulls.',
    'Ferries cross the Bosphorus between two continents.',
    'Which side would you stay on, Europe or Asia?',
  ),
  place(
    'Chichén Itzá, Mexico',
    20.683,
    -88.569,
    'A stepped stone pyramid surrounded by dense jungle.',
    'This Maya city is on the Yucatán Peninsula.',
    'What would you want to ask a local guide?',
  ),
  place(
    'Dubai, UAE',
    25.197,
    55.274,
    'A tapering glass spire towers over fountains.',
    'You are looking at the Burj Khalifa.',
    'A desert picnic or a rooftop restaurant?',
  ),
  place(
    'Mutianyu, China',
    40.432,
    116.57,
    'A wall links square watchtowers along a mountain ridge.',
    'This section of the Great Wall lies northeast of Beijing.',
    'Which of us would take more photos on the walk?',
  ),
  place(
    'Reykjavík, Iceland',
    64.142,
    -21.927,
    'A tall stepped church rises among colourful roofs under the aurora.',
    'Hot springs and a language descended from Old Norse.',
    'How long would you stay up to see the northern lights?',
  ),
];

export const worldOrder = (prior: number[], n: number) =>
  freshIndices(places.length,n,prior);
export function km(a: Pin, b: Pin) {
  const r = Math.PI / 180;
  const t =
    Math.sin(((a.lat - b.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((a.lon - b.lon) * r) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(Math.min(1, t))));
}
export const pinPoints = (distance: number) =>
  Math.round(1000 * Math.exp(-Math.max(distance - 25, 0) / 2350));
type Trip = { name: string; image: number; distances: number[]; scores: number[]; goal: Pin; date: string };
export type WorldState = { image: number; scene: string; hint: string; pins: (Pin | null)[]; log: Trip[] };
export type WorldMove = { type: 'world'; round: number; pin: Pin };
export function prepareWorld(m: Match) {
  const image = m.order[m.round];
  const { scene, hint } = places[image];
  m.turn = (m.starter + m.round) % 2;
  m.world = { image, scene, hint, pins: [null, null], log: m.world?.log ?? [] };
}
export function hideWorld(m: Match, seat: number) {
  const s = m.world!;
  if (!m.revealed && !m.finished) m.world = { ...s, pins: s.pins.map((p, i) => (i === seat ? p : null)) };
}
export function moveWorld(m: Match, seat: number, v: WorldMove, local: boolean) {
  const s = m.world!;
  check(!m.finished && !m.revealed && v.round === m.round && !s.pins[seat] && (!local || m.turn === seat));
  const p = v.pin;
  check(
    p &&
      Number.isFinite(p.lat) &&
      Number.isFinite(p.lon) &&
      p.lat >= -60 &&
      p.lat <= 84 &&
      Math.abs(p.lon) <= 180,
    'Place a pin on the map.',
  );
  s.pins[seat] = { lat: p.lat, lon: p.lon };
  if (!s.pins[1 - seat]) {
    m.turn = 1 - seat;
    return;
  }
  const { name, lat, lon, date } = places[s.image];
  const distances = s.pins.map((p) => km(p!, { lat, lon }));
  const scores = distances.map(pinPoints);
  s.log.push({ name, image: s.image, distances, scores, goal: { lat, lon }, date });
  m.points = m.points.map((n, i) => n + scores[i]);
  m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  m.revealed = true;
}
