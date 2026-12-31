'use client';
import { useState } from 'react';
import { Wind, Goal } from 'lucide-react';
import { cupRack } from '@/lib/pong';
import { clamp, type Point } from '@/lib/sports20';
import type { Context } from './play';
import { Burst, SportsGame, useAim, useFlight } from './sports20';

export function PongScore({ m }: Context) {
  const s = m.pong!,
    max = m.quick ? 6 : 12;
  return (
    <span className="headMini">
      <Goal size={17} />
      {m.finished ? Math.ceil(s.step / 2) : Math.floor(s.step / 2) + 1} / {max}
    </span>
  );
}

function Pier() {
  return (
    <>
      <defs>
        <linearGradient id="pcpSky" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#8d4b9d" />
          <stop offset=".6" stopColor="#ff877c" />
          <stop offset="1" stopColor="#ffc96a" />
        </linearGradient>
        <linearGradient id="pcpSea" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#5ad6db" />
          <stop offset="1" stopColor="#105694" />
        </linearGradient>
        <linearGradient id="pcpTable" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#0a8c9d" />
          <stop offset="1" stopColor="#32e1bc" />
        </linearGradient>
        <radialGradient id="pcpBall" cx=".3" cy=".28" r=".73">
          <stop stopColor="white" />
          <stop offset=".7" stopColor="#fffddf" />
          <stop offset="1" stopColor="#ffd299" />
        </radialGradient>
      </defs>
      <rect width="360" height="67" fill="url(#pcpSky)" />
      <circle cx="180" cy="50" r="31" fill="#ffefa0" />
      <path d="M0 26q23 -19 60 11t52 6l31 24H0ZM360 26q-18 14 -47 6t-67 35h114Z" fill="#5c3a84" />
      <rect y="66" width="360" height="276" fill="url(#pcpSea)" />
      <path d="M0 2Q165 47 360 2" fill="none" stroke="#3b2b56" strokeWidth="2" />
      {[15, 54, 97, 140, 183, 226, 269, 312, 351].map((x, i) => (
        <g key={x} transform={'translate(' + x + ' ' + (6 + (x * (360 - x)) / 1440) + ')'}>
          <circle r="8" opacity=".24" fill="#fffa9c" />
          <circle r="4" fill={i % 2 ? '#fff599' : '#ffb5d2'} />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(360 0) scale(-1 1)' : ''}>
          <path
            d="M0 76h31M22 88h18M3 106h20M12 128h16M5 157h31M1 185h17"
            stroke="#bcfdff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".65"
          />
          <path d="M-8 235L51 48H180V342H-8Z" fill="#332e67" />
        </g>
      ))}
      <path d="M-30 345L55 47H305L390 345Z" fill="url(#pcpTable)" stroke="#fbfcde" strokeWidth="5" />
      <path d="M-10 246H370M180 45V340" stroke="#a2ffed" strokeWidth="3" />
      <path d="M292 48L372 337H300L263 48ZM253 48L291 337H279L246 48Z" opacity=".06" fill="#fff" />
    </>
  );
}

function Cup({ p, sunk, pink }: { p: Point; sunk: boolean; pink: boolean }) {
  const hue = pink ? '#ff558a' : '#69a7ff';
  return (
    <g transform={'translate(' + p.x + ' ' + p.y + ')'}>
      <ellipse rx="34" ry="13" cy="27" fill="#044b6f" opacity=".3" />
      {sunk ? (
        <g>
          <ellipse
            rx="26"
            ry="12"
            cy="26"
            stroke="#cbfff6"
            strokeDasharray="5 4"
            strokeWidth="2"
            fill="none"
          />
          <path d="M-7 26l5 4 10 -9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <>
          <path d="M-32 0L-26 25C-25 42 25 42 26 25L32 0Z" fill={hue} stroke="#332558" strokeWidth="3" />
          <path d="M-28 12Q0 33 28 12L26 23Q0 44 -26 23Z" fill="#fff" opacity=".64" />
          <ellipse rx="34" ry="19.5" fill="#fff" stroke="#332558" strokeWidth="3" />
          <ellipse rx="29" ry="15" fill={pink ? '#992754' : '#234eae'} />
          <ellipse rx="25" ry="10" cy="5" fill={hue} />
          <path d="M-15 3L-7 1M8 7h5" stroke="white" opacity=".65" strokeLinecap="round" strokeWidth="3" />
        </>
      )}
    </g>
  );
}

function CupRound(ctx: Context) {
  const { m, room, local, seat, send, busy } = ctx,
    s = m.pong!,
    { last } = s;
  const flight = useFlight(!!last, 1260);
  const active = !flight.playing && !m.finished && (local || seat === m.turn) && !busy;
  const [aim, setAim] = useState<Point>({ x: 180, y: m.quick ? 162 : 181 });
  const playing = flight.playing || m.finished ? last : undefined;
  const shooter = playing?.seat ?? m.turn;
  const wind = playing?.wind ?? s.wind;
  const target = playing ? { x: playing.x - wind, y: playing.y } : aim;
  const launch = (p: Point) => {
    if (active) send({ type: 'pong', step: s.step, ...p });
  };
  const offset = (x: number, y: number) => ({
    x: clamp(Math.round(x), 30, 330),
    y: clamp(Math.round(y), 32, 230),
  });
  const gestures = useAim(active, (p, start, release) => {
    const flick = start.y >= 248;
    if (flick && start.y - p.y < 32) return;
    const adjusted = flick ? offset(180 + p.x - start.x, 285 + p.y - start.y) : offset(p.x, p.y);
    setAim(adjusted);
    if (release && flick) launch(adjusted);
  });
  const t = playing ? Math.min(1, flight.frame / 0.74) : 0;
  const down = Math.max(0, (flight.frame - 0.74) / 0.26);
  const x = 180 + (target.x - 180) * t + wind * t ** 2;
  const y = 285 + (target.y - 285) * t - 213 * t * (1 - t);
  const sink = playing && playing.cup >= 0;
  const outcome = last && (last.cup >= 0 ? ' sank a cup!' : ' missed by a splash.');
  const result = last && room.players[last.seat].name + outcome;
  return (
    <SportsGame
      ctx={ctx}
      actor={shooter}
      ratio={360 / 330}
      flight={flight}
      result={result}
      kicker={
        <b>
          <Wind size={17} /> Wind {Math.abs(wind)} {wind < 0 ? 'left' : 'right'}
        </b>
      }
      hint="Flick up from the ball or tap to aim and press Throw. Aim against the wind."
      action="Throw"
      fire={() => launch(aim)}
      field={
        <svg
          viewBox="0 0 360 330"
          {...gestures}
          role="img"
          aria-label="Cup rack. Use the arrow keys to aim and Enter to throw."
          tabIndex={active ? 0 : -1}
          onKeyDown={(e) => {
            if (!active) return;
            if (e.key === 'Enter') launch(aim);
            else if (e.key.startsWith('Arrow')) {
              e.preventDefault();
              const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
              const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
              setAim(offset(aim.x + dx * 5, aim.y + dy * 5));
            }
          }}
        >
          <Pier />
          {cupRack(m.quick).map((p, i) => (
            <Cup
              key={i}
              p={p}
              pink={shooter === 1}
              sunk={s.sunk[shooter].includes(i) && !(playing?.cup === i && t < 1)}
            />
          ))}
          {active && (
            <g fill="none" strokeLinecap="round">
              <path
                d={'M180 275L' + target.x + ' ' + target.y}
                stroke="white"
                strokeWidth="3"
                strokeDasharray="2 7"
              />
              <circle cx={target.x} cy={target.y} r="12" stroke="#422658" strokeWidth="5" />
              <circle cx={target.x} cy={target.y} r="12" stroke="#ffff99" strokeWidth="3" />
              <circle cx={target.x} cy={target.y} r="3.5" fill="white" stroke="#20153c" strokeWidth="1.8" />
              <path
                d={'M' + target.x + ' ' + (target.y + 22) + 'h' + wind}
                stroke="#ffe974"
                strokeWidth="3.5"
              />
            </g>
          )}
          <ellipse
            cx={x}
            cy={310 + (target.y - 285) * t}
            rx={22 - 10 * t}
            ry="6"
            fill="#004478"
            opacity=".48"
          />
          {(!sink || down < 0.4) && (
            <circle
              cx={x}
              cy={y + (sink ? 25 * down : -72 * down * (1 - down))}
              r={(24 - t * 12) * (sink ? 1 - down : 1)}
              fill="url(#pcpBall)"
              stroke="#422551"
              strokeWidth="2.5"
            />
          )}
          {sink && <Burst x={x} y={y} t={down} />}
        </svg>
      }
    >
      <div className="sport20Marks">
        {cupRack(m.quick).map((_, i) => (
          <div key={i} data-active={!s.sunk[m.turn].includes(i)}>
            {s.sunk[m.turn].includes(i) ? '✓' : i + 1}
          </div>
        ))}
      </div>
    </SportsGame>
  );
}

export function PongGame(ctx: Context) {
  return <CupRound key={ctx.m.key + ':' + ctx.m.pong!.step} {...ctx} />;
}
