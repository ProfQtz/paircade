'use client';
import { useRef, useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock3,
  Gamepad2,
  Heart,
  ListVideo,
  RefreshCw,
  SkipForward,
  Trophy,
  ListChecks,
  Play,
} from 'lucide-react';
import { swapGroups, endings } from '@/lib/catalogue';
import { editions, playlistEdition, variantInfo } from '@/lib/length';
import { DateEndings } from './curation';
import { info, type Room, type Move, type GameId } from '@/lib/games';
import { blankTally, playlists, listInfo, type Lineup, type Result, type Night } from '@/lib/night';
import { SaveCard } from './memories';
import { scoreboardCard } from '@/lib/keepsake';
import { Avatar, PixelStars } from './bits';

const planned = (list: Lineup, id: GameId) => variantInfo(info(id), playlistEdition(list, id));
export const duration = (list: Lineup) => list.games.reduce((v, g) => v + planned(list, g).min, 0);
const options = new Set(swapGroups.flatMap((group) => group.items.map((item) => item.id)));
export function Playlists({ choose }: { choose: (plan: Lineup) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  function position() {
    const el = row.current;
    if (el) setEdges({ start: el.scrollLeft < 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }
  useEffect(() => {
    const observer = new ResizeObserver(position);
    if (row.current) observer.observe(row.current);
    return () => observer.disconnect();
  }, []);
  function slide(direction: number) {
    const el = row.current;
    if (el)
      el.scrollBy({
        left: direction * el.clientWidth * 0.84,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
  }
  return (
    <section className="mix" aria-label="Date night playlists">
      <div className="libHeader">
        <h2>
          Date night playlists
          <PixelStars />
        </h2>
        <div className="mixControls">
          <span className="mixSub">Three games, one date</span>
          <button aria-label="Previous playlists" disabled={edges.start} onClick={() => slide(-1)}>
            <ChevronLeft size={18} />
          </button>
          <button aria-label="More playlists" disabled={edges.end} onClick={() => slide(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="mixRows" ref={row} onScroll={position}>
        {playlists.map((list, index) => (
          <button
            key={list.id}
            aria-label={'Preview ' + list.title}
            onClick={() => choose({ id: list.id, games: list.games, quick: true })}
            className={'mixTile ' + list.tone}
          >
            <span className="mixDeck">
              {[list.games[2], list.games[1], list.games[0]].map((id) => (
                <img
                  key={id}
                  src={'/art/deck/' + id + '.webp'}
                  width={128}
                  height={128}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  alt=""
                />
              ))}
            </span>
            <span className="mixLabel">
              <b>{list.title}</b>
              <small>
                <Clock3 size={14} />
                {duration({ ...list, quick: true })} min
              </small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Plan({ plan, edit }: { plan: Lineup; edit?: (p: Lineup) => void }) {
  const list = listInfo(plan.id);
  return (
    <div className="mixPlan">
      <div className="mixMeta">
        <ListVideo size={18} /> 3 games · {duration(plan)} min
      </div>
      <h2>{list.title}</h2>
      <p>
        {plan.games.every((g, i) => g === list.games[i])
          ? list.desc
          : 'Your own three-game date. Keep playing in the same room between games.'}
      </p>
      {edit && plan.games.some((id) => playlistEdition({ ...plan, quick: true }, id)) && (
        <div className="playlistModes" role="group" aria-label="Playlist versions">
          <button type="button" aria-pressed={!!plan.quick} onClick={() => edit({ ...plan, quick: true })}>
            New modes
          </button>
          <button type="button" aria-pressed={!plan.quick} onClick={() => edit({ ...plan, quick: false })}>
            Originals
          </button>
        </div>
      )}
      <ol className="mixGames">
        {plan.games.map((id, i) => (
          <li key={i}>
            <img src={'/art/' + id + '.webp'} alt="" />
            <div>
              <b>{info(id).title}</b>
              <small>
                {planned(plan, id).min} min ·{' '}
                {playlistEdition(plan, id)
                  ? editions[id]?.name
                  : (editions[id]?.classic ?? info(id).category)}
              </small>
            </div>
            {edit && (
              <label className="swapControl">
                <RefreshCw size={15} />
                Swap
                <select
                  aria-label={'Swap game ' + (i + 1)}
                  value={id}
                  onChange={(e) =>
                    edit({
                      ...plan,
                      games: plan.games.map((x, j) => (i === j ? (e.target.value as GameId) : x)),
                    })
                  }
                >
                  {!options.has(id) && (
                    <option value={id} disabled>
                      {info(id).title}
                    </option>
                  )}
                  {swapGroups.map((group) => (
                    <optgroup key={group.title} label={group.title}>
                      {group.items.map((g) => (
                        <option key={g.id} disabled={g.id !== id && plan.games.includes(g.id)} value={g.id}>
                          {g.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
export function Progress({ n, onOpen }: { n: Night; onOpen: () => void }) {
  return (
    <button className="nightProgress" onClick={onOpen} aria-label="Playlist details">
      <ListVideo size={19} />
      {listInfo(n.id).title} · {n.index + 1} of 3<ChevronDown size={16} />
    </button>
  );
}

function Outcome({ result, room }: { result: Result; room: Room }) {
  const x = result.winner;
  return (
    <>
      <b>{x === null ? 'Together' : x === -1 ? 'Draw' : room.players[x].name + ' won'}</b>
      {result.detail && <small>{result.detail}</small>}
    </>
  );
}
export function Stats({ room }: { room: Room }) {
  const t = room.tally ?? blankTally(),
    total = t.wins[0] + t.wins[1] + t.draws + t.together;
  return (
    <>
      <h2>Couples scoreboard</h2>
      <div className="totalText">
        This room · {total} {total === 1 ? 'game' : 'games'} completed
      </div>
      <div className="scoreFaces">
        {room.players.map((player, i) => (
          <div key={i}>
            <Avatar index={player.avatar} size={54} />
            <strong>{player.name}</strong>
            <b>
              {t.wins[i]} {t.wins[i] === 1 ? 'win' : 'wins'}
            </b>
          </div>
        ))}
        <span>
          <Trophy size={26} fill="#ffdc64" stroke="#d78a10" />
        </span>
      </div>
      <div className="counts">
        <div>
          <strong>{t.draws}</strong>
          {t.draws === 1 ? ' Draw' : ' Draws'}
        </div>
        <div>
          <Heart size={17} color="#e44a79" fill="#ff98b6" />
          <strong>{t.together}</strong> Together
        </div>
      </div>
      <SaveCard card={scoreboardCard(room)} label="Save date recap" />
      {t.recent.length > 0 ? (
        <>
          <h3>Recent games</h3>
          <ul className="mixGames recent">
            {t.recent.map((x, i) => (
              <li key={i}>
                <img alt="" src={'/art/' + x.id + '.webp'} />
                <b>{info(x.id).title}</b>
                <div>
                  <Outcome result={x} room={room} />
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="noScores">Finish your first game to start the scoreboard.</p>
      )}
      <p className="tallyHint">
        Each head-to-head win counts once. Shared games count towards Together. Ending the room clears the
        scoreboard.
      </p>
    </>
  );
}
type Control = { room: Room; busy: boolean; send: (m: Move) => void };
export function Queue({ room, busy, send, close }: { close?: () => void } & Control) {
  const n = room.night!;
  const finished = n.index === n.games.length;
  return (
    <>
      <div className="mixMeta">
        {finished ? <ListChecks size={21} /> : <ListVideo size={21} />}{' '}
        {finished ? 'Playlist complete' : n.index + 1 + ' of 3 · ' + duration(n) + ' min total'}
      </div>
      <h2>{listInfo(n.id).title}</h2>
      {finished && <p>You finished {n.results.filter(Boolean).length} of 3 games together.</p>}
      <ol className="mixGames recent">
        {n.games.map((g, i) => (
          <li className={i === n.index ? 'isNow' : ''} key={i}>
            <img alt="" src={'/art/' + g + '.webp'} />
            <b>{info(g).title}</b>
            <div>
              {n.results[i] ? (
                <Outcome result={n.results[i]!} room={room} />
              ) : i < n.index ? (
                'Skipped'
              ) : i === n.index ? (
                'Playing'
              ) : (
                planned(n, g).min + ' min'
              )}
            </div>
          </li>
        ))}
      </ol>
      {!finished && (
        <>
          <button className="btn purple wide" onClick={close}>
            Back to game
          </button>
          <button
            className="textButton centerLink"
            disabled={busy || !!room.proposal}
            onClick={() => send({ type: 'advance' })}
          >
            <SkipForward size={17} />
            {room.match?.finished
              ? n.index === 2
                ? 'Finish playlist'
                : 'Next game'
              : n.index === 2
                ? 'Skip last game'
                : 'Skip this game'}
          </button>
        </>
      )}
    </>
  );
}

export function Proposal({ room, seat, busy, send }: { seat: number } & Control) {
  const p = room.proposal!;
  const you = seat === p.by;
  const n = room.night;
  const title =
    p.action === 'endNotes'
      ? 'Play Love Notes'
      : p.action === 'endPlan'
        ? 'Play Date Night Draft'
        : p.action === 'again'
          ? room.match?.quick && room.match.id === 'bingo'
            ? 'Play next card'
            : 'Play again'
          : p.action === 'lobby'
            ? 'Go to games'
            : !n || n.index === 2
              ? 'Finish playlist'
              : (room.match?.finished ? 'Play ' : 'Skip to ') + info(n.games[n.index + 1]).title;
  return (
    <div className="proposal" role="status">
      <strong>{you ? 'Waiting for your partner…' : room.players[p.by].name + ' has a suggestion'}</strong>
      {you ? (
        <div>{title}</div>
      ) : (
        <p>
          {!room.match || room.match.finished
            ? 'Ready to move on? Save anything you want to keep first.'
            : 'This ends the current game for you both.'}
        </p>
      )}
      <div className="actions centered">
        {!you && (
          <button className="btn purple" onClick={() => send({ type: p.action })} disabled={busy}>
            {title}
          </button>
        )}
        <button className="btn pale" onClick={() => send({ type: 'decline' })} disabled={busy}>
          {you ? 'Cancel' : 'Stay here'}
        </button>
      </div>
    </div>
  );
}

export function FinishDate({ room, busy, send }: Control) {
  return (
    <DateEndings
      ids={endings.filter((id) => id !== room.match?.id)}
      busy={busy}
      choose={(id) => send({ type: id === 'notes' ? 'endNotes' : 'endPlan' })}
    />
  );
}

export function AfterGame({ room, seat, busy, send }: { seat: number } & Control) {
  const n = room.night;
  if (room.proposal) return <Proposal room={room} seat={seat} busy={busy} send={send} />;
  return (
    <div className="afterGame">
      {n && (
        <button className="btn purple wide" disabled={busy} onClick={() => send({ type: 'advance' })}>
          {n.index === 2 ? (
            <>
              <ListChecks size={20} />
              Finish playlist
            </>
          ) : (
            <>
              <Play size={18} />
              Next up · {info(n.games[n.index + 1]).title}
            </>
          )}
        </button>
      )}
      <div className="actions centered">
        <button
          className={n ? 'btn pale' : 'btn purple'}
          disabled={busy}
          onClick={() => send({ type: 'again' })}
        >
          <RefreshCw size={17} />
          {room.match?.quick && room.match.id === 'bingo' ? 'Play next card' : 'Play again'}
        </button>
        <button className="btn pale" disabled={busy} onClick={() => send({ type: 'lobby' })}>
          <Gamepad2 size={19} />
          {n ? 'Leave playlist' : 'Pick another game'}
        </button>
      </div>
      {!n && <FinishDate room={room} send={send} busy={busy} />}
    </div>
  );
}
