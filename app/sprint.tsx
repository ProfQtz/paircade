'use client';
import { useEffect, useMemo, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react';
import {
  ArrowRight,
  Brush,
  Check,
  ChevronRight,
  Circle,
  Eraser,
  EyeOff,
  LockKeyhole,
  Pencil,
  Redo2,
  Send,
  Slash,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Undo2,
  Zap,
} from 'lucide-react';
import { inks, type Stroke } from '@/lib/games';
import { hintStage, letterClue, maxInk, seconds } from '@/lib/sprint';
import type { Context } from './play';
import { NextStep } from './expanded';

const gold = <Star size={17} color="#a86317" fill="#ffce3c" aria-hidden />;
export function SprintScore({ m }: Context) {
  return (
    <span className="headMini" aria-label={m.score + ' stars'}>
      {gold}
      {m.score}
    </span>
  );
}
function Picker({ m, seat, room, send, busy, local }: Context) {
  const [word, setWord] = useState('');
  if (seat !== m.turn)
    return (
      <div className="ssPick ssWait" role="status">
        <span className="ssIcon">
          <Pencil size={30} />
        </span>
        <h2>Get ready to guess</h2>
        <p>
          {room.players[m.turn].name} is picking a word. Type guesses as the sketch appears. You can keep
          trying until the clock runs out.
        </p>
        <b>
          <Zap size={18} /> Solve before the first hint for a bonus star.
        </b>
      </div>
    );
  return (
    <div className="ssPick">
      <small>
        <EyeOff size={16} />
        For {room.players[m.turn].name} only
      </small>
      <h2>What will you draw?</h2>
      <p>
        {local
          ? 'Pick in secret, then show the screen to ' +
            room.players[1 - m.turn].name +
            '. They can type as you draw.'
          : 'Your partner will see your lines as you draw. No letters or numbers.'}
      </p>
      <div className="ssChoices">
        {m.options.map((w, i) => (
          <button
            key={w}
            disabled={busy}
            onClick={() => send({ type: 'sprint', action: 'pick', index: i, round: m.round })}
          >
            <span>
              <small>{['Easy', 'Tricky', 'Wild'][i]}</small>
              {w}
            </span>
            <b>
              {i + 2} {gold}
            </b>
            <ChevronRight size={18} />
          </button>
        ))}
      </div>
      <details>
        <summary>Draw your own word · 3 stars</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) send({ type: 'sprint', action: 'custom', word, round: m.round });
          }}
        >
          <input
            aria-label="Secret word or phrase"
            maxLength={24}
            placeholder="Try an inside joke"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button className="btn purple" disabled={busy || word.trim().length < 3}>
            Draw <ArrowRight size={16} />
          </button>
        </form>
      </details>
      <p className="ssNote">
        <Timer size={16} />
        Your 75 seconds start when you choose.
      </p>
    </div>
  );
}
function Marks({ lines }: { lines: Stroke[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <polyline
          key={i}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={l.points.join(' ')}
          strokeWidth={l.size}
          stroke={inks[l.ink]}
        />
      ))}
    </>
  );
}
function Recap(ctx: Context) {
  const { m, room } = ctx,
    s = m.sprint!,
    log = s.log;
  const solved = log.filter((l) => l.gain);
  if (m.finished)
    return (
      <section className="ssRecap">
        <span className="ssIcon">
          <Sparkles size={29} />
        </span>
        <h2>{solved.length} of 10 solved together</h2>
        <p>
          {m.score} stars · {solved.filter((x) => x.time < 25).length} speed bonuses
        </p>
        <div className="ssResults">
          {log.map((l, i) => (
            <div key={i}>
              <span>{room.players[l.artist].name} drew</span>
              <b>{l.word}</b>
              <strong>
                {l.gain ? l.time + 's · +' + l.gain : l.outcome === 'expired' ? 'Time up' : 'Skipped'}
              </strong>
            </div>
          ))}
        </div>
      </section>
    );
  const last = log[m.round];
  return (
    <div className="ssRecap">
      <small>
        {last.gain ? (
          <>
            <Check size={17} /> {room.players[1 - m.turn].name} got it in {last.time}s
          </>
        ) : last.outcome === 'skipped' ? (
          'Skipped'
        ) : (
          'Time’s up'
        )}
      </small>
      <h2>{m.target}</h2>
      {m.sketch.length > 0 && (
        <svg className="ssPaper" viewBox="0 0 480 300" role="img" aria-label={'Sketch of ' + m.target}>
          <Marks lines={m.sketch} />
        </svg>
      )}
      <p>
        {last.tries} {last.tries === 1 ? 'guess' : 'guesses'} · +{last.gain} stars
        {last.gain && last.time < 25 ? ' including the speed bonus' : ''}
      </p>
      <NextStep {...ctx} />
    </div>
  );
}
const colourNames = ['Black', 'Pink', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Eraser'];
const constrain = (v: number, max: number) => Math.round(Math.max(0, Math.min(max, v)));
type Tool = 'Pen' | 'Line' | 'Oval';
function Painter({ ctx, live }: { ctx: Context; live: boolean }) {
  const { m, send, busy, local } = ctx;
  const [lines, render] = useState(m.sketch),
    [undo, redo] = useState<Stroke[]>([]);
  const [saved, stash] = useState<Stroke[] | null>(null);
  const [ink, colour] = useState(0),
    [size, width] = useState(7),
    [tool, mode] = useState<Tool>('Pen');
  const [cursor, position] = useState({ x: 240, y: 150, down: false, keyboard: false });
  const pointer = useRef<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const current = useRef(lines),
    synced = useRef(lines);
  const transport = useRef({ send, busy, frame: m.sprint!.frame });
  useEffect(() => {
    transport.current = { send, busy, frame: m.sprint!.frame };
  }, [send, busy, m.sprint!.frame]);
  // Publish the latest whole frame, including the current stroke. A slow connection
  // coalesces intermediate points instead of blocking the artist's next movement.
  useEffect(() => {
    let closed = false,
      sending = false;
    if (!live) return;
    async function flush() {
      const canvas = current.current,
        controller = transport.current;
      if (closed || sending || controller.busy || synced.current === canvas) return;
      sending = true;
      const ok: unknown = await controller.send({
        type: 'sprint',
        action: 'ink',
        lines: canvas,
        frame: controller.frame + 1,
        round: m.round,
      });
      if (ok && !closed) synced.current = canvas;
      sending = false;
    }
    const interval = setInterval(flush, local ? 75 : 210);
    return () => {
      closed = true;
      clearInterval(interval);
    };
  }, [live, local, m.round]);
  const total = lines.reduce((a, l) => a + l.points.length, 0);
  const full = lines.length >= 180 || total > maxInk - 108;
  function update(next: Stroke[]) {
    current.current = next;
    render(next);
  }
  function mark(x: number, y: number, start: boolean) {
    const old = current.current,
      last = old.at(-1);
    if (start) {
      if (full) return;
      redo([]);
      stash(null);
      update([...old, { ink, size: ink === 7 ? 24 : size, points: [x, y, x, y] }]);
    } else if (last) {
      const a = last.points[0],
        b = last.points[1];
      let points: number[];
      if (tool === 'Line') points = [a, b, x, y];
      else if (tool === 'Oval')
        points = Array.from({ length: 49 }, (_, i) => [
          Math.round((a + x + (a - x) * Math.cos((i * Math.PI) / 24)) / 2),
          Math.round((b + y + (b - y) * Math.sin((i * Math.PI) / 24)) / 2),
        ]).flat();
      else {
        if (total >= maxInk || Math.hypot(last.points.at(-2)! - x, last.points.at(-1)! - y) < 1.8) return;
        points = [...last.points, x, y];
      }
      update([...old.slice(0, -1), { ...last, points }]);
    }
  }
  function draw(e: PointerEvent<SVGSVGElement>, start = false) {
    if (!live || !e.isPrimary) return;
    if (start) {
      if (full || e.button !== 0 || pointer.current !== null) return;
      position({ ...cursor, keyboard: false, down: false });
      e.currentTarget.setPointerCapture(e.pointerId);
      pointer.current = e.pointerId;
    } else if (pointer.current !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    mark(
      constrain(((e.clientX - box.left) * 480) / box.width, 480),
      constrain(((e.clientY - box.top) * 300) / box.height, 300),
      start,
    );
  }
  function releasePen(e: PointerEvent<SVGSVGElement>) {
    // A second finger lifting off the glass must not end the active stroke.
    if (pointer.current === e.pointerId) pointer.current = null;
  }
  function key(e: KeyboardEvent<SVGSVGElement>) {
    if (!live || pointer.current !== null || e.metaKey || e.ctrlKey || e.altKey) return;
    const step = e.shiftKey ? 2 : 10;
    const offset = {
      ArrowDown: [0, step],
      ArrowUp: [0, -step],
      ArrowRight: [step, 0],
      ArrowLeft: [-step, 0],
    }[e.key];
    if (!offset && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (offset) {
      const x = constrain(cursor.x + offset[0], 480),
        y = constrain(cursor.y + offset[1], 300);
      position({ ...cursor, x, y, keyboard: true });
      if (cursor.down) mark(x, y, false);
    } else if (!e.repeat) {
      if (!cursor.down && full) return;
      if (!cursor.down) mark(cursor.x, cursor.y, true);
      position({ ...cursor, down: !cursor.down, keyboard: true });
    }
  }
  const stop = () => {
    pointer.current = null;
    position({ ...cursor, keyboard: false, down: false });
  };
  return (
    <>
      <svg
        tabIndex={0}
        className="ssPaper ssCanvas"
        viewBox="0 0 480 300"
        role="application"
        aria-label="Drawing canvas. Drag to draw or use the arrow keys and space to lift or lower the pen."
        onPointerDown={(e) => draw(e, true)}
        onPointerMove={(e) => draw(e)}
        onPointerUp={(e) => {
          draw(e);
          releasePen(e);
        }}
        onPointerCancel={releasePen}
        onLostPointerCapture={releasePen}
        onKeyDown={key}
        onBlur={stop}
      >
        <Marks lines={lines} />
        {cursor.keyboard && (
          <circle
            cx={cursor.x}
            cy={cursor.y}
            r={7}
            stroke="#5735af"
            strokeWidth={2}
            fill={cursor.down ? inks[ink] : 'none'}
          />
        )}
      </svg>
      <div className="ssPalette">
        {inks.map((c, i) => (
          <button
            key={c}
            aria-pressed={i === ink}
            title={colourNames[i]}
            aria-label={colourNames[i]}
            onClick={() => {
              colour(i);
              if (i === 7) mode('Pen');
            }}
          >
            <span style={{ background: c }}>
              {i === 7 ? (
                <Eraser size={18} />
              ) : ink === i ? (
                <Check color={i === 3 ? '#392752' : 'white'} size={18} />
              ) : null}
            </span>
          </button>
        ))}
      </div>
      <div className="ssTools">
        <div>
          {(
            [
              ['Pen', Pencil],
              ['Line', Slash],
              ['Oval', Circle],
            ] as const
          ).map(([t, Icon]) => (
            <button
              key={t}
              title={t}
              aria-label={t}
              aria-pressed={tool === t && ink !== 7}
              onClick={() => {
                mode(t);
                if (ink === 7) colour(0);
              }}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
        <div>
          {[3, 7, 15].map((n) => (
            <button
              key={n}
              title={'Brush ' + n}
              aria-label={'Brush ' + n}
              aria-pressed={size === n}
              onClick={() => {
                width(n);
                if (ink === 7) colour(0);
              }}
            >
              <i style={{ height: n + 1, width: n + 1 }} />
            </button>
          ))}
        </div>
        <div>
          <button
            aria-label="Undo"
            title="Undo"
            disabled={!lines.length && !saved}
            onClick={() => {
              stop();
              if (saved) {
                update(saved);
                stash(null);
              } else {
                redo([...undo, lines.at(-1)!]);
                update(lines.slice(0, -1));
              }
            }}
          >
            <Undo2 size={18} />
          </button>
          <button
            aria-label="Redo"
            title="Redo"
            disabled={!undo.length}
            onClick={() => {
              stop();
              update([...lines, undo.at(-1)!]);
              redo(undo.slice(0, -1));
            }}
          >
            <Redo2 size={18} />
          </button>
          <button
            title="Clear"
            aria-label="Clear drawing"
            disabled={!lines.length}
            onClick={() => {
              stop();
              stash(lines);
              redo([]);
              update([]);
            }}
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
      {full && <p>Canvas full. Undo a stroke to make room.</p>}
      {cursor.keyboard && <p>Arrows move the pen. Space {cursor.down ? 'lifts' : 'lowers'} it.</p>}
      <div className="ssSkip">
        <span>{!local && synced.current !== lines ? 'Syncing…' : 'No letters or numbers'}</span>
        {confirm ? (
          <>
            <button onClick={() => setConfirm(false)}>Cancel</button>
            <button disabled={busy} onClick={() => send({ type: 'sprint', action: 'skip', round: m.round })}>
              Yes, skip
            </button>
          </>
        ) : (
          <button onClick={() => setConfirm(true)}>Skip word</button>
        )}
      </div>
    </>
  );
}

function GuessForm({ ctx, live }: { ctx: Context; live: boolean }) {
  const { m, busy, room, send } = ctx;
  const [guess, set] = useState('');
  const name = room.players[1 - m.turn].name;
  return (
    <form
      className="ssGuess"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!live || busy || !guess.trim()) return;
        const previous = guess;
        set('');
        const ok: unknown = await send({ type: 'sprint', round: m.round, action: 'guess', text: previous });
        if (!ok) set((v) => v || previous);
      }}
    >
      <input
        aria-label="Your guess"
        placeholder={ctx.local ? name + '’s guess' : 'Type a guess…'}
        maxLength={48}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        disabled={!live}
        value={guess}
        onChange={(e) => set(e.target.value)}
      />
      <button
        className="btn purple"
        aria-label="Guess"
        disabled={!live || busy || !guess.trim()}
        onPointerDown={(e) => e.preventDefault()}
      >
        <Send size={20} />
      </button>
    </form>
  );
}
function Live(ctx: Context) {
  const { m, room, local, send, seat } = ctx;
  const s = m.sprint!,
    artist = m.turn === seat,
    author = room.players[m.turn].name,
    partner = room.players[1 - m.turn].name;
  const end = useMemo(() => (local ? s.end : Date.now() + s.end - s.server), [local, s]);
  const [timestamp, tick] = useState(() => Date.now());
  const left = Math.min(seconds, Math.max(0, Math.ceil((end - timestamp) / 1000)));
  const live = left > 0;
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (local && !live) send({ type: 'sprint', action: 'timeout', round: m.round });
  }, [local, live, m.round, send]);
  const clue = local ? letterClue(m.target, hintStage(s.end, timestamp)) : s.mask;
  const bonus = left > 50;
  return (
    <div className="ssLive">
      <div className="ssTurn">
        <strong>
          {local ? author + ' draws · ' + partner + ' guesses' : artist ? 'You draw' : author + ' is drawing'}
        </strong>
        <b className={left <= 10 ? 'ssRush' : ''} role="timer">
          <Timer size={18} />
          {left}s
        </b>
      </div>
      <div className="ssBar">
        <i
          style={{
            width: (100 * left) / seconds + '%',
            background: left <= 10 ? '#fb5279' : bonus ? '#ffb334' : '#8964ed',
          }}
        />
      </div>
      <div className="ssWord">
        {artist && !local ? (
          <strong>
            <LockKeyhole size={15} /> {m.target}
          </strong>
        ) : (
          <span className="ssClue">{clue}</span>
        )}
        <b>
          {bonus && <Zap size={15} fill="#ffca43" color="#a96002" />}
          {s.reward + Number(bonus)} {gold}
        </b>
      </div>
      {artist ? (
        <Painter ctx={ctx} live={live} />
      ) : (
        <div className="ssWatching">
          <svg className="ssPaper" viewBox="0 0 480 300" role="img" aria-label="Live drawing">
            <Marks lines={m.sketch} />
          </svg>
          {!s.frame && (
            <p>
              <Brush size={22} /> Waiting for the first stroke…
            </p>
          )}
        </div>
      )}
      {(!artist || local) && <GuessForm ctx={ctx} live={live} />}
      <div className="ssFeed" aria-live="polite">
        {s.guesses.length === 0 ? (
          <span>
            {!live
              ? 'Time’s up'
              : bonus
                ? 'Guess before the first hint for a bonus star.'
                : left > 25
                  ? 'One more clue at 25 seconds.'
                  : 'Keep guessing!'}
          </span>
        ) : (
          s.guesses
            .slice()
            .reverse()
            .map((g, i) => (
              <div key={s.tries - i}>
                <span>{partner}</span>
                <b>{g.text}</b>
                <small className={g.near ? 'ssNear' : ''}>{g.near ? 'So close!' : 'Try again'}</small>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
export function SprintGame(ctx: Context) {
  const { m } = ctx;
  if (m.revealed || m.finished) return <Recap {...ctx} />;
  if (!m.sprint?.end) return <Picker {...ctx} />;
  return <Live {...ctx} />;
}
