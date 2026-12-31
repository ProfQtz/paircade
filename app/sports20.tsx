'use client';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { clamp, type Point } from '@/lib/sports20';
import type { Context } from './play';

export function useFlight(last: boolean, duration: number) {
  const [frame, update] = useState(last ? 0 : 1);
  const [replay, restart] = useState(0);
  useEffect(() => {
    if (!last) return;
    // Respect reduced motion on turn changes, but honour an explicit Replay.
    if (replay === 0 && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    function tick(now: number) {
      const t = clamp((now - start) / duration, 0, 1);
      update(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [last, duration, replay]);
  return {
    frame,
    playing: frame < 1,
    replay: () => {
      update(0);
      restart((x) => x + 1);
    },
  };
}

// Screen coordinates are mapped to SVG user units even after device rotation.
export function useAim(active: boolean, handle: (p: Point, start: Point, release: boolean) => void) {
  const start = useRef<(Point & { id: number }) | null>(null);
  function point(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect(),
      v = e.currentTarget.viewBox.baseVal;
    return { x: ((e.clientX - r.left) * v.width) / r.width, y: ((e.clientY - r.top) * v.height) / r.height };
  }
  function clear(e: PointerEvent<SVGSVGElement>) {
    if (start.current?.id === e.pointerId) start.current = null;
  }
  return {
    onPointerDown(e: PointerEvent<SVGSVGElement>) {
      if (!active || !e.isPrimary || start.current || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const p = point(e);
      start.current = { ...p, id: e.pointerId };
      handle(p, p, false);
    },
    onPointerMove(e: PointerEvent<SVGSVGElement>) {
      if (active && start.current?.id === e.pointerId) handle(point(e), start.current, false);
    },
    onPointerUp(e: PointerEvent<SVGSVGElement>) {
      if (active && start.current?.id === e.pointerId) handle(point(e), start.current, true);
      clear(e);
    },
    onLostPointerCapture: clear,
    onPointerCancel: clear,
  };
}

type Layout = {
  ctx: Context;
  flight: ReturnType<typeof useFlight>;
  actor: number;
  ratio: number;
  field: ReactNode;
  kicker?: ReactNode;
  children: ReactNode;
  hint: string;
  action: string;
  fire: () => void;
  result?: string;
  record?: ReactNode;
  trim?: number;
};

export function SportsGame({
  ctx: { m, room, seat, local, busy },
  flight,
  actor,
  field,
  ratio,
  kicker,
  children,
  hint,
  result,
  action,
  fire,
  record,
  trim = 235,
}: Layout) {
  const winner = m.finished && !flight.playing;
  const active = !flight.playing && !winner && (local || seat === m.turn);
  const name = (id: number) => room.players[id].name;
  const who = local || actor !== seat ? name(actor) + '’s turn' : 'Your turn';
  return (
    <div className="sport20" style={{ '--aspect': ratio, '--trim': trim + 'px' } as CSSProperties}>
      <div className="sport20Field" data-active={active && !busy}>
        {field}
      </div>
      <div className="sport20Panel">
        <div className="sport20Scores">
          {room.players.map((p, i) => (
            <div key={i} data-lit={winner ? i === m.winner : i === actor}>
              <span>{p.name}</span>
              <strong>{m.points[i]}</strong>
            </div>
          ))}
        </div>
        {record}
        <div className="sport20Lead" role="status" aria-live="polite">
          <strong>
            {winner ? (
              <>
                <Trophy size={21} color="#a76409" fill="#ffdb66" />
                {m.winner < 0 ? 'It’s a draw!' : name(m.winner) + ' wins!'}
              </>
            ) : flight.playing ? (
              name(actor) + ' in action…'
            ) : (
              who
            )}
          </strong>
          {!winner && kicker}
        </div>
        {active && children}
        {!flight.playing && (
          <div className="sport20Actions">
            {result && (
              <button type="button" className="sport20Replay" onClick={flight.replay} disabled={busy}>
                <RotateCcw size={17} /> Replay
              </button>
            )}
            {active && (
              <button type="button" className="btn purple" disabled={busy} onClick={fire}>
                {action}
              </button>
            )}
          </div>
        )}
        {!flight.playing && result && (
          <p className="sport20Result" role="status">
            {result}
          </p>
        )}
        {active && <p className="sport20Hint">{hint}</p>}
      </div>
    </div>
  );
}

export function AimSlider({
  title,
  value,
  lo,
  hi,
  set,
  unit = '',
}: {
  title: string;
  value: number;
  lo: number;
  hi: number;
  set: (n: number) => void;
  unit?: string;
}) {
  return (
    <label className="sport20Slider">
      {title}
      <input
        aria-label={title}
        type="range"
        min={lo}
        max={hi}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
      />
      <span>
        {value}
        {unit}
      </span>
    </label>
  );
}

export function Burst({ x, y, t, size = 48 }: Point & { t: number; size?: number }) {
  if (t <= 0 || t >= 1) return null;
  return (
    <g opacity={1 - t ** 2} transform={'translate(' + x + ' ' + y + ')'}>
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          d="M0 0l0 8"
          stroke={['#ffe456', '#fff', '#83f9e9', '#ff83ac'][i % 4]}
          strokeWidth={4}
          strokeLinecap="round"
          transform={
            'rotate(' +
            ((i * 360) / 14 + t * 25) +
            ') translate(0 ' +
            (12 + size * Math.sqrt(t) * (1 - (i % 3) / 8)) +
            ')'
          }
        />
      ))}
    </g>
  );
}
