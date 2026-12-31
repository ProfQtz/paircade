'use client';
import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { Crosshair, Trophy } from 'lucide-react';
import {
  aimAt,
  house,
  origin,
  rinkHeight,
  rinkWidth,
  rinkScore,
  slide,
  ticks,
  type Rink,
  type Shot,
  type Stone,
} from '@/lib/rink';
import { NextStep, Scoreboard } from './expanded';
import { PixelStars } from './bits';
import type { Context } from './play';

const colours = ['#f34282', '#586de6'];
const ink = ['#97204e', '#313d97'];
const initialShot: Shot = { type: 'shoot', angle: 0, power: 60 };
function Puck({ stone }: { stone: Stone }) {
  const { x, y, seat } = stone;
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <ellipse cy="4" rx="13" ry="12" fill="#233f7a" opacity=".15" />
      <circle r="13" fill={ink[seat]} />
      <circle r="11.4" cy="-1.6" fill={colours[seat]} stroke="white" strokeWidth="1.5" />
      <path
        d="M-8 -4 Q-4 -12 5 -9"
        stroke="white"
        strokeOpacity=".55"
        strokeLinecap="round"
        strokeWidth="2.5"
        fill="none"
      />
      <rect
        x="-7"
        y="-5"
        width="14"
        height="7"
        rx="3"
        fill={ink[seat]}
        transform={seat ? 'rotate(40)' : 'rotate(-40)'}
      />
      <rect
        x="-6"
        y="-5"
        width="12"
        height="3"
        rx="1.5"
        fill="white"
        transform={seat ? 'rotate(40)' : 'rotate(-40)'}
      />
    </g>
  );
}
function Ice({ round }: { round: number }) {
  const { x, y } = house(round);
  return (
    <>
      <defs>
        <linearGradient id="curlIce" x1="0" x2="0.4" y1="0" y2="1">
          <stop stopColor="#c8eaff" />
          <stop offset=".5" stopColor="#effbff" />
          <stop offset="1" stopColor="#ccecff" />
        </linearGradient>
        <pattern id="curlSnow" width="90" height="90" patternUnits="userSpaceOnUse">
          <path d="M16 17 h6 M19 14v6 M76 61h10 M81 56v10" stroke="white" strokeWidth="2" />
          <circle cx="39" cy="70" r="1.6" fill="#aacbe9" />
          <circle cx="55" cy="23" r="2" fill="white" />
        </pattern>
      </defs>
      <rect width="300" height="394" fill="url(#curlIce)" />
      <path
        d="M0 178 300 10v41L0 219zM0 229 300 61v10L0 239zM0 347 300 179v79L55 394H0z"
        fill="white"
        opacity=".35"
      />
      <rect width="300" height="394" fill="url(#curlSnow)" opacity=".85" />
      <path
        d={'M0 ' + y + 'H300 M' + x + ' 0V394'}
        stroke="#b0d6ee"
        strokeWidth="1.7"
        strokeDasharray="5 5"
      />
      <path d="M0 284H300" stroke="white" strokeWidth="8" />
      <path d="M0 284H300" stroke="#f9a1c0" strokeWidth="4" />
      <path d="M0 355H300" stroke="#93c5e9" strokeWidth="3" />
      <g transform={'translate(' + x + ' ' + y + ')'} stroke="white" strokeWidth="3">
        <circle r="79" fill="#8976eb" />
        <circle r="53" fill="#57bdf1" />
        <circle r="27" fill="#ff719e" />
        <path d="M0 12L-11 1C-20 -10 -7 -17 0 -8C7 -17 20 -10 11 1Z" fill="white" stroke="none" />
      </g>
      <path
        d="M16 372q0 6 7 6h12M284 22q0 -6 -7 -6h-12"
        stroke="white"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </>
  );
}

function aimGuide(stones: Stone[], seat: number, shot: Shot) {
  const frames: Stone[][] = [];
  slide(stones, seat, shot.angle, shot.power, frames);
  const path: Stone[] = [];
  // Show the approach including bank shots, but leave the result of any hit a surprise.
  for (const frame of frames) {
    path.push(frame[frame.length - 1]);
    if (stones.some((s, i) => s.x !== frame[i].x || s.y !== frame[i].y)) break;
  }
  return path;
}

function useReplay(rink: Rink) {
  const { stones, last } = rink;
  const count = stones.length;
  const [complete, finish] = useState(count);
  const [step, advance] = useState(0);
  const frames = useMemo(() => {
    const list: Stone[][] = [];
    if (last && complete !== count)
      slide(last.from, stones[count - 1].seat, last.angle, last.power, list);
    return list;
  }, [complete, count, last, stones]);
  const playing = frames.length > 0;
  const end = frames.length - 1;
  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish(count);
      return;
    }
    let timer = 0;
    const start = performance.now();
    function play(now: number) {
      const i = Math.floor(((now - start) * ticks) / 1000);
      if (i >= end) {
        advance(0);
        finish(count);
        return;
      }
      advance(Math.max(i, 0));
      timer = requestAnimationFrame(play);
    }
    timer = requestAnimationFrame(play);
    return () => cancelAnimationFrame(timer);
  }, [count, playing, end]);
  return { playing, visible: frames[step] ?? stones };
}

export function Curling(ctx: Context) {
  const { m, send, room, busy, local, seat } = ctx;
  const rink = m.rink!,
    stones = rink.stones,
    count = stones.length;
  const { playing, visible } = useReplay(rink);
  const [choice, change] = useState({ number: -1, shot: initialShot });
  const shot = choice.number === count ? choice.shot : initialShot;
  const canAim = !m.revealed && !playing && (local || seat === m.turn);
  const guide = useMemo(
    () => (canAim ? aimGuide(stones, m.turn, shot) : []),
    [stones, m.turn, shot, canAim],
  );
  const end = guide.at(-1);
  const name = (i: number) => room.players[i].name;
  function aim(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) * rinkWidth) / box.width;
    const y = ((e.clientY - box.top) * rinkHeight) / box.height;
    change({ number: count, shot: aimAt(stones, x, y) });
  }
  if (m.finished) {
    const winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
    return (
      <div className="endScene" role="status">
        <Trophy size={50} color="#c67d15" fill="#ffdd68" />
        <h2>
          {winner < 0 ? 'A tie on the ice!' : name(winner) + ' wins!'}
          <PixelStars />
        </h2>
        <Scoreboard ctx={ctx} active={winner} />
        <p>Final scores after three rounds.</p>
      </div>
    );
  }
  const liveSeat = playing ? 1 - m.turn : m.turn;
  const scores = rinkScore(stones, m.round);
  const settled = m.revealed && !playing;
  const status = playing
    ? name(liveSeat) + ' slides…'
    : settled
      ? 'Round complete'
      : !local && seat === m.turn
        ? 'Your turn'
        : name(m.turn) + '’s turn';
  const title = stones
    .map((s) => name(s.seat) + ' at ' + Math.round(s.x) + ', ' + Math.round(s.y))
    .join('. ');
  return (
    <section className="curlGame">
      <div className={'curlIce' + (canAim && !busy ? ' aiming' : '')}>
        <svg
          viewBox="0 0 300 394"
          role="img"
          aria-label={'Curling rink. Target centre at ' + house(m.round).x + ', 103. ' + title}
          onPointerDown={(e) => {
            if (!canAim || busy || !e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            aim(e);
          }}
          onPointerMove={(e) => {
            if (canAim && !busy && e.currentTarget.hasPointerCapture(e.pointerId)) aim(e);
          }}
        >
          <Ice round={m.round} />
          {end && (
            <>
              <polyline
                fill="none"
                stroke={ink[m.turn]}
                strokeLinecap="round"
                strokeWidth="3"
                strokeDasharray="1 9"
                points={guide.map((s) => s.x + ',' + s.y).join(' ')}
              />
              <circle
                cx={end.x}
                cy={end.y}
                r="13"
                fill="white"
                fillOpacity=".5"
                strokeWidth="2.5"
                stroke={ink[m.turn]}
                strokeDasharray="4 3"
              />
              <circle cx={end.x} cy={end.y} r="3.4" fill={ink[m.turn]} />
            </>
          )}
          {visible.map((s, i) => (
            <Puck stone={s} key={i} />
          ))}
          {!m.revealed && !playing && <Puck stone={{ ...origin(stones), seat: m.turn }} />}
        </svg>
      </div>
      <div className="curlPanel">
        <div className="curlStatus" aria-live="polite">
          <h2>{status}</h2>
          {!settled && <span>Shot {playing ? count : count + 1} of 4</span>}
        </div>
        <div className="curlNames">
          {room.players.map((p, i) => (
            <span className={'side' + i} key={i}>
              <i className="owner-dot" />
              <b>{p.name}</b>
              {settled && <strong>+{scores[i]}</strong>}
            </span>
          ))}
        </div>
        {settled ? (
          <>
            <p className="curlSummary">
              {scores[0] === scores[1]
                ? 'Even this round!'
                : name(Number(scores[1] > scores[0])) + ' takes this round!'}
            </p>
            <NextStep {...ctx} />
          </>
        ) : (
          <>
            <p className="curlPrompt">
              {canAim
                ? 'Tap or drag on the ice to aim.'
                : playing
                  ? 'Watch the stones settle.'
                  : 'Your partner is lining up a shot.'}
            </p>
            <div className="curlInputs">
              <label>
                Angle <b>{shot.angle}°</b>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={shot.angle}
                  aria-label="Angle"
                  aria-valuetext={
                    shot.angle === 0
                      ? 'Straight'
                      : Math.abs(shot.angle) + ' degrees ' + (shot.angle < 0 ? 'left' : 'right')
                  }
                  disabled={!canAim || busy}
                  onChange={(e) => change({ number: count, shot: { ...shot, angle: +e.target.value } })}
                />
              </label>
              <label>
                Power <b>{shot.power}%</b>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={shot.power}
                  aria-label="Power"
                  aria-valuetext={shot.power + ' percent'}
                  disabled={!canAim || busy}
                  onChange={(e) => change({ number: count, shot: { ...shot, power: +e.target.value } })}
                />
              </label>
            </div>
            <button className="btn purple" disabled={!canAim || busy} onClick={() => send(shot)}>
              <Crosshair size={19} />
              Launch
            </button>
          </>
        )}
        <div className="curlLegend">
          {['Inner', 'Middle', 'Outer'].map((label, i) => (
            <span key={label}>
              <b>{3 - i}</b>
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
