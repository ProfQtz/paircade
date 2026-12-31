import { isUs, dayText, type Envelope } from './us-info';
import { sports20Keepsakes } from './sports20';
import { puzzles20Keepsakes } from './puzzles20';
import { hidden20Keepsakes } from './hidden20-scores';
import { info, type GameId, type Match, type Player, type Room, type Stroke } from './games';
import { type Frame, stories } from './comic';
import { bingoIdea } from './bingo';
import { type PetLook, petLook, petTitle } from './pet';
import { cupTotals } from './cup';
import { houseName, houseRooms, houseChoices } from './house';
import { quizThemes, unpack } from './quiz';
import { dateDeck } from './date-deck';
import { listInfo, result, type Lineup, type Result } from './night';

export type Keepsake = {
  id: string;
  kind: 'art' | 'story' | 'notes' | 'plan' | 'results';
  title: string;
  when: number;
  players: Player[];
  game?: GameId;
  quick?: boolean;
  list?: Lineup;
  subtitle: string;
  blocks: { label: string; text: string }[];
  envelopes?: Envelope[];
  pictures?: string[];
  frames?: Frame[];
  petLook?: PetLook;
  housePicks?: number[];
  drawing?: Stroke[];
  favourite: boolean;
  caption: string;
};
export type Edit = Partial<Pick<Keepsake, 'caption' | 'title' | 'favourite'>>;
export const categories = {
  art: 'Artwork',
  story: 'Stories',
  notes: 'Notes',
  plan: 'Date plans',
  results: 'Results',
};
export function momentTitle(x: Keepsake) {
  return x.game ? info(x.game).title : x.list ? 'Playlist recap' : 'Date recap';
}
function outcome(r: Result, players: Player[]) {
  return [r.winner === null ? 'Together' : r.winner < 0 ? 'Draw' : players[r.winner].name + ' won', r.detail]
    .filter(Boolean)
    .join(' · ');
}
// Copy only the fields displayed on this card. Never persist a Room or Match.
function card(room: Room, id: string, title: string, subtitle: string, kind: Keepsake['kind']): Keepsake {
  return {
    id,
    title,
    subtitle,
    kind,
    players: room.players.map(({ name, avatar }) => ({ name, avatar })),
    blocks: [],
    favourite: false,
    caption: '',
    when: Date.now(),
  };
}
function fromParts(m: Match, end: boolean) {
  return end
    ? Array.from({ length: Math.floor(m.history.length / 3) }, (_, i) => m.history.slice(3 * i, 3 * i + 3))
    : [m.history.slice(-3)];
}
export function gameCard(r: Room): Keepsake | null {
  const m = r.match;
  if (!m || r.players.length !== 2 || (!m.finished && !m.revealed)) return null;
  const done = m.finished;
  const game = info(m.id);
  const x = card(
    r,
    m.key + (done ? '-final' : '-r' + m.round),
    game.title,
    done ? outcome(result(m, game.rounds), r.players) : 'Round ' + (m.round + 1),
    'results',
  );
  x.game = m.id;
  if (isUs(m.id) && m.us) {
    const complete = done || ((m.id === 'letters' || m.id === 'capsule') && m.round === game.rounds - 1);
    if (complete) x.id = m.key + '-final';
    const pages = (complete ? m.us.pages : m.us.pages.slice(-1)).filter((p) => !p.skipped);
    if (!pages.length) return null;
    x.kind = m.id === 'ourstory' ? 'story' : m.id === 'bucket' ? 'plan' : 'notes';
    x.title = m.us.title || game.title;
    const messages = pages.flatMap((p) => p.letters ?? []);
    if (messages.length) {
      x.envelopes = messages;
      x.subtitle = m.us.day
        ? 'Opens ' + dayText(m.us.day) + ' · 00:00 UTC'
        : messages.length + (messages.length === 1 ? ' letter' : ' letters') + ' to open when you’re ready';
      // The two recipients can share a browser, but their envelopes belong on distinct cards.
      if (m.id === 'letters') x.id += '-' + (r.code === 'LOCAL' ? 'pair' : messages[0].from);
      return x;
    }
    if (m.id === 'bucket') {
      const all = pages.flatMap((p) => p.matches ?? []);
      if (!all.length) return null;
      x.blocks = all.map((text, i) => ({ label: 'Idea ' + (i + 1), text }));
      x.subtitle = all.length + (all.length === 1 ? ' shared idea' : ' shared ideas');
    } else {
      x.blocks = pages.map((p) => ({
        label: p.heading + ' · ' + p.prompt,
        text: (p.lines ?? []).map((t, i) => r.players[i].name + ' · ' + t).join('\n\n'),
      }));
      x.subtitle = done ? result(m, game.rounds).detail : pages[0].heading;
    }
    return x;
  }

  if (m.quick) x.quick = true;
  const [a, b] = r.players.map((p) => p.name);
  if (m.id === 'world' && m.world) {
    x.title = done ? 'Our world tour' : m.world.log[m.round].name;
    x.blocks = (done ? m.world.log : m.world.log.slice(-1)).map((t) => ({
      label: t.name,
      text: r.players
        .map(
          (p, i) =>
            p.name + ' · ' + t.distances[i].toLocaleString('en-GB') + ' km away · ' + t.scores[i] + ' pts',
        )
        .join('\n'),
    }));
  } else if (m.id === 'words' && m.words) {
    x.blocks = (done ? m.words.log : m.words.log.slice(-1)).flatMap((t, i) =>
      r.players.map((p, j) => ({
        label: (done ? 'Race ' + (i + 1) + ' · ' : '') + p.name + ' · ' + t.scores[j] + ' pts',
        text:
          t.found[j].length +
          (t.found[j].length === 1 ? ' word · ' : ' words · ') +
          t.unique[j] +
          ' unique' +
          (t.found[j].length
            ? ' · ' +
              t.found[j]
                .slice()
                .sort((w, v) => v.length - w.length)
                .slice(0, 4)
                .join(', ')
            : ''),
      })),
    );
  } else if (done && ['pong', 'hoops', 'bowling', 'cannon'].includes(m.id)) {
    x.blocks = sports20Keepsakes(m, [a, b]);
  } else if (done && ['blocks', 'gems', 'fruit'].includes(m.id)) {
    x.blocks = puzzles20Keepsakes(m, [a, b]);
  } else if (done && ['inside', 'mystery', 'gin'].includes(m.id)) {
    x.blocks = hidden20Keepsakes(m, [a, b]);
  } else if (m.id === 'penalty' && m.penalty && done) {
    const kicks = m.penalty.kicks;
    x.blocks = r.players.map(({ name }, i) => ({
      label: name,
      text: kicks
        .filter((k) => k.seat === i)
        .map((k) => (k.outcome === 'goal' ? 'Goal' : k.outcome === 'save' ? 'Saved' : 'Miss'))
        .join(' · '),
    }));
  } else if (m.id === 'balloon' && m.balloon) {
    x.title = done ? 'Our secret phrases' : m.target;
    x.blocks = (done ? m.balloon.log : m.balloon.log.slice(-1)).map((l) => ({
      label: l.clue + ' · ' + l.left + '/6',
      text: l.word + ' · ' + r.players[l.setter].name + ' set the phrase',
    }));
  } else if (m.id === 'sweep' && m.sweep) {
    x.blocks = m.sweep.log.map((l, i) => ({
      label: 'Board ' + (i + 1) + ' · ' + l.stars + '/3 stars',
      text: l.opened + ' of ' + l.target + ' safe tiles opened' + (l.hint ? ' · Used a hint' : ''),
    }));
  } else if (m.id === 'domino' && m.domino) {
    x.blocks = m.domino.log.map((l, i) => ({
      label: 'Hand ' + (i + 1) + (l.reason === 'blocked' ? ' · Blocked' : ''),
      text:
        (l.winner === -1 ? 'Tied' : r.players[l.winner].name + ' scored ' + l.gain) +
        ' · ' +
        l.totals.join(' – ') +
        ' dots left',
    }));
  } else if (m.id === 'rush' && m.rush) {
    if (!done) return null;
    x.title = 'Our category showdown';
    x.blocks = m.rush.log.map((entry) => ({
      label: 'Letter ' + entry.letter + ' · ' + entry.points.join(' – '),
      text: entry.rows
        .map(
          (prompt, i) =>
            prompt +
            ' · ' +
            entry.sheets
              .map((sheet, seat) =>
                entry.removed[seat][i]
                  ? '×'
                  : (sheet.words[i].trim() || '—') + (sheet.star === i ? ' ★' : ''),
              )
              .join(' / '),
        )
        .join('\n'),
    }));
  } else if (m.id === 'eights' && m.eights && done) {
    x.blocks = m.eights.log.map((hand, i) => ({
      label: 'Hand ' + (i + 1),
      text:
        hand.winner === -1
          ? 'Tie'
          : r.players[hand.winner].name +
            ' scored ' +
            hand.gain +
            ' ' +
            (hand.gain === 1 ? 'point' : 'points'),
    }));
  } else if (m.id === 'darts' && m.darts && done) {
    const hits = m.darts.hits;
    x.blocks = r.players.map((p, i) => {
      const shots = hits.filter((h) => h.seat === i);
      const high = shots.reduce((top, h) => Math.max(top, h.bust ? 0 : h.score), 0);
      return {
        label: p.name,
        text: shots.length + ' darts · Best dart ' + high + ' · ' + (301 - m.points[i]) + ' left',
      };
    });
  } else if (m.id === 'sprint' && m.sprint) {
    const log = m.sprint.log;
    if (!done) {
      if (!m.sketch.length) return null;
      x.kind = 'art';
      x.title = m.target;
      x.subtitle = r.players[m.turn].name + ' drew this';
      x.drawing = m.sketch.map(({ ink, size, points }) => ({ ink, size, points: points.slice() }));
      const tries = m.sprint.guesses.map((g) => g.text);
      x.blocks = tries.length
        ? [{ label: r.players[1 - m.turn].name + ' guessed', text: tries.join(' · ') }]
        : [];
    } else {
      x.title = 'Our sketchbook';
      x.blocks = log.map((l) => ({
        label: l.word,
        text:
          r.players[l.artist].name +
          ' drew · ' +
          (l.gain
            ? 'Solved in ' + l.time + 's · +' + l.gain + ' stars'
            : l.outcome === 'expired'
              ? 'Time up'
              : 'Skipped'),
      }));
    }
  } else if (done && m.id === 'checkers' && m.checkers) {
    x.blocks = [{ label: m.checkers.reason, text: m.checkers.log.join(' · ') || 'No moves played' }];
  } else if (done && m.id === 'chess' && m.chess) {
    x.blocks = [
      {
        label: m.chess.reason,
        text: m.chess.log.map((v, i) => (i % 2 ? v : i / 2 + 1 + '. ' + v)).join(' ') || 'No moves played',
      },
    ];
  } else if (done && m.id === 'dive' && m.dive) {
    x.title = 'Our dive log';
    x.blocks = m.dive.log.map(({ title, animal, stars, pearls, moves }) => ({
      label: title + ' · ' + stars + ' / 3 stars',
      text:
        (stars ? animal + ' photographed' : 'No photo returned') +
        ' · ' +
        pearls +
        (pearls === 1 ? ' pearl' : ' pearls') +
        ' · ' +
        moves +
        ' moves',
    }));
  } else if (done && m.id === 'signals' && m.signals) {
    x.title = 'Our space missions';
    x.blocks = m.signals.log.map(({ title, stars, reader, sequence }) => ({
      label: title + ' · ' + stars + ' / 3 stars',
      text: r.players[reader].name + ' read the manual · ' + sequence,
    }));
  } else if (done && m.id === 'arch' && m.arch) {
    x.blocks = m.arch.log.map(({ name, points, bulls }) => ({
      label: name,
      text: r.players
        .map(
          (p, i) =>
            p.name + ' · ' + points[i] + ' pts · ' + bulls[i] + (bulls[i] === 1 ? ' bullseye' : ' bullseyes'),
        )
        .join('\n'),
    }));
  } else if (m.id === 'bingo' && m.bingo) {
    const stamps = m.bingo.log;
    const together = stamps.filter((x) => x.picks[0] === x.picks[1]);
    const dates = done ? (together.length ? together : stamps) : stamps.slice(-1);
    x.kind = 'plan';
    x.title = done
      ? together.length
        ? 'Dates we both picked'
        : 'Our bucket list'
      : bingoIdea(dates[0].stamp).title;
    x.subtitle = done
      ? x.subtitle + ' · ' + together.length + (together.length === 1 ? ' shared pick' : ' shared picks')
      : m.correct
        ? 'We both picked this'
        : 'Stamped date';
    x.blocks = dates.map(({ stamp }) => {
      const idea = bingoIdea(stamp);
      return { label: idea.title, text: idea.plan };
    });
  } else if (done && m.id === 'comic' && m.comic) {
    x.title = stories[m.comic.book].title;
    x.kind = 'art';
    x.frames = m.comic.log.map((f) => ({ ...f, faces: f.faces.slice() }));
  } else if (done && m.id === 'manor' && m.manor) {
    x.blocks = m.manor.log.map(({ title, who, where, what, stars }) => ({
      label: title + ' · ' + stars + ' / 3 stars',
      text: who + ' · ' + where + ' · ' + what,
    }));
  } else if (done && m.id === 'speed' && m.speed) {
    x.blocks = m.speed.log.map(({ title, distance, turns }) => ({
      label: title + ' · ' + turns + ' turns each',
      text: a + ' · ' + distance[0] + ' spaces\n' + b + ' · ' + distance[1] + ' spaces',
    }));
  } else if (done && m.id === 'clash' && m.clash) {
    x.blocks = m.clash.log.map(({ title, points }) => ({
      label: title,
      text: a + ' · ' + points[0] + ' berries\n' + b + ' · ' + points[1] + ' berries',
    }));
  } else if (done && m.id === 'pet' && m.pet) {
    x.title = m.pet.name + ' · ' + petTitle(m.pet);
    x.kind = 'art';
    x.petLook = petLook(m.pet);
    x.blocks = [
      { label: 'Our dragon', text: m.pet.wardrobe.join(' · ') },
      ...m.pet.log.map(({ title, activity, hearts }, i) => ({
        label: 'Day ' + (i + 1) + ' · ' + title,
        text: activity + ' · ' + hearts + (hearts === 1 ? ' heart' : ' hearts'),
      })),
    ];
  } else if (done && m.id === 'trail' && m.trail) {
    x.blocks = m.trail.log.map(({ title, stars, moves }) => ({
      label: title,
      text: stars + ' / 3 stars · ' + moves + ' moves',
    }));
  } else if (done && m.id === 'dig' && m.dig) {
    x.blocks = [
      { label: 'Museum sets', text: a + ' · ' + m.dig.sets[0] + '\n' + b + ' · ' + m.dig.sets[1] },
      ...m.dig.log.map(({ title, points }) => ({
        label: title,
        text: a + ' · ' + points[0] + '\n' + b + ' · ' + points[1],
      })),
    ];
  } else if (m.id === 'auction' && m.auction) {
    const log = m.auction.log;
    x.kind = 'plan';
    x.title = done ? 'Our ' + log.length + ' video dates' : log[m.round].pick[1];
    x.subtitle = done
      ? x.subtitle + ' · ' + m.score + ' shared ' + (m.score === 1 ? 'favourite' : 'favourites')
      : m.prompt;
    x.blocks = (done ? log : log.slice(-1)).map(({ pick, owner }, i) => ({
      label:
        (done ? i + 1 + ' · ' + pick[1] + ' · ' : '') +
        (owner < 0 ? 'Both picked this' : r.players[owner].name + '’s pick'),
      text: pick[2],
    }));
  } else if (done && m.id === 'house' && m.house) {
    const picks = m.house.picks.slice();
    x.title = houseName(picks);
    x.kind = 'art';
    x.housePicks = picks;
    x.blocks = houseRooms.map(({ title }, i) => ({ label: title, text: houseChoices(picks, i) }));
  } else if (done && m.id === 'putt' && m.putt) {
    const shots = (n: number) => (n === 0 ? 'missed' : n === 1 ? 'hole in one' : n + ' shots');
    x.blocks = m.putt.log.map(({ name, strokes }, i) => ({
      label: i + 1 + ' · ' + name,
      text: a + ' · ' + shots(strokes[0]) + '\n' + b + ' · ' + shots(strokes[1]),
    }));
  } else if (done && m.id === 'cafe' && m.cafe) {
    x.blocks = [
      { label: 'Our upgrades', text: m.cafe.perks.join(' · ') },
      ...m.cafe.log.map(({ title, hearts, served }) => ({
        label: title,
        text: served + ' of 5 orders · ' + hearts + ' hearts',
      })),
    ];
  } else if (done && m.id === 'cup' && m.cup) {
    x.blocks = cupTotals(m.cup).map(({ event, points }) => ({
      label: event,
      text: a + ' · ' + points[0] + '\n' + b + ' · ' + points[1],
    }));
  } else if (m.id === 'quiz' && m.quiz) {
    if (done) {
      x.blocks = [
        { label: 'Same answer', text: m.score + ' of ' + game.rounds + ' questions' },
        ...m.quiz.byTheme.map(([left, right], i) => ({
          label: quizThemes[i],
          text: a + ' · ' + left + '\n' + b + ' · ' + right,
        })),
      ];
    } else {
      x.kind = 'notes';
      x.title = m.correct ? 'Same answer!' : 'Our quiz picks';
      x.subtitle = m.prompt;
      x.blocks = m.answers.map((answer, i) => ({
        label: r.players[i].name,
        text: m.options[unpack(answer!).mine],
      }));
      x.blocks.push({ label: 'One for us', text: m.quiz.followUp });
    }
  } else if (done && m.id === 'island' && m.island?.ending) {
    x.kind = 'story';
    x.title = m.island.ending.title;
    x.subtitle = 'Castaway Cove · ' + m.score + ' light · ' + m.island.hearts + ' hearts';
    x.blocks = [
      ...m.island.log.map((e, i) => ({ label: 'Day ' + (i + 1) + ' · ' + e.site, text: e.story })),
      { label: 'Our ending', text: m.island.ending.text },
    ];
  } else if (done && m.id === 'garden' && m.garden) {
    x.blocks = m.garden.best.map((value, i) => ({
      label: r.players[i].name,
      text: 'Best move · ' + value + (value === 1 ? ' point' : ' points'),
    }));
  } else if (done && m.id === 'express' && m.express) {
    x.blocks = [
      {
        label: 'Solved together',
        text: m.express.log.filter((e) => e.stars > 0).length + ' of ' + game.rounds + ' puzzles',
      },
      {
        label: 'Our bouquet',
        text: m.express.log
          .slice(0, -1)
          .map((e) => e.flower)
          .join(' · '),
      },
    ];
  } else if (m.id === 'draw' && !done && m.sketch.length) {
    x.kind = 'art';
    x.title = m.target;
    x.subtitle = r.players[m.turn].name + ' drew this';
    x.drawing = m.sketch.map(({ ink, size, points }) => ({ ink, size, points: points.slice() }));
    x.blocks = [{ label: r.players[1 - m.turn].name + ' guessed', text: m.answers[1 - m.turn] || '' }];
  } else if (m.id === 'pixel' && m.history.length) {
    x.kind = 'art';
    x.title = done ? 'Our pixel pals' : 'Our pixel pal';
    x.pictures = done ? m.history.slice() : m.history.slice(-1);
    x.subtitle = done
      ? 'Two little creatures we made together'
      : r.players[m.turn].name + ' drew the top · ' + r.players[1 - m.turn].name + ' drew the bottom';
  } else if (m.id === 'notes' && m.history.length >= 3) {
    x.kind = 'notes';
    x.title = done ? 'Our love notes' : 'A note for you';
    x.subtitle = done ? 'Five questions, ten replies' : 'Two notes opened together';
    for (const [prompt, first, second] of fromParts(m, done)) {
      x.blocks.push({ label: prompt, text: a + ' — ' + first + '\n' + b + ' — ' + second });
    }
  } else if (m.id === 'movie' && m.history.length >= 3) {
    x.kind = 'story';
    x.title = done ? 'Our movie trilogy' : m.history.at(-3)!;
    x.subtitle = done ? 'Three films we dreamed up' : m.history.at(-2)!;
    x.blocks = fromParts(m, done).map(([title, genre, plot]) => ({
      label: done ? title + ' · ' + genre : 'The trailer',
      text: plot,
    }));
  } else if (m.id === 'story' && done) {
    x.kind = 'story';
    x.title = 'Our story';
    x.subtitle = m.quick ? 'Four lines, two authors' : 'Eight lines, two authors';
    x.blocks = [
      { label: 'How it began', text: m.prompt },
      ...m.history.map((text, i) => ({ label: r.players[(m.starter + i) % 2].name, text })),
    ];
  } else if (m.id === 'date' && done) {
    x.title = 'Our next date';
    x.kind = 'plan';
    x.subtitle = 'Our five picks for date night';
    x.blocks = m.history.map((text, i) => ({ label: dateDeck[i].title, text }));
  } else if ((m.id === 'show' || m.id === 'flags') && m.history.length >= 3) {
    if (m.id === 'show') {
      x.kind = 'story';
      x.title = 'Our little collection';
      x.subtitle = done
        ? m.quick
          ? 'Two finds from each of us'
          : 'Five finds from each of us'
        : 'Show & Tell';
    } else x.kind = 'notes';
    x.blocks = fromParts(m, done).map(([prompt, first, second], i) => {
      const captions = m.captions?.[done ? i : m.round];
      const lines = [first, second].map((choice, seat) => {
        const detail = captions?.[seat];
        return r.players[seat].name + ' — ' + choice + (detail ? ' · ' + detail : '');
      });
      return { label: prompt, text: lines.join('\n') };
    });
  } else if (
    !done &&
    ['rather', 'likely', 'sync', 'know'].includes(m.id) &&
    m.answers.every((v) => v !== null)
  ) {
    x.kind = 'notes';
    x.title = m.id === 'sync' ? 'Our two words' : m.correct ? 'A perfect match' : 'Two different takes';
    x.subtitle = m.prompt;
    x.blocks = m.answers.map((value, i) => ({
      label: r.players[i].name,
      text: m.id === 'likely' ? r.players[Number(value)].name : value!,
    }));
  } else if (!done) return null;
  return x;
}

export function playlistCard(r: Room): Keepsake | null {
  const n = r.night;
  if (!n || n.index !== n.games.length || !n.results.some(Boolean) || r.players.length !== 2) return null;
  const x = card(
    r,
    'playlist-' + (n.key || r.tally?.lastKey || n.games.join('-') + '-' + r.revision),
    listInfo(n.id).title,
    n.results.filter(Boolean).length + ' of ' + n.games.length + ' games completed',
    'results',
  );
  x.list = { id: n.id, games: n.games.slice(), ...(n.quick ? { quick: true } : {}) };
  x.blocks = n.games.map((g, i) => ({
    label: info(g).title,
    text: n.results[i] ? outcome(n.results[i]!, r.players) : 'Skipped',
  }));
  return x;
}
export function scoreboardCard(r: Room): Keepsake | null {
  const t = r.tally;
  if (!t?.recent.length || r.players.length !== 2) return null;
  const count = t.together + t.draws + t.wins[0] + t.wins[1];
  const x = card(
    r,
    'score-' + (t.lastKey || r.match?.key || 'previous-' + r.revision),
    'Our date night',
    count + ' ' + (count === 1 ? 'game' : 'games') + ' completed together',
    'results',
  );
  const plural = (n: number, s: string) => n + ' ' + s + (n === 1 ? '' : 's');
  x.blocks = [
    {
      label: 'Couples scoreboard',
      text:
        r.players.map((p, i) => p.name + ' · ' + plural(t.wins[i], 'win')).join('\n') +
        '\n' +
        plural(t.draws, 'draw') +
        ' · ' +
        t.together +
        ' together',
    },
    ...[...t.recent].reverse().map((y) => ({ label: info(y.id).title, text: outcome(y, r.players) })),
  ];
  return x;
}
export function filterCards(cards: Keepsake[], filter: string, query: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return cards.filter((x) => {
    if (filter === 'favourites' ? !x.favourite : filter !== 'all' && x.kind !== filter) return false;
    const body = [
      x.title,
      x.subtitle,
      x.caption,
      momentTitle(x),
      ...x.players.map((p) => p.name),
      ...(x.frames?.flatMap((f) => [f.caption, f.opening, f.reply]) ?? []),
      ...x.blocks.flatMap((b) => [b.label, b.text]),
    ]
      .join(' ')
      .toLowerCase();
    return words.every((word) => body.includes(word));
  });
}
