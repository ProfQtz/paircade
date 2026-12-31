'use client';
import { useEffect, useState } from 'react';
import {
  Check,
  Circle,
  Diamond,
  Heart,
  LockKeyhole,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Undo2,
} from 'lucide-react';
import { aligned, cupEvents, cupTotals, lapOf, swapLimit, swapTiles, type CupTrial } from '@/lib/cup';
import { Avatar, PixelStars } from './bits';
import { NextStep } from './expanded';
import type { Context } from './play';

const celebrations = [
  'Give the other player a wildly over-the-top introduction for the next lap.',
  'Invent a victory dance together. Keep it ready for the final.',
  'Pick a tiny prize for the winner. Who gets to choose dessert?',
  'Time for your awards speech. Give your rival a compliment before you take a bow.',
];
type Props<K extends CupTrial['kind']> = {
  trial: Extract<CupTrial, { kind: K }>;
  play: (values: number[]) => void;
  busy: boolean;
};
const array = (n: number) => Array.from({ length: n }, (_, i) => i);

export function CupScore({ m, room }: Context) {
  return (
    <span
      className="headMini cupScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <Avatar index={room.players[0].avatar} size={22} />
      <b>{m.points.join(' – ')}</b>
      <Avatar index={room.players[1].avatar} size={22} />
    </span>
  );
}
function CupEnd({ m, room }: Context) {
  const winner = m.winner < 0 ? 'Joint champions!' : room.players[m.winner].name + ' wins!';
  return (
    <div className="cupEnd" role="status">
      <img src="/art/cup.webp" alt="" width="194" height="96" />
      <h2>
        {winner} <PixelStars />
      </h2>
      <p>
        {m.quick ? 'Two laps, ten events.' : 'Four laps, twenty events.'} Here’s where you earned your points.
      </p>
      <div className="cupSummary">
        <div>
          <b>Events</b>
          {room.players.map((p, i) => (
            <b key={i}>{p.name}</b>
          ))}
        </div>
        {cupTotals(m.cup!).map(({ event, points }) => (
          <div key={event}>
            <span>{event}</span>
            {points.map((v, i) => (
              <b className={v > points[1 - i] ? 'cupBest' : ''} key={i}>
                {v}
              </b>
            ))}
          </div>
        ))}
        <div>
          <b>Final score</b>
          <b>{m.points[0]}</b>
          <b>{m.points[1]}</b>
        </div>
      </div>
    </div>
  );
}
export function CupGame(ctx: Context) {
  const { m, room, local, seat, busy, send } = ctx;
  const cup = m.cup!,
    trial = cup.trial,
    lap = lapOf(m.round),
    index = m.round % 5;
  const props = {
    busy,
    play: (values: number[]) => send({ type: 'answer', answer: JSON.stringify(values) }),
  };
  const log = cup.log[m.round],
    names = room.players.map((p) => p.name);
  if (m.finished) return <CupEnd {...ctx} />;
  return (
    <div className={'cupStage cupEvent' + index}>
      <div className="cupLabel">
        <Trophy size={16} /> Lap {lap + 1} of {m.quick ? 2 : 4}{' '}
        {local && !m.revealed && (
          <>
            <span>·</span>
            {names[seat]}
          </>
        )}
      </div>
      <h2>{cupEvents[index]}</h2>
      {m.quick && lap === 1 && !m.revealed && cup.log[index].winner >= 0 && (
        <p className="cupBonus">{names[1 - cup.log[index].winner]} can win a comeback point here!</p>
      )}
      {m.revealed ? (
        <div className="cupReveal" aria-live="polite">
          {trial.kind === 'puzzle' ? (
            <img alt="Completed puzzle" className="cupOriginal" src={'/art/' + trial.art + '.webp'} />
          ) : (
            <strong className="cupSolution">{log.solution}</strong>
          )}
          <h3>{log.winner < 0 ? 'It’s a tie!' : names[log.winner] + ' takes it!'}</h3>
          {log.comeback && <p className="cupBonus">Comeback! One bonus point for turning it around.</p>}
          <div className="cupPair">
            {room.players.map((p, i) => (
              <div key={i}>
                <Avatar index={p.avatar} size={32} />
                <b>{p.name}</b>
                <span>{log.scores[i]}</span>
                <strong>+{log.winner < 0 ? 1 : log.winner === i ? (log.comeback ? 3 : 2) : 0}</strong>
              </div>
            ))}
          </div>
          {index === 4 && (
            <p className="cupParty">
              <Sparkles size={19} />
              {m.quick && lap === 1 ? 'Give your partner an award for their best event.' : celebrations[lap]}
            </p>
          )}
          <NextStep {...ctx} />
        </div>
      ) : m.answers[seat] !== null ? (
        <div className="cupWait" role="status">
          <LockKeyhole size={19} />
          Locked in. Waiting for {names[1 - seat]}…
        </div>
      ) : trial.kind === 'puzzle' ? (
        <Picture {...props} trial={trial} />
      ) : trial.kind === 'clock' ? (
        <Timer {...props} trial={trial} />
      ) : trial.kind === 'words' ? (
        <Words {...props} trial={trial} />
      ) : trial.kind === 'stars' ? (
        <Stars {...props} trial={trial} />
      ) : (
        <Count {...props} trial={trial} />
      )}
    </div>
  );
}
function Picture({ trial: t, play, busy }: Props<'puzzle'>) {
  const [first, select] = useState(-1),
    [moves, apply] = useState<number[]>([]);
  const tiles = swapTiles(t.tiles, moves),
    n = tiles.length,
    placed = aligned(tiles),
    remaining = swapLimit(n) - moves.length / 2;
  const url = '/art/' + t.art + '.webp';
  return (
    <>
      <p>Tap two pieces to swap them. Most correct pieces wins. Fewer swaps break a tie.</p>
      <div className="cupReference">
        <img src={url} alt="Your target" />
        <span>
          <b>{remaining} swaps left</b>
          <small>
            {placed} of {n} in place
          </small>
        </span>
      </div>
      <div className="cupPuzzle" style={{ gridTemplateColumns: 'repeat(' + t.cols + ',1fr)' }}>
        {tiles.map((value, i) => (
          <button
            key={i}
            aria-label={'Piece ' + (i + 1) + (i === value ? ', in place' : '')}
            aria-pressed={first === i}
            disabled={busy || !remaining || placed === n}
            style={{
              backgroundImage: 'url(' + url + ')',
              backgroundSize: t.cols * 100 + '% ' + t.rows * 100 + '%',
              backgroundPosition:
                ((value % t.cols) * 100) / (t.cols - 1) +
                '% ' +
                (Math.floor(value / t.cols) * 100) / (t.rows - 1) +
                '%',
            }}
            onClick={() => {
              if (first >= 0 && first !== i) apply([...moves, first, i]);
              select(first === -1 ? i : -1);
            }}
          >
            {i === value && <Check size={17} />}
          </button>
        ))}
      </div>
      <b className="cupTip" aria-live="polite">
        {placed === n
          ? 'Picture perfect!'
          : !remaining
            ? 'Out of swaps'
            : first < 0
              ? 'Choose a piece'
              : 'Now pick its new position'}
      </b>
      <button className="btn purple" disabled={busy || !moves.length} onClick={() => play(moves)}>
        Lock in picture
      </button>
    </>
  );
}
// All timed challenges start with an explicit tap. Timing uses the current
// player's monotonic clock, so room polling and round trips never affect it.
function useElapsed(duration: number, interval: number, paused = false) {
  const [started, start] = useState<number | null>(null),
    [elapsed, show] = useState(0);
  const live = !paused && started !== null && elapsed < duration;
  useEffect(() => {
    if (!live || started === null) return;
    const id = window.setInterval(() => show(Math.min(duration, performance.now() - started)), interval);
    return () => window.clearInterval(id);
  }, [started, live, duration, interval]);
  return { start: () => start(performance.now()), elapsed, ready: started === null, live, started };
}
function Timer({ trial: t, busy, play }: Props<'clock'>) {
  const [stopped, finish] = useState<number | null>(null);
  const timer = useElapsed(20000, 40, stopped !== null);
  const result = stopped ?? (!timer.ready && !timer.live ? 20000 : null);
  const target = t.target / 1000;
  return (
    <>
      <p>
        Stop at <b>{target} seconds</b>. The time hides after two seconds. Closest wins.
      </p>
      <div className="cupDial">
        <small>{timer.ready ? 'Target' : result !== null ? 'Your time' : 'Counting'}</small>
        <b>
          {timer.ready
            ? target.toFixed(1) + ' s'
            : result !== null
              ? (result / 1000).toFixed(3) + ' s'
              : timer.elapsed < 2000
                ? (timer.elapsed / 1000).toFixed(2)
                : '?.??'}
        </b>
      </div>
      {result !== null ? (
        <button className="btn purple" disabled={busy} onClick={() => play([result])}>
          Lock in time
        </button>
      ) : (
        <button
          className={'btn ' + (timer.ready ? 'purple' : 'cupStop')}
          disabled={busy}
          onClick={() =>
            timer.ready
              ? timer.start()
              : finish(Math.min(20000, Math.round(performance.now() - timer.started!)))
          }
        >
          {timer.ready ? 'Start clock' : 'Stop clock'}
        </button>
      )}
    </>
  );
}
function PickControls({
  chosen,
  update,
  play,
  busy,
}: {
  chosen: number[];
  update: (v: number[]) => void;
  play: (v: number[]) => void;
  busy: boolean;
}) {
  return (
    <div className="cupControls">
      <button
        className="btn pale"
        aria-label="Clear picks"
        disabled={!chosen.length || busy}
        onClick={() => update([])}
      >
        <RotateCcw size={18} />
      </button>
      <button
        className="btn pale"
        disabled={!chosen.length || busy}
        onClick={() => update(chosen.slice(0, -1))}
      >
        <Undo2 size={18} />
        Undo
      </button>
      <button className="btn purple" disabled={!chosen.length || busy} onClick={() => play(chosen)}>
        Lock in
      </button>
    </div>
  );
}
function Words({ trial: t, play, busy }: Props<'words'>) {
  const [chosen, update] = useState<number[]>([]);
  return (
    <>
      <p>Use the letters to solve both clues in order. Every letter in the right spot counts.</p>
      <div className="cupClues">
        {t.clues.map((clue, k) => (
          <div key={k}>
            <strong>{clue}</strong>
            <div className="cupSlots">
              {array(t.lengths[k]).map((j) => {
                const pos = j + (k ? t.lengths[0] : 0);
                return (
                  <span key={j} className={pos === chosen.length ? 'next' : ''}>
                    {t.bag[chosen[pos]]}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="cupLetters">
        {t.bag.map((letter, i) => (
          <button
            key={i}
            aria-label={letter + ' tile ' + (i + 1)}
            disabled={busy || chosen.includes(i)}
            onClick={() => update([...chosen, i])}
          >
            {letter}
          </button>
        ))}
      </div>
      <PickControls {...{ chosen, update, busy, play }} />
    </>
  );
}
function Stars({ trial: t, busy, play }: Props<'stars'>) {
  const [chosen, update] = useState<number[]>([]);
  const speed = 880,
    timer = useElapsed(speed * t.path.length + 550, 65);
  const watching = timer.ready || timer.live;
  const active = timer.live ? t.path[Math.floor((timer.elapsed - 500) / speed)] : -1;
  return (
    <>
      <p>
        Watch {t.path.length} stars light up, then tap them in the same order. Every correct position counts.
      </p>
      <div className="cupStars">
        {array(9).map((i) => {
          const order = chosen.indexOf(i);
          return (
            <button
              key={i}
              disabled={busy || watching || order >= 0 || chosen.length === t.path.length}
              aria-label={'Star ' + (i + 1) + (order >= 0 ? ', pick ' + (order + 1) : '')}
              className={active === i ? 'lit' : order >= 0 ? 'chosen' : ''}
              onClick={() => update([...chosen, i])}
            >
              <Star size={28} fill="currentColor" />
              <b>{order >= 0 ? order + 1 : i + 1}</b>
            </button>
          );
        })}
      </div>
      {timer.ready ? (
        <button className="btn purple" disabled={busy} onClick={timer.start}>
          Watch trail
        </button>
      ) : timer.live ? (
        <b className="cupTip" role="status">
          {active === undefined ? 'Get ready…' : 'Star ' + (active + 1)}
        </b>
      ) : (
        <>
          <b className="cupTip">
            {chosen.length} / {t.path.length} picked
          </b>
          <PickControls {...{ chosen, update, busy, play }} />
        </>
      )}
    </>
  );
}
const symbols = [Heart, Star, Diamond, Circle];
function Count({ trial: t, play, busy }: Props<'hearts'>) {
  const [guess, pick] = useState(Math.floor(t.icons.length / 3));
  const timer = useElapsed(5000, 60);
  return (
    <>
      <p>You get five seconds to count the hearts. Closest guess wins.</p>
      {timer.ready ? (
        <>
          <div className="cupAnticipate">
            <Heart size={56} fill="#fb719a" />
            Ready?
          </div>
          <button className="btn purple" disabled={busy} onClick={timer.start}>
            Show shapes
          </button>
        </>
      ) : timer.live ? (
        <>
          <div className="cupShapes" style={{ gridTemplateColumns: 'repeat(' + t.cols + ',1fr)' }}>
            {t.icons.map((v, i) => {
              const Icon = symbols[v];
              return (
                <Icon
                  key={i}
                  className={'shape' + v}
                  fill="currentColor"
                  aria-label={v ? 'Other shape' : 'Heart'}
                />
              );
            })}
          </div>
          <progress className="cupTime" max="5000" value={5000 - timer.elapsed} />
        </>
      ) : (
        <>
          <div className="cupGuess">
            <strong>{guess}</strong>
            <span>hearts</span>
            <div>
              <button aria-label="One fewer" disabled={guess === 0 || busy} onClick={() => pick(guess - 1)}>
                −
              </button>
              <input
                type="range"
                min={0}
                max={t.icons.length}
                aria-label="Number of hearts"
                value={guess}
                onChange={(e) => pick(Number(e.target.value))}
                disabled={busy}
              />
              <button
                aria-label="One more"
                disabled={guess === t.icons.length || busy}
                onClick={() => pick(guess + 1)}
              >
                +
              </button>
            </div>
          </div>
          <button className="btn purple" onClick={() => play([guess])} disabled={busy}>
            Lock in guess
          </button>
        </>
      )}
    </>
  );
}
