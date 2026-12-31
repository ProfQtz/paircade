'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Clock3, Trophy, Undo2, X, Zap } from 'lucide-react';
import { adjacent, wordPoints } from '@/lib/words';
import { NextStep } from './expanded';
import { Avatar } from './bits';
import type { Context } from './play';

export function WordsScore({ m }: Context) {
  return (
    <span className="headMini">
      <Zap color="#885219" fill="#ffcd51" size={17} />
      {m.points.join(' – ')}
    </span>
  );
}
function WordGrid({ m, local, seat, busy, send }: Context) {
  const s = m.words!,
    found = s.found[seat],
    grid = s.grid;
  const [left, time] = useState(90),
    [trail, mark] = useState<number[]>([]),
    [confirm, ask] = useState(false);
  const [feedback, note] = useState('');
  const hand = useRef<{ id: number; chain: number[]; drag: boolean } | null>(null);
  const tick = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const expired = useRef(0);
  useEffect(() => {
    const offset = local ? 0 : (s.serverNow ?? Date.now()) - Date.now();
    function update() {
      time(Math.max(0, Math.ceil((s.end - Date.now() - offset) / 1000)));
    }
    update();
    const id = setInterval(update, 200);
    return () => clearInterval(id);
  }, [s.end, s.serverNow, local]);
  useEffect(() => () => clearTimeout(tick.current), []);
  useEffect(() => {
    // The room service resolves an expired online race on the first poll.
    // Submitting a timeout from both browsers as well could race that reveal.
    if (!local || left || busy) return;
    const id = setTimeout(
      () => {
        expired.current++;
        send({ type: 'words', action: 'timeout', round: m.round });
      },
      expired.current === 0 ? 10 : 1000,
    );
    return () => clearTimeout(id);
  }, [left, busy, m.round, send, local]);
  const phrase = (path: number[]) => path.map((i) => grid[i]).join('');
  const ready = !busy && left > 0;
  function add(path: number[]) {
    if (!ready || path.length < 3) return;
    const word = phrase(path);
    mark([]);
    ask(false);
    if (!found.includes(word)) send({ type: 'words', action: 'find', round: m.round, path });
    note(found.includes(word) ? 'Already found' : word.toUpperCase());
    clearTimeout(tick.current);
    tick.current = setTimeout(() => note(''), 1200);
  }
  function select(chain: number[], n: number) {
    const last = chain.at(-1);
    if (last === n) return chain;
    if (chain.at(-2) === n) return chain.slice(0, -1);
    if (last !== undefined && !adjacent(n, last)) return chain;
    if (chain.includes(n)) return chain;
    return [...chain, n];
  }
  const points = found.reduce((n, w) => n + wordPoints(w), 0);
  // Read the release position as well. A quick swipe can finish on a tile
  // after the browser has already sent its last pointermove.
  function trace(e: PointerEvent<HTMLDivElement>) {
    const h = hand.current;
    if (!h || e.pointerId !== h.id || !left) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) * 4) / r.width,
      y = ((e.clientY - r.top) * 4) / r.height;
    if (
      x < 0 ||
      x >= 4 ||
      y < 0 ||
      y >= 4 ||
      Math.abs((x % 1) - 0.5) > 0.44 ||
      Math.abs((y % 1) - 0.5) > 0.44
    )
      return;
    const next = select(h.chain, Math.floor(y) * 4 + Math.floor(x));
    if (next !== h.chain) {
      h.chain = next;
      h.drag = true;
      mark(next);
    }
  }
  const current = phrase(trail);
  return (
    <div className="wrRace">
      <div
        className="wrBoard"
        role="group"
        aria-label="Word grid"
        onPointerMove={trace}
        onPointerUp={(e) => {
          const h = hand.current;
          if (!h || e.pointerId !== h.id) return;
          trace(e);
          hand.current = null;
          if (h.drag && h.chain.length >= 3) add(h.chain);
        }}
        onLostPointerCapture={(e) => {
          if (hand.current?.id === e.pointerId) hand.current = null;
        }}
      >
        {[...grid].map((c, i) => (
          <button
            key={i}
            aria-label={c.toUpperCase() + ' ' + (i + 1)}
            aria-pressed={trail.includes(i)}
            disabled={!left}
            onPointerDown={(e) => {
              if (!left || hand.current || e.button !== 0 || !e.isPrimary) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const chain = select(trail, i);
              hand.current = { id: e.pointerId, chain, drag: false };
              mark(chain);
              ask(false);
            }}
            onClick={(e) => {
              if (!e.detail && left) mark(select(trail, i));
            }}
          >
            {c.toUpperCase()}
            {trail.includes(i) && <small>{trail.indexOf(i) + 1}</small>}
          </button>
        ))}
      </div>
      <div className="wrRail">
        <div className="wrTimer">
          <span className={left < 11 ? 'wrLow' : ''}>
            <Clock3 size={19} />
            {left}s
          </span>
          <span>{found.length} found</span>
          <b>
            {points} {points === 1 ? 'pt' : 'pts'}
          </b>
        </div>
        <div className="wrTrack">
          <i style={{ width: (left / 90) * 100 + '%' }} />
        </div>
        <div className="wrPreview" role="status">
          {current.toUpperCase() ||
            (feedback && found.includes(feedback.toLowerCase())
              ? feedback + ' +' + wordPoints(feedback)
              : feedback === 'Already found'
                ? feedback
                : 'Swipe or tap letters')}
        </div>
        <div className="wrActions">
          <button aria-label="Clear word" disabled={!trail.length} onClick={() => mark([])}>
            <X size={19} />
          </button>
          <button aria-label="Undo letter" disabled={!trail.length} onClick={() => mark(trail.slice(0, -1))}>
            <Undo2 size={19} />
          </button>
          <button className="btn purple" disabled={trail.length < 3 || !ready} onClick={() => add(trail)}>
            Add word
          </button>
        </div>
        <div className="wrFound">
          {found.length
            ? [...found].reverse().map((w) => <span key={w}>{w}</span>)
            : 'Find 3+ letters. No tile repeats.'}
        </div>
        {confirm ? (
          <div className="wrConfirm">
            <button onClick={() => ask(false)}>Keep playing</button>
            <button
              disabled={!ready}
              onClick={() => send({ type: 'words', action: 'finish', round: m.round })}
            >
              Finish now
            </button>
          </div>
        ) : (
          <button className="textButton" disabled={!ready} onClick={() => ask(true)}>
            Finish early
          </button>
        )}
      </div>
    </div>
  );
}
export function WordsGame(ctx: Context) {
  const { m, seat, room, busy, local, send } = ctx;
  const s = m.words!,
    partner = room.players[1 - seat].name;
  if (m.revealed || m.finished) {
    const t = s.log[m.round];
    return (
      <div className="wrSummary">
        <Trophy color="#a36405" fill="#ffc843" size={42} />
        <h2>
          {m.finished
            ? m.winner < 0
              ? 'A tie!'
              : room.players[m.winner].name + ' wins!'
            : 'Time to compare'}
        </h2>
        <p>
          {m.finished
            ? 'Final score · ' + m.points.join(' – ')
            : 'A star adds two points for a word only you found.'}
        </p>
        {m.finished && s.log.length > 1 ? (
          <div className="wrTotals">
            {s.log.map((round, i) => (
              <div key={i}>
                <b>Race {i + 1}</b>
                {round.scores.join(' – ')}
                <span>{round.found.flat().sort((a, b) => b.length - a.length)[0] || '—'}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="wrResults">
            {room.players.map((p, i) => (
              <article key={i}>
                <Avatar index={p.avatar} size={36} />
                <h3>{p.name}</h3>
                <strong>
                  {t.scores[i]} {t.scores[i] === 1 ? 'point' : 'points'}
                </strong>
                <p>
                  {t.found[i].length} {t.found[i].length === 1 ? 'word' : 'words'} · {t.unique[i]} unique
                </p>
                <div>
                  {t.found[i].map((w) => (
                    <span key={w}>
                      {w}
                      {!t.found[1 - i].includes(w) ? ' ★' : ''}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
        {!m.finished && <NextStep {...ctx} />}
      </div>
    );
  }
  if (s.end && !s.done[seat]) return <WordGrid {...ctx} />;
  const waiting = s.ready[seat];
  return (
    <div className="wrReady">
      <div className="wrExample" aria-hidden>
        {[...'DATE'].map((c, i) => (
          <b key={i}>{c}</b>
        ))}
      </div>
      <h2>
        {s.done[seat] ? 'Words locked in' : local ? room.players[seat].name + '’s turn' : 'Ready to race?'}
      </h2>
      <p>Connect letters in any direction. Find words your partner misses for two bonus points each.</p>
      {waiting ? (
        <strong role="status">Waiting for {partner}…</strong>
      ) : (
        <>
          <span>
            {local
              ? 'Keep your grid private. You each get 90 seconds.'
              : s.ready[1 - seat]
                ? partner + ' is ready!'
                : 'The clock starts when you’re both ready.'}
          </span>
          <button
            className="btn purple"
            disabled={busy}
            onClick={() => send({ type: 'words', action: 'ready', round: m.round })}
          >
            <Clock3 size={19} />
            {local ? 'Start my 90 seconds' : 'Ready · 90 seconds'}
          </button>
        </>
      )}
    </div>
  );
}
