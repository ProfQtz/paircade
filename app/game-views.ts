import type { ComponentType } from 'react';
import type { GameId } from '@/lib/games';
import { isArcade } from '@/lib/arcade';
import { isParty } from '@/lib/party';
import { deferred } from './deferred';
import type { Context } from './play';

type Slot = ComponentType<Context>;
export type BoardView = { Game: Slot; Score: Slot; label?: string };

// Load both parts of a board in the same request. Literal imports let the bundler
// keep unrelated games, including their drawings and physics, off the critical path.
function board(load: () => Promise<BoardView>) {
  return deferred(load);
}
const arcade = board(() => import('./arcade').then((m) => ({ Game: m.ArcadeGame, Score: m.ArcadeScore })));
const party = board(() => import('./party').then((m) => ({ Game: m.PartyGame, Score: m.PartyScore })));
const screens: Partial<Record<GameId, ReturnType<typeof board>>> = {
  world: board(() =>
    import('./world').then((m) => ({ Game: m.WorldGame, Score: m.WorldScore, label: 'Stop' })),
  ),
  inside: board(() =>
    import('./inside').then((m) => ({ Game: m.InsideGame, Score: m.InsideScore, label: 'Page' })),
  ),
  pong: board(() =>
    import('./pong').then((m) => ({ Game: m.PongGame, Score: m.PongScore, label: 'Cup toss' })),
  ),
  gems: board(() =>
    import('./gems').then((m) => ({ Game: m.GemsGame, Score: m.GemsScore, label: 'Gem duel' })),
  ),
  mystery: board(() =>
    import('./mystery').then((m) => ({ Game: m.MysteryGame, Score: m.MysteryScore, label: 'Case file' })),
  ),
  fruit: board(() =>
    import('./fruit').then((m) => ({ Game: m.FruitGame, Score: m.FruitScore, label: 'Harvest' })),
  ),
  words: board(() =>
    import('./words').then((m) => ({ Game: m.WordsGame, Score: m.WordsScore, label: 'Race' })),
  ),
  hoops: board(() =>
    import('./hoops').then((m) => ({ Game: m.HoopsGame, Score: m.HoopsScore, label: 'Shot' })),
  ),
  blocks: board(() =>
    import('./blocks').then((m) => ({ Game: m.BlocksGame, Score: m.BlocksScore, label: 'Block duel' })),
  ),
  bowling: board(() =>
    import('./bowling').then((m) => ({ Game: m.BowlingGame, Score: m.BowlingScore, label: 'Frame' })),
  ),
  gin: board(() =>
    import('./gin').then((m) => ({ Game: m.GinGame, Score: m.GinScore, label: 'Card table' })),
  ),
  cannon: board(() =>
    import('./cannon').then((m) => ({ Game: m.CannonGame, Score: m.CannonScore, label: 'Volley' })),
  ),
  penalty: board(() =>
    import('./penalty').then((m) => ({ Game: m.PenaltyGame, Score: m.PenaltyScore, label: 'Shootout' })),
  ),
  balloon: board(() =>
    import('./balloon').then((m) => ({ Game: m.BalloonGame, Score: m.BalloonScore, label: 'Phrase' })),
  ),
  domino: board(() =>
    import('./domino').then((m) => ({ Game: m.DominoGame, Score: m.DominoScore, label: 'Hand' })),
  ),
  sweep: board(() =>
    import('./sweep').then((m) => ({ Game: m.SweepGame, Score: m.SweepScore, label: 'Board' })),
  ),
  eights: board(() =>
    import('./eights').then((m) => ({ Game: m.EightsGame, Score: m.EightsScore, label: 'Hand' })),
  ),
  darts: board(() =>
    import('./darts').then((m) => ({ Game: m.DartsGame, Score: m.DartsScore, label: '301' })),
  ),
  rush: board(() => import('./rush').then((m) => ({ Game: m.RushGame, Score: m.RushScore, label: 'Round' }))),
  checkers: board(() =>
    import('./checkers').then((m) => ({
      Game: m.CheckersGame,
      Score: m.CheckersScore,
      label: 'Head to head',
    })),
  ),
  sprint: board(() =>
    import('./sprint').then((m) => ({ Game: m.SprintGame, Score: m.SprintScore, label: 'Sketch' })),
  ),
  pool: board(() =>
    import('./pool').then((m) => ({ Game: m.PoolGame, Score: m.PoolScore, label: 'First to 5' })),
  ),
  chess: board(() =>
    import('./chess').then((m) => ({ Game: m.ChessGame, Score: m.ChessScore, label: 'Head to head' })),
  ),
  fleet: board(() =>
    import('./fleet').then((m) => ({ Game: m.FleetGame, Score: m.FleetScore, label: 'Sea battle' })),
  ),
  dive: board(() => import('./dive').then((m) => ({ Game: m.DiveGame, Score: m.DiveScore, label: 'Dive' }))),
  signals: board(() =>
    import('./signals').then((m) => ({ Game: m.SignalsGame, Score: m.SignalsScore, label: 'Mission' })),
  ),
  arch: board(() => import('./arch').then((m) => ({ Game: m.ArchGame, Score: m.ArchScore, label: 'Range' }))),
  bingo: board(() =>
    import('./bingo').then((m) => ({ Game: m.BingoGame, Score: m.BingoScore, label: 'Turn' })),
  ),
  manor: board(() =>
    import('./manor').then((m) => ({ Game: m.ManorGame, Score: m.ManorScore, label: 'Case' })),
  ),
  speed: board(() =>
    import('./speed').then((m) => ({ Game: m.SpeedGame, Score: m.SpeedScore, label: 'Race' })),
  ),
  comic: board(() =>
    import('./comic').then((m) => ({ Game: m.ComicGame, Score: m.ComicScore, label: 'Panel' })),
  ),
  clash: board(() =>
    import('./clash').then((m) => ({ Game: m.ClashGame, Score: m.ClashScore, label: 'Turn' })),
  ),
  pet: board(() => import('./pet').then((m) => ({ Game: m.PetGame, Score: m.PetScore, label: 'Day' }))),
  dig: board(() => import('./dig').then((m) => ({ Game: m.DigGame, Score: m.DigScore, label: 'Site' }))),
  trail: board(() =>
    import('./trail').then((m) => ({ Game: m.TrailGame, Score: m.TrailScore, label: 'Trail' })),
  ),
  auction: board(() =>
    import('./auction').then((m) => ({ Game: m.AuctionGame, Score: m.AuctionScore, label: 'Round' })),
  ),
  putt: board(() => import('./putt').then((m) => ({ Game: m.PuttGame, Score: m.PuttScore, label: 'Hole' }))),
  cafe: board(() => import('./cafe').then((m) => ({ Game: m.CafeGame, Score: m.CafeScore, label: 'Shift' }))),
  house: board(() =>
    import('./house').then((m) => ({ Game: m.HouseGame, Score: m.HouseScore, label: 'Room' })),
  ),
  cup: board(() => import('./cup').then((m) => ({ Game: m.CupGame, Score: m.CupScore, label: 'Event' }))),
  express: board(() =>
    import('./express').then((m) => ({ Game: m.ExpressGame, Score: m.ExpressScore, label: 'Chapter' })),
  ),
  garden: board(() =>
    import('./garden').then((m) => ({ Game: m.GardenGame, Score: m.GardenScore, label: 'Head to head' })),
  ),
  island: board(() =>
    import('./island').then((m) => ({ Game: m.IslandGame, Score: m.IslandScore, label: 'Day' })),
  ),
  quiz: board(() =>
    import('./quiz').then((m) => ({ Game: m.QuizGame, Score: m.QuizScore, label: 'Question' })),
  ),
};
export function boardFor(id: GameId) {
  return screens[id] ?? (isArcade(id) ? arcade : isParty(id) ? party : undefined);
}
