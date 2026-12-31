import { isUs, usGames, type UsState, type UsSetup } from './us-info';
import { usOrder, prepareUs, moveUs, hideUs } from './just-us';
import { freshIndices, fresh, cardIds, remember, shown, type Recent } from './rotation';
import { getPack } from './packs';
import { playlistEdition, roundCount, useEdition } from './length';
import { isEnding, record, validateList, type Lineup, type Night, type Tally, type Proposal } from './night';
import { check, shuffled, normalise } from './common';
import { hasVisibleInk } from './sketch';
export { check, GameError } from './common';
import {
  extraGames,
  extraOrder,
  prepareExtra,
  extraMove,
  hideExtra,
  isExtra,
  placeEdge,
  type Hunt,
} from './extras';
import { rather, likely, know, sync, draw } from './prompts';

import {
  partyGames,
  isParty,
  partyOrder,
  prepareParty,
  partyMove,
  hideParty,
  type PartyState,
  type PartyMove,
} from './party';
import {
  arcadeGames,
  isArcade,
  arcadeOrder,
  prepareArcade,
  arcadeMove,
  hideArcade,
  type ArcadeState,
  type ArcadeMove,
} from './arcade';
import {
  expressGame,
  prepareExpress,
  moveExpress,
  hideExpress,
  type ExpressMove,
  type ExpressState,
} from './express';
import {
  gardenGame,
  prepareGarden,
  moveGarden,
  hideGarden,
  type GardenMove,
  type GardenState,
} from './garden';
import {
  islandGame,
  prepareIsland,
  moveIsland,
  hideIsland,
  type IslandMove,
  type IslandState,
} from './island';
import { quizGame, prepareQuiz, quizOrder, answerQuiz, type QuizState } from './quiz';

import { diveGame, prepareDive, moveDive, hideDive, type DiveMove, type DiveState } from './dive';
import {
  signalsGame,
  prepareSignals,
  moveSignals,
  hideSignals,
  type SignalsMove,
  type SignalsState,
} from './signals';
import { archGame, prepareArch, moveArch, hideArch, type ArchMove, type ArchState } from './arch';
import { bingoGame, prepareBingo, answerBingo, bingoOrder, type BingoState } from './bingo';
import { manorGame, prepareManor, moveManor, hideManor, type ManorMove, type ManorState } from './manor';
import { speedGame, prepareSpeed, moveSpeed, hideSpeed, type SpeedMove, type SpeedState } from './speed';
import { comicGame, prepareComic, comicOrder, answerComic, type ComicState } from './comic';
import { clashGame, prepareClash, answerClash, hideClash, type ClashState } from './clash';
import { petGame, preparePet, movePet, hidePet, type PetMove, type PetState } from './pet';
import { digGame, prepareDig, moveDig, hideDig, type DigMove, type DigState } from './dig';
import { trailGame, prepareTrail, moveTrail, hideTrail, type TrailMove, type TrailState } from './trail';
import { auctionGame, prepareAuction, auctionOrder, answerAuction, type AuctionState } from './auction';
import { puttGame, preparePutt, movePutt, hidePutt, type PuttMove, type PuttState } from './putt';
import { cafeGame, prepareCafe, moveCafe, hideCafe, type CafeMove, type CafeState } from './cafe';
import {
  answerHouse,
  houseGame,
  houseOrder,
  prepareHouse,
  moveHouse,
  hideHouse,
  type HouseMove,
  type HouseState,
} from './house';
import { cupGame, prepareCup, cupOrder, answerCup, type CupState } from './cup';
import {
  sprintGame,
  prepareSprint,
  moveSprint,
  hideSprint,
  sprintOrder,
  type SprintMove,
  type SprintState,
} from './sprint';
import { poolGame, preparePool, movePool, type PoolMove, type PoolState } from './pool';
import { chessGame, prepareChess, moveChess, type ChessMove, type ChessState } from './chess';
import { fleetGame, prepareFleet, moveFleet, hideFleet, type FleetMove, type FleetState } from './fleet';
import {
  eightsGame,
  prepareEights,
  moveEights,
  hideEights,
  type EightsMove,
  type EightsState,
} from './eights';
import { dartsGame, prepareDarts, moveDarts, type DartsMove, type DartsState } from './darts';
import { rushGame, prepareRush, moveRush, hideRush, rushOrder, type RushMove, type RushState } from './rush';
import {
  checkersGame,
  prepareCheckers,
  moveCheckers,
  type CheckersMove,
  type CheckersState,
} from './checkers';
import {
  penaltyGame,
  preparePenalty,
  movePenalty,
  hidePenalty,
  type PenaltyState,
  type PenaltyMove,
} from './penalty';
import {
  balloonOrder,
  balloonGame,
  prepareBalloon,
  moveBalloon,
  hideBalloon,
  type BalloonState,
  type BalloonMove,
} from './balloon';
import {
  dominoGame,
  prepareDomino,
  moveDomino,
  hideDomino,
  type DominoState,
  type DominoMove,
} from './domino';
import { sweepGame, prepareSweep, moveSweep, hideSweep, type SweepState, type SweepMove } from './sweep';
import {
  worldOrder,
  worldGame,
  prepareWorld,
  moveWorld,
  hideWorld,
  type WorldState,
  type WorldMove,
} from './world';
import {
  insideGame,
  stickers,
  prepareInside,
  moveInside,
  hideInside,
  type InsideState,
  type InsideMove,
} from './inside';
import { pongGame, preparePong, movePong, hidePong, type PongState, type PongMove } from './pong';
import { gemsGame, prepareGems, moveGems, hideGems, type GemsState, type GemsMove } from './gems';
import {
  mysteryGame,
  prepareMystery,
  moveMystery,
  hideMystery,
  type MysteryState,
  type MysteryMove,
} from './mystery';
import { fruitGame, prepareFruit, moveFruit, hideFruit, type FruitState, type FruitMove } from './fruit';
import {
  wordsOrder,
  wordsGame,
  prepareWords,
  moveWords,
  hideWords,
  type WordsState,
  type WordsMove,
} from './words';
import { hoopsGame, prepareHoops, moveHoops, hideHoops, type HoopsState, type HoopsMove } from './hoops';
import {
  blocksGame,
  prepareBlocks,
  moveBlocks,
  hideBlocks,
  type BlocksState,
  type BlocksMove,
} from './blocks';
import {
  bowlingGame,
  prepareBowling,
  moveBowling,
  hideBowling,
  type BowlingState,
  type BowlingMove,
} from './bowling';
import { ginGame, prepareGin, moveGin, hideGin, type GinState, type GinMove } from './gin';
import {
  cannonGame,
  prepareCannon,
  moveCannon,
  hideCannon,
  type CannonState,
  type CannonMove,
} from './cannon';
export const games = [
  ...usGames,
  worldGame,
  insideGame,
  pongGame,
  gemsGame,
  mysteryGame,
  fruitGame,
  wordsGame,
  hoopsGame,
  blocksGame,
  bowlingGame,
  ginGame,
  cannonGame,
  penaltyGame,
  balloonGame,
  dominoGame,
  sweepGame,
  eightsGame,
  dartsGame,
  rushGame,
  checkersGame,

  sprintGame,
  poolGame,
  chessGame,
  fleetGame,

  diveGame,
  signalsGame,
  archGame,
  bingoGame,
  manorGame,
  speedGame,
  comicGame,
  clashGame,
  petGame,
  digGame,
  trailGame,
  auctionGame,
  puttGame,
  cafeGame,
  houseGame,
  cupGame,
  expressGame,
  gardenGame,
  islandGame,
  quizGame,
  ...arcadeGames,
  ...partyGames,
  ...extraGames,
  {
    id: 'rather',
    title: 'Would You Rather',
    category: 'Questions',
    min: 5,
    rounds: 8,
    rules:
      'Pick between two tricky options in secret. Reveal your answers together and see how often you agree.',
  },
  {
    id: 'draw',
    title: 'Draw & Guess',
    category: 'Creative',
    min: 10,
    rounds: 6,
    rules:
      'Take turns sketching a secret prompt. Your partner picks what you drew from four options. Get as many right together as you can.',
  },
  {
    id: 'four',
    title: 'Four in a Row',
    category: 'Classics',
    min: 5,
    rounds: 1,
    rules:
      'Take turns dropping a disc into a column. Connect four of your colour horizontally, vertically or diagonally to win.',
  },
  {
    id: 'likely',
    title: 'Who’s More Likely?',
    category: 'Questions',
    min: 5,
    rounds: 8,
    rules:
      'Read each scenario and secretly pick who fits it best. You get a point together every time you vote for the same person.',
  },
  {
    id: 'sync',
    title: 'Mind Meld',
    category: 'Creative',
    min: 5,
    rounds: 8,
    rules:
      'Type the first thing that comes to mind. Match your partner’s word to score. If you said the same thing differently, you can count it as a match.',
  },
  {
    id: 'know',
    title: 'Do You Know Me?',
    category: 'Questions',
    min: 10,
    rounds: 8,
    rules:
      'On your turn, answer a question about yourself while your partner predicts your choice. Swap roles each round and build a score together.',
  },
  {
    id: 'tic',
    title: 'Tic Tac Toe',
    category: 'Classics',
    min: 2,
    rounds: 1,
    rules:
      'Take turns placing hearts and crosses. Make a line of three across, down or diagonally before your partner does.',
  },
  {
    id: 'memory',
    title: 'Memory Match',
    category: 'Classics',
    min: 5,
    rounds: 1,
    rules:
      'Flip two cards on your turn. Keep each matching pair and play again. If they differ, your partner goes next. Most pairs wins.',
  },
] as const;
export type GameId = (typeof games)[number]['id'];
export const info = (id: GameId) => games.find((g) => g.id === id)!;
export const validId = (v: unknown): v is GameId => games.some((g) => g.id === v);
export const inks = ['#302345', '#f3447e', '#ff943d', '#ffcb32', '#19af85', '#4680ed', '#854bdd', '#ffffff'];
export const memoryRevealMs = 1700;
export type Stroke = { ink: number; size: number; points: number[] };
export type Player = { name: string; avatar: number };
export type Match = ArcadeState &
  PartyState & {
    id: GameId;
    quick?: boolean;
    stage?: number;
    world?: WorldState;
    inside?: InsideState;
    pong?: PongState;
    gems?: GemsState;
    mystery?: MysteryState;
    fruit?: FruitState;
    words?: WordsState;
    hoops?: HoopsState;
    blocks?: BlocksState;
    bowling?: BowlingState;
    gin?: GinState;
    cannon?: CannonState;
    penalty?: PenaltyState;
    balloon?: BalloonState;
    domino?: DominoState;
    sweep?: SweepState;
    eights?: EightsState;
    darts?: DartsState;
    rush?: RushState;
    checkers?: CheckersState;
    sprint?: SprintState;
    pool?: PoolState;
    chess?: ChessState;
    fleet?: FleetState;
    dive?: DiveState;
    signals?: SignalsState;
    arch?: ArchState;
    bingo?: BingoState;
    manor?: ManorState;
    speed?: SpeedState;
    comic?: ComicState;
    clash?: ClashState;
    pet?: PetState;
    dig?: DigState;
    trail?: TrailState;
    auction?: AuctionState;
    putt?: PuttState;
    cafe?: CafeState;
    house?: HouseState;
    cup?: CupState;
    express?: ExpressState;
    garden?: GardenState;
    island?: IslandState;
    quiz?: QuizState;
    key: string;
    ready: number;
    gameNumber: number;
    suggestMatch?: number;
    hintRevisions?: number[];
    starter: number;
    round: number;
    order: number[];
    us?: UsState;
    played?: number[];
    storyChoices?: number[];
    pack?: string;
    turn: number;
    board: number[];
    win: number[];
    winner: number;
    open: number[];
    until: number;
    missedPair?: { id: string; faces: [number, number][] };
    points: number[];
    answers: (string | null)[];
    score: number;
    correct: boolean;
    revealed: boolean;
    prompt: string;
    options: string[];
    target: string;
    sketch: Stroke[];
    history: string[];
    clue: string;
    boxes: number[];
    hunt?: Hunt;
    finished: boolean;
  };
export type Room = {
  recent?: Recent;
  pack?: string;
  code: string;
  players: Player[];
  selected: GameId | null;
  quick?: boolean;
  match: Match | null;
  chat: { by: number; text: string }[];
  chatCount: number;
  revision: number;
  night?: Night;
  tally?: Tally;
  proposal?: Proposal;
};
export type Session = Room & { seat: number; version: number; request?: { id: string; expires: number } };
export type Move =
  | UsSetup
  | WorldMove
  | InsideMove
  | PongMove
  | GemsMove
  | MysteryMove
  | FruitMove
  | WordsMove
  | HoopsMove
  | BlocksMove
  | BowlingMove
  | GinMove
  | CannonMove
  | PenaltyMove
  | BalloonMove
  | DominoMove
  | SweepMove
  | EightsMove
  | DartsMove
  | RushMove
  | CheckersMove
  | SprintMove
  | PoolMove
  | ChessMove
  | FleetMove
  | DiveMove
  | SignalsMove
  | ArchMove
  | ManorMove
  | SpeedMove
  | PetMove
  | DigMove
  | TrailMove
  | PuttMove
  | CafeMove
  | HouseMove
  | ExpressMove
  | GardenMove
  | IslandMove
  | ArcadeMove
  | PartyMove
  | { type: 'start'; id: GameId; quick?: boolean; pack?: string }
  | { type: 'playlist'; list: Lineup }
  | { type: 'advance' }
  | { type: 'endNotes' }
  | { type: 'endPlan' }
  | { type: 'decline' }
  | { type: 'lobby' }
  | { type: 'again' }
  | { type: 'chat'; text: string }
  | { type: 'answer'; answer: string; step?: number }
  | { type: 'clue'; items: string[] }
  | { type: 'write'; line: string }
  | { type: 'twist'; word: string }
  | { type: 'play'; cell: number }
  | { type: 'next' }
  | { type: 'count' }
  | { type: 'draw'; lines: Stroke[] };

export function cleanName(v: unknown) {
  check(typeof v === 'string', 'Please enter a name.');
  return v
    .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '')
    .trim()
    .slice(0, 20);
}
export function makePlayer(name: unknown, avatar: unknown, seat: number) {
  const p = {
    name: cleanName(name) || 'Player ' + (seat + 1),
    avatar:
      typeof avatar === 'number' && Number.isInteger(avatar) && avatar >= 0 && avatar < 6 ? avatar : seat,
  };
  return p;
}
export function makeRoom(
  code: string,
  players: Player[],
  selected: GameId | null,
  quick = false,
  recent: Recent = {},
  requestedPack?: string,
): Room {
  const pack = selected ? getPack(selected, requestedPack)?.name : undefined;
  return {
    recent,
    ...(pack ? { pack } : {}),
    code,
    players,
    selected,
    quick: !!selected && useEdition(selected, quick),
    match: selected && players.length === 2 ? newMatch(selected, 0, [], quick, recent, pack) : null,
    chat: [],
    chatCount: 0,
    revision: 0,
  };
}
const decks = { rather, likely, know, sync, draw, four: [], tic: [], memory: [] };
function matchOrder(id: GameId, prior: number[], quick: boolean, pack?: string) {
  const rounds = roundCount({ id, quick }, info(id).rounds);
  const theme = getPack(id, pack);
  if (theme) return fresh(theme.cards, rounds, prior);
  if (id === 'inside') return freshIndices(stickers.length, rounds * 9, prior);
  if (isUs(id)) return usOrder(id, prior);
  if (id === 'world') return worldOrder(prior, rounds);
  if (id === 'words') return wordsOrder(prior, rounds);
  if (
    id === 'pong' ||
    id === 'gems' ||
    id === 'mystery' ||
    id === 'fruit' ||
    id === 'hoops' ||
    id === 'blocks' ||
    id === 'bowling' ||
    id === 'gin' ||
    id === 'cannon'
  )
    return [];
  if (id === 'balloon') return balloonOrder(prior);
  if (id === 'penalty' || id === 'domino' || id === 'sweep') return [];
  if (id === 'rush') return rushOrder(prior);
  if (id === 'eights' || id === 'darts' || id === 'checkers') return [];
  if (id === 'sprint') return sprintOrder(prior);
  if (id === 'pool' || id === 'fleet' || id === 'chess') return [];
  if (id === 'bingo') return bingoOrder(prior);
  if (id === 'comic') return comicOrder(prior);
  if (id === 'auction') return auctionOrder(prior);
  if (id === 'house') return houseOrder(prior);
  if (id === 'cup') return cupOrder(prior);
  if (id === 'quiz') return quizOrder(prior);
  if (
    id === 'dive' ||
    id === 'signals' ||
    id === 'arch' ||
    id === 'manor' ||
    id === 'speed' ||
    id === 'clash' ||
    id === 'pet' ||
    id === 'dig' ||
    id === 'trail' ||
    id === 'putt' ||
    id === 'cafe' ||
    id === 'express' ||
    id === 'island' ||
    id === 'garden'
  )
    return [];
  if (isArcade(id)) return arcadeOrder(id, rounds, prior);
  if (isParty(id)) return partyOrder(id, rounds, prior);
  if (isExtra(id)) return extraOrder(id, rounds, prior);
  return freshIndices(decks[id].length, rounds, prior);
}
export function newMatch(
  id: GameId,
  starter = 0,
  prior: number[] = [],
  quick = false,
  recent: Recent = {},
  requestedPack?: string,
): Match {
  check(validId(id), 'Choose a game first.');
  quick = useEdition(id, quick);
  const pack = getPack(id, requestedPack)?.name;
  const order = matchOrder(id, recent[id] ?? cardIds(id, prior), quick, pack);
  const values = shuffled(Array.from({ length: 8 }, (_, i) => i));
  const m: Match = {
    id,
    quick,
    key: crypto.randomUUID(),
    ready: -1,
    gameNumber: 1,
    ...(pack ? { pack } : {}),
    starter,
    round: 0,
    order,
    turn: starter,
    board:
      id === 'memory'
        ? shuffled([...values, ...values])
        : Array(id === 'four' ? 42 : id === 'tic' ? 9 : 0).fill(-1),
    win: [],
    winner: -1,
    open: [],
    until: 0,
    points: [0, 0],
    answers: [null, null],
    score: 0,
    correct: false,
    revealed: false,
    prompt: '',
    options: [],
    target: '',
    sketch: [],
    history: [],
    clue: '',
    boxes: [],
    finished: false,
  };
  prepare(m, recent[id]);
  return m;
}
function prepare(m: Match, prior?: number[]) {
  // The shorter trail route favours cooperative puzzles with fewer forced waits.
  if (m.quick && m.id === 'trail') {
    const choices = [[0, 2], [1, 3, 4], [6], [5, 9, 10, 11]][m.round];
    m.stage = choices[Math.floor(Math.random() * choices.length)];
  } else if (m.quick && (m.id === 'arch' || m.id === 'dig')) {
    const span = info(m.id).rounds / roundCount(m);
    m.stage = m.round * span + Math.floor(Math.random() * span);
  }
  m.answers = [null, null];
  m.correct = false;
  m.revealed = false;
  m.sketch = [];
  if (isUs(m.id)) return prepareUs(m, m.id);
  if (m.id === 'world') return prepareWorld(m);
  if (m.id === 'inside') return prepareInside(m);
  if (m.id === 'pong') return preparePong(m);
  if (m.id === 'gems') return prepareGems(m);
  if (m.id === 'mystery') return prepareMystery(m);
  if (m.id === 'fruit') return prepareFruit(m);
  if (m.id === 'words') return prepareWords(m);
  if (m.id === 'hoops') return prepareHoops(m);
  if (m.id === 'blocks') return prepareBlocks(m);
  if (m.id === 'bowling') return prepareBowling(m);
  if (m.id === 'gin') return prepareGin(m);
  if (m.id === 'cannon') return prepareCannon(m);
  if (m.id === 'penalty') return preparePenalty(m);
  if (m.id === 'balloon') return prepareBalloon(m);
  if (m.id === 'domino') return prepareDomino(m);
  if (m.id === 'sweep') return prepareSweep(m);
  if (m.id === 'eights') return prepareEights(m);
  if (m.id === 'darts') return prepareDarts(m);
  if (m.id === 'rush') return prepareRush(m);
  if (m.id === 'checkers') return prepareCheckers(m);
  if (m.id === 'sprint') return prepareSprint(m);
  if (m.id === 'pool') return preparePool(m);
  if (m.id === 'chess') return prepareChess(m);
  if (m.id === 'fleet') return prepareFleet(m);
  if (m.id === 'dive') return prepareDive(m);
  if (m.id === 'signals') return prepareSignals(m);
  if (m.id === 'arch') return prepareArch(m);
  if (m.id === 'bingo') return prepareBingo(m);
  if (m.id === 'manor') return prepareManor(m);
  if (m.id === 'speed') return prepareSpeed(m);
  if (m.id === 'comic') return prepareComic(m);
  if (m.id === 'clash') return prepareClash(m);
  if (m.id === 'pet') return preparePet(m);
  if (m.id === 'dig') return prepareDig(m);
  if (m.id === 'trail') return prepareTrail(m);
  if (m.id === 'auction') return prepareAuction(m);
  if (m.id === 'putt') return preparePutt(m);
  if (m.id === 'cafe') return prepareCafe(m);
  if (m.id === 'house') return prepareHouse(m);
  if (m.id === 'cup') return prepareCup(m);
  if (m.id === 'express') return prepareExpress(m);
  if (m.id === 'garden') return prepareGarden(m);
  if (m.id === 'island') return prepareIsland(m);
  if (m.id === 'quiz') return prepareQuiz(m);
  if (isArcade(m.id)) return prepareArcade(m);
  if (isParty(m.id)) return prepareParty(m);
  if (isExtra(m.id)) {
    prepareExtra(m, prior);
    return;
  }
  const i = m.order[m.round];
  if (m.id === 'rather') {
    m.prompt = 'Would you rather…';
    m.options = rather[i];
  }
  if (m.id === 'likely') m.prompt = 'Who’s more likely to ' + likely[i];
  if (m.id === 'know') {
    m.prompt = know[i].q;
    m.options = know[i].choices;
  }
  if (m.id === 'sync') m.prompt = sync[i];
  if (m.id === 'draw') {
    m.target = draw[i];
    m.options = shuffled([
      m.target,
      ...shuffled(draw.filter((s, j) => !m.order.includes(j) && s !== m.target)).slice(0, 3),
    ]);
  }
}
function place(m: Match, seat: number, cell: number, now: number) {
  check(
    Number.isInteger(cell) && m.turn === seat && cell >= 0 && cell < m.board.length,
    'Wait for your turn.',
  );
  if (m.id === 'dots') {
    placeEdge(m, seat, cell);
    return;
  }
  if (m.id === 'memory') {
    check(m.until <= now, 'Wait for the cards to turn back over.');
    if (m.until) {
      m.open = [];
      m.until = 0;
    }
    check(m.board[cell] >= 0 && !m.open.includes(cell));
    m.open.push(cell);
    if (m.open.length === 2) {
      const [a, b] = m.open;
      if (m.board[a] === m.board[b]) {
        m.points[seat]++;
        m.board[a] = m.board[b] = -2 - seat;
        m.open = [];
        if (m.points[0] + m.points[1] === 8) {
          m.finished = true;
          m.winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
        }
      } else {
        m.turn = 1 - seat;
        m.until = now + memoryRevealMs;
      }
    }
    return;
  }
  const w = m.id === 'four' ? 7 : 3,
    h = w === 7 ? 6 : 3;
  if (w === 7) {
    check(cell < w, 'Pick a column.');
    while (cell + w < m.board.length && m.board[cell + w] === -1) cell += w;
  }
  check(m.board[cell] === -1, 'Choose an empty space.');
  m.board[cell] = seat;
  m.turn = 1 - seat;
  const x = cell % w,
    y = Math.floor(cell / w);
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [-1, 1],
  ]) {
    const line = [cell];
    for (const sign of [1, -1]) {
      let a = x + dx * sign,
        b = y + dy * sign;
      while (a >= 0 && a < w && b >= 0 && b < h && m.board[b * w + a] === seat) {
        line.push(b * w + a);
        a += dx * sign;
        b += dy * sign;
      }
    }
    if (line.length >= (w === 7 ? 4 : 3)) {
      m.win = line;
      m.winner = seat;
      m.finished = true;
      return;
    }
  }
  if (!m.board.includes(-1)) m.finished = true;
}
const atRecap = (room: Room) => !room.match && !!room.night && room.night.index === room.night.games.length;

function checkEnding(room: Room) {
  check(
    room.players.length === 2 && (atRecap(room) || (!room.night && room.match?.finished)),
    'Finish your game or playlist first.',
  );
}

// A second player can act on the same screen before polling picks up the first vote.
// Keep the match, round and step checks for actions that can overlap.
export function canApplyMove(
  room: Room,
  seat: number,
  { move, rev, key, round }: { move: Move; rev: number; key?: string; round?: number },
): boolean {
  if (move.type === 'chat' || rev === room.revision) return true;
  const m = room.match;
  const confirming = room.proposal?.action === move.type && room.proposal.by === 1 - seat;
  if (!m)
    return (
      atRecap(room) &&
      (move.type === 'lobby' || isEnding(move.type)) &&
      confirming &&
      rev === room.revision - 1
    );
  if (m.key !== key || m.round !== round) return false;
  if (move.type === 'speed' && m.quick && m.speed && !m.revealed && !m.finished)
    return move.step === m.speed.step && m.speed.locked === 1 - seat && rev === room.revision - 1;
  if (move.type === 'write' && m.id === 'story' && m.quick && m.turn === seat && !m.finished)
    return !!m.clue && rev === room.revision - 1;
  if (isEnding(move.type)) return confirming && rev === room.revision - 1;
  if (move.type === 'world' && m.world && !m.finished && !m.revealed)
    return move.round === round && !m.world.pins[seat];
  if (move.type === 'words' && m.words && !m.finished && !m.revealed)
    return move.round === round && !m.words.done[seat];
  if (
    (move.type === 'inside' || move.type === 'mystery' || move.type === 'gin') &&
    move.action === 'next' &&
    !m.finished
  )
    return m.id === move.type && move.step === m[move.type]?.step && m[move.type]?.ready === 1 - seat;
  if (move.type === 'penalty' && move.action === 'next' && m.penalty?.result && !m.finished)
    return move.step === m.penalty.step && m.penalty.ready !== seat;
  // Each player can edit their own list concurrently. Sequence numbers prevent late drafts
  // from overwriting a later draft, a lock, a reveal or the next round.
  if (move.type === 'rush' && m.rush && move.round === round && !m.finished && !m.revealed) {
    const s = m.rush;
    if (move.action === 'ready') return !s.ready[seat] && !s.end;
    return (
      (move.action === 'draft' || move.action === 'lock') &&
      !!s.end &&
      !s.locked[seat] &&
      move.sheet?.seq > s.sheets[seat].seq
    );
  }
  // A guess and a pen update can be in flight together. Both still belong to this sketch.
  if (move.type === 'sprint' && m.sprint?.end) {
    return (
      !m.finished &&
      !m.revealed &&
      move.round === round &&
      (move.action === 'guess'
        ? seat !== m.turn
        : move.action === 'ink'
          ? seat === m.turn && move.frame === m.sprint.frame + 1
          : move.action === 'skip' && seat === m.turn)
    );
  }
  if (move.type === 'count') {
    return (
      rev === room.revision - 1 &&
      m.id === 'sync' &&
      m.revealed &&
      !m.finished &&
      !m.correct &&
      m.ready === -1 &&
      m.suggestMatch === 1 - seat
    );
  }
  if (move.type === 'answer')
    return !m.revealed && m.answers[seat] === null && (!m.hunt || move.step === m.hunt.step);
  if (move.type === 'spin')
    return (
      !!m.sky &&
      !m.revealed &&
      !m.finished &&
      (!move.hint || (Number.isInteger(rev) && rev >= (m.hintRevisions?.[seat] ?? 0))) &&
      m.sky.tiles[move.cell] === move.from
    );
  return (move.type === 'next' && m.revealed && !m.finished && m.ready !== seat) || confirming;
}

// In an online room both players should see a reveal before play continues.
export function onlineMove(r: Room, seat: number, move: Move) {
  check(seat === 0 || seat === 1);
  const m = r.match;
  if (atRecap(r)) check(move.type !== 'start' && move.type !== 'playlist', 'Leave the recap together first.');
  if (move.type === 'decline') {
    check(r.proposal);
    if (m?.finished) m.ready = -1;
    delete r.proposal;
    r.revision++;
    return;
  }
  if (move.type === 'next') {
    check(m && m.revealed && !m.finished);
    delete r.proposal;
    delete m.suggestMatch;
    if (m.ready === -1) {
      m.ready = seat;
      r.revision++;
      return;
    }
    check(m.ready !== seat, 'Waiting for your partner.');
    m.ready = -1;
  } else if (
    isEnding(move.type) ||
    (m && (move.type === 'again' || move.type === 'advance')) ||
    (move.type === 'lobby' && (m?.finished || (m && r.night) || atRecap(r)))
  ) {
    if (isEnding(move.type)) checkEnding(r);
    if (move.type === 'again') check(m?.finished);
    if (move.type === 'advance') check(r.night);
    const p = r.proposal;
    if (!p || p.action !== move.type) {
      r.proposal = { by: seat, action: move.type };
      // Keep compatibility with the rematch status shown by older clients.
      if (m?.finished) m.ready = move.type === 'again' ? seat : -1;
      r.revision++;
      return;
    }
    check(p.by !== seat, 'Waiting for your partner.');
    delete r.proposal;
  } else if (move.type === 'count') {
    check(m?.id === 'sync' && m.revealed && !m.finished && !m.correct && m.ready === -1);
    if (m.suggestMatch === undefined) {
      m.suggestMatch = seat;
      r.revision++;
      return;
    }
    check(m.suggestMatch !== seat);
    delete m.suggestMatch;
  } else if (move.type !== 'chat') delete r.proposal;
  act(r, seat, move);
  // The next seat may poll after the server cooldown expires. Carry just the
  // two publicly revealed faces until that seat makes its first flip.
  if (m?.id === 'memory' && move.type === 'play') {
    if (m.until) {
      m.missedPair = {
        id: m.key + ':' + r.revision,
        faces: m.open.map((i) => [i, m.board[i]]),
      };
    } else delete m.missedPair;
  }
}
// Each browser consumes a missed pair once, even across chat updates and reloads.
export function memoryFrame(m: Match, seen: string): Match {
  if (!m.missedPair) return m;
  const pending = m.missedPair.id !== seen;
  const board = m.board.map((value) => (value < 0 ? value : -1));
  const open: number[] = [];
  if (pending) {
    for (const [i, face] of m.missedPair.faces) {
      board[i] = face;
      open.push(i);
    }
  }
  return { ...m, board, open, until: pending ? memoryRevealMs : 0 };
}
export function act(r: Room, seat: number, move: Move, now = Date.now()) {
  const before = r.match;
  const wasDone = before?.finished;
  applyAction(r, seat, move, now);
  if (before && before === r.match && !wasDone && before.finished)
    record(r, before, roundCount(before, info(before.id).rounds));
}
function applyAction(r: Room, seat: number, move: Move, now: number) {
  check(seat === 0 || seat === 1);
  check(move && typeof move.type === 'string');
  if (move.type === 'chat') {
    check(
      typeof move.text === 'string' && move.text.trim().length > 0 && move.text.length <= 240,
      'Messages can be up to 240 characters.',
    );
    r.chatCount++;
    r.chat.push({ by: seat, text: move.text.trim() });
    r.chat = r.chat.slice(-50);
    return;
  }
  if (isEnding(move.type)) checkEnding(r);
  r.revision++;
  delete r.proposal;
  if (
    r.match &&
    (isEnding(move.type) || move.type === 'advance' || move.type === 'again' || move.type === 'lobby')
  ) {
    r.recent = remember(r.recent ?? {}, r.match.id, shown(r.match));
    if (move.type !== 'again') delete r.pack;
  }
  if (isEnding(move.type)) {
    delete r.night;
    r.quick = false;
    r.selected = move.type === 'endNotes' ? 'notes' : 'date';
    r.match = newMatch(r.selected, 0, [], false, r.recent);
    return;
  }
  if (move.type === 'playlist') {
    check(!r.match);
    const list = validateList(move.list, validId);
    r.night = { ...list, key: crypto.randomUUID(), index: 0, results: [null, null, null] };
    delete r.pack;
    r.selected = list.games[0];
    r.quick = playlistEdition(list, r.selected);
    if (r.players.length === 2) r.match = newMatch(r.selected, 0, [], r.quick, r.recent);
    return;
  }
  if (move.type === 'advance') {
    const n = r.night;
    check(n && r.match && n.index < n.games.length);
    n.index++;
    r.selected = n.games[n.index] ?? null;
    r.quick = !!r.selected && playlistEdition(n, r.selected);
    r.match = r.selected ? newMatch(r.selected, n.index % 2, [], r.quick, r.recent) : null;
    return;
  }
  if (move.type === 'lobby') {
    delete r.night;
    r.match = null;
    delete r.pack;
    r.selected = null;
    r.quick = false;
    return;
  }
  if (move.type === 'start') {
    check(!r.match && validId(move.id));
    delete r.night;
    r.selected = move.id;
    r.pack = getPack(move.id, move.pack)?.name;
    r.quick = useEdition(move.id, move.quick);
    if (r.players.length === 2) r.match = newMatch(move.id, 0, [], r.quick, r.recent, r.pack);
    return;
  }
  const m = r.match;
  check(m);
  if (move.type === 'again') {
    check(m.finished);
    // An unused Truth or Dare slot can return on a later date, but keep the next deal distinct.
    const past = m.id === 'dare' ? remember(r.recent ?? {}, m.id, m.order) : r.recent;
    r.match = newMatch(m.id, 1 - m.starter, m.order, m.quick, past, m.pack);
    r.match.gameNumber = m.gameNumber + 1;
    return;
  }
  check(!m.finished);
  if (move.type === 'play') {
    place(m, seat, move.cell, now);
    return;
  }
  check(!m.board.length);
  if (move.type === 'next') {
    check(m.revealed);
    if (m.round + 1 === roundCount(m, info(m.id).rounds)) {
      m.finished = true;
      return;
    }
    m.round++;
    m.turn = 1 - m.turn;
    prepare(m);
    return;
  }
  if (move.type === 'count') {
    check(m.id === 'sync' && m.revealed && !m.correct);
    m.correct = true;
    m.score++;
    return;
  }
  if (m.id === 'rush') {
    check(move.type === 'rush');
    return moveRush(m, seat, move, now, r.code === 'LOCAL');
  }
  check(!m.revealed);
  if (isUs(m.id)) return moveUs(m, seat, move, now);
  if (m.id === 'world') {
    check(move.type === 'world');
    return moveWorld(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'inside') {
    check(move.type === 'inside');
    return moveInside(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'pong') {
    check(move.type === 'pong');
    return movePong(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'gems') {
    check(move.type === 'gems');
    return moveGems(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'mystery') {
    check(move.type === 'mystery');
    return moveMystery(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'fruit') {
    check(move.type === 'fruit');
    return moveFruit(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'words') {
    check(move.type === 'words');
    return moveWords(m, seat, move, r.code === 'LOCAL', now);
  }
  if (m.id === 'hoops') {
    check(move.type === 'hoops');
    return moveHoops(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'blocks') {
    check(move.type === 'blocks');
    return moveBlocks(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'bowling') {
    check(move.type === 'bowling');
    return moveBowling(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'gin') {
    check(move.type === 'gin');
    return moveGin(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'cannon') {
    check(move.type === 'cannon');
    return moveCannon(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'penalty') {
    check(move.type === 'penalty');
    return movePenalty(m, seat, move, r.code === 'LOCAL');
  }
  if (m.id === 'balloon') {
    check(move.type === 'balloon');
    return moveBalloon(m, seat, move);
  }
  if (m.id === 'domino') {
    check(move.type === 'domino');
    return moveDomino(m, seat, move);
  }
  if (m.id === 'sweep') {
    check(move.type === 'sweep');
    return moveSweep(m, seat, move);
  }
  if (m.id === 'eights') {
    check(move.type === 'eights');
    return moveEights(m, seat, move);
  }
  if (m.id === 'darts') {
    check(move.type === 'darts');
    return moveDarts(m, seat, move);
  }
  if (m.id === 'checkers') {
    check(move.type === 'checkers');
    return moveCheckers(m, seat, move);
  }
  if (m.id === 'sprint') {
    check(move.type === 'sprint');
    return moveSprint(m, seat, move, now);
  }
  if (m.id === 'pool') {
    check(move.type === 'pool');
    return movePool(m, seat, move);
  }
  if (m.id === 'chess') {
    check(move.type === 'chess');
    return moveChess(m, seat, move);
  }
  if (m.id === 'fleet') {
    check(move.type === 'fleet');
    return moveFleet(m, seat, move);
  }
  if (m.id === 'dive') {
    check(move.type === 'dive');
    return moveDive(m, seat, move);
  }
  if (m.id === 'signals') {
    check(move.type === 'signals');
    return moveSignals(m, seat, move);
  }
  if (m.id === 'arch') {
    check(move.type === 'arch');
    return moveArch(m, seat, move);
  }
  if (m.id === 'bingo') {
    check(move.type === 'answer');
    return answerBingo(m, seat, move.answer);
  }
  if (m.id === 'manor') {
    check(move.type === 'manor');
    return moveManor(m, seat, move);
  }
  if (m.id === 'speed') {
    check(move.type === 'speed');
    return moveSpeed(m, seat, move);
  }
  if (m.id === 'comic') {
    check(move.type === 'answer');
    return answerComic(m, seat, move.answer);
  }
  if (m.id === 'clash') {
    check(move.type === 'answer');
    return answerClash(m, seat, move.answer);
  }
  if (m.id === 'pet') {
    check(move.type === 'pet');
    return movePet(m, seat, move);
  }
  if (m.id === 'dig') {
    check(move.type === 'dig');
    return moveDig(m, seat, move);
  }
  if (m.id === 'trail') {
    check(move.type === 'trail');
    return moveTrail(m, seat, move);
  }
  if (m.id === 'auction') {
    check(move.type === 'answer');
    return answerAuction(m, seat, move.answer);
  }
  if (m.id === 'putt') {
    check(move.type === 'putt');
    return movePutt(m, seat, move);
  }
  if (m.id === 'cafe') {
    check(move.type === 'cafe');
    return moveCafe(m, seat, move);
  }
  if (m.id === 'house') {
    if (m.quick) {
      check(move.type === 'answer');
      return answerHouse(m, seat, move.answer);
    }
    check(move.type === 'house');
    return moveHouse(m, seat, move);
  }
  if (m.id === 'cup') {
    check(move.type === 'answer');
    return answerCup(m, seat, move.answer);
  }
  if (m.id === 'express') {
    check(move.type === 'express');
    return moveExpress(m, seat, move);
  }
  if (m.id === 'garden') {
    check(move.type === 'garden');
    return moveGarden(m, seat, move);
  }
  if (m.id === 'island') {
    check(move.type === 'island');
    return moveIsland(m, seat, move);
  }
  if (m.id === 'quiz') {
    check(move.type === 'answer');
    return answerQuiz(m, seat, move.answer);
  }
  if (isArcade(m.id)) return arcadeMove(m, seat, move);
  if (isParty(m.id)) return partyMove(m, seat, move, r.players[seat].name, r.recent?.[m.id]);
  if (isExtra(m.id)) {
    extraMove(m, seat, move, r.recent?.[m.id]);
    return;
  }
  if (move.type === 'draw') {
    check(m.id === 'draw' && seat === m.turn && !m.sketch.length);
    check(
      Array.isArray(move.lines) && move.lines.length > 0 && move.lines.length <= 240,
      'Try a smaller sketch.',
    );
    let count = 0;
    const sketch = move.lines.map((s) => {
      check(s && Number.isInteger(s.ink) && inks[s.ink] && [5, 11, 22].includes(s.size));
      check(
        Array.isArray(s.points) &&
          s.points.length >= 2 &&
          s.points.length % 2 === 0 &&
          s.points.every((n) => Number.isInteger(n) && n >= 0 && n <= 480),
      );
      count += s.points.length;
      check(count <= 24000, 'That sketch is full. Try undoing a line.');
      return { ink: s.ink, size: s.size, points: s.points };
    });
    check(hasVisibleInk(sketch), 'Draw something before sending it to your partner.');
    m.sketch = sketch;
    return;
  }
  check(move.type === 'answer' && m.answers[seat] === null);
  const a = move.answer;
  check(typeof a === 'string' && a.trim().length && a.length <= 100, 'Please enter an answer.');
  if (m.id === 'draw') check(seat !== m.turn && m.sketch.length);
  if (m.id === 'sync') check(a.length <= 50 && normalise(a.trim()).length, 'Enter a word or short phrase.');
  else check((m.id === 'likely' ? ['0', '1'] : m.options).includes(a), 'Choose one of the answers.');
  m.answers[seat] = a.trim();
  if (m.id === 'draw') m.answers[m.turn] = m.target;
  if (m.answers.every((a) => a !== null)) {
    m.revealed = true;
    m.correct =
      m.id === 'sync' ? normalise(m.answers[0]!) === normalise(m.answers[1]!) : m.answers[0] === m.answers[1];
    if (m.correct) m.score++;
  }
}
// Never send an unrevealed answer, future prompt, or face-down card to the other browser.
export function view(r: Room, seat: number, now = Date.now()): Room {
  const m = r.match;
  const { recent: _recent, ...visible } = r;
  if (!m) return visible;
  const v: Match = { ...m, order: [] };
  const played = shown(m);
  if (played.length) v.played = played;
  if (m.id === 'world') hideWorld(v, seat);
  if (m.id === 'inside') hideInside(v, seat);
  if (m.id === 'pong') hidePong(v, seat);
  if (m.id === 'gems') hideGems(v, seat);
  if (m.id === 'mystery') hideMystery(v, seat);
  if (m.id === 'fruit') hideFruit(v, seat);
  if (m.id === 'words') hideWords(v, seat, now);
  if (m.id === 'hoops') hideHoops(v, seat);
  if (m.id === 'blocks') hideBlocks(v, seat);
  if (m.id === 'bowling') hideBowling(v, seat);
  if (m.id === 'gin') hideGin(v, seat);
  if (m.id === 'cannon') hideCannon(v, seat);
  if (m.id === 'penalty') hidePenalty(v, seat);
  if (m.id === 'balloon') hideBalloon(v, seat);
  if (m.id === 'domino') hideDomino(v, seat);
  if (m.id === 'sweep') hideSweep(v, seat);
  if (m.id === 'eights') hideEights(v, seat);
  if (m.id === 'rush') hideRush(v, seat, now);
  if (m.id === 'fleet') hideFleet(v, seat);
  if (m.id === 'sprint') hideSprint(v, seat, now);
  if (m.id === 'dive') hideDive(v, seat);
  if (m.id === 'signals') hideSignals(v, seat);
  if (m.id === 'arch') hideArch(v, seat);
  if (m.id === 'manor') hideManor(v, seat);
  if (m.id === 'speed') hideSpeed(v, seat);
  if (m.id === 'clash') hideClash(v, seat);
  if (m.id === 'pet') hidePet(v, seat);
  if (m.id === 'dig') hideDig(v, seat);
  if (m.id === 'trail') hideTrail(v, seat);
  if (m.id === 'putt') hidePutt(v, seat);
  if (m.id === 'cafe') hideCafe(v, seat);
  if (m.id === 'house') hideHouse(v, seat);
  if (m.id === 'express') hideExpress(v, seat);
  if (m.id === 'garden') hideGarden(v, seat);
  if (m.id === 'island') hideIsland(v, seat);
  if (!m.revealed) {
    if (isArcade(m.id)) hideArcade(v, seat);
    if (isParty(m.id)) hideParty(v, seat);
    if (isExtra(m.id)) hideExtra(v, seat);
    v.answers = m.answers.map((a, i) => (seat === i ? a : null));
    if (m.id === 'draw' && (seat !== m.turn || m.sketch.length)) v.target = '';
    if (m.id === 'draw' && !m.sketch.length) v.options = [];
  }
  if (m.id === 'memory') {
    if (m.until && now >= m.until) {
      v.open = [];
      v.until = 0;
    }
    v.board = m.board.map((n, i) => (n < 0 || v.open.includes(i) ? n : -1));
    if (v.until) v.until -= now;
  }
  if (isUs(m.id)) hideUs(v, seat, r.code === 'LOCAL');
  return { ...visible, match: v };
}
