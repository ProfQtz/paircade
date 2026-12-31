'use client';
import { useState } from 'react';
import { Flame, Target, Wind } from 'lucide-react';
import { cannonArc, cannonOrigin } from '@/lib/cannon';
import { clamp, type Point } from '@/lib/sports20';
import type { Context } from './play';
import { AimSlider, Burst, SportsGame, useAim, useFlight } from './sports20';

export function CannonScore({ m }: Context) {
  const max = m.quick ? 3 : 6;
  return (
    <span className="headMini">
      <Target size={16} />
      {m.finished ? Math.ceil(m.cannon!.step / 2) : (m.cannon!.step >> 1) + 1} / {max}
    </span>
  );
}

function Summit({ ground }: { ground: number[] }) {
  const path = 'M' + ground.map((y, i) => i * 4 + ' ' + y).join('L');
  return (
    <>
      <defs>
        <linearGradient id="caSky" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#3d329d" />
          <stop offset=".5" stopColor="#eb7c99" />
          <stop offset="1" stopColor="#ffd896" />
        </linearGradient>
        <linearGradient id="caGround" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#8c495c" />
          <stop offset="1" stopColor="#442151" />
        </linearGradient>
        <pattern id="caStone" width="70" height="42" patternUnits="userSpaceOnUse">
          <path d="M7 11l8 -3 4 7 -10 2ZM36 26l14 -5 11 8 -13 5Z" fill="#271740" opacity=".38" />
          <path
            d="M37 25l12 -4M3 36h8"
            stroke="#fba388"
            opacity=".48"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </pattern>
      </defs>
      <rect width="480" height="300" fill="url(#caSky)" />
      <circle cx="385" cy="84" r="42" fill="#ffdc9b" />
      <path d="M0 138L57 103L89 138L169 83L253 167L336 114L389 183L438 128L480 92V300H0Z" fill="#a85b91" />
      <path d="M0 183L88 140L184 205L246 151L330 197L424 134L480 170V300H0Z" fill="#623f83" />
      <path
        d="M18 39h4M141 58h3M225 30h2M274 66h2M363 26h4M452 107h3"
        stroke="#fffcc1"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M42 63l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3ZM314 38l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z"
        fill="#ffe8c4"
      />
      <path d={path + 'V300H0Z'} fill="url(#caGround)" />
      <path d={path + 'V300H0Z'} fill="url(#caStone)" />
      <path
        d={path}
        transform="translate(0 9)"
        fill="none"
        stroke="#db8156"
        strokeWidth="9"
        strokeLinejoin="round"
      />
      <path d={path} fill="none" stroke="#6ec979" strokeWidth="10" strokeLinejoin="round" />
      <path
        d={path}
        transform="translate(0 -4)"
        fill="none"
        stroke="#c5f488"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </>
  );
}

function Launcher({
  centre,
  left,
  angle,
  heat,
}: {
  centre: Point;
  left: boolean;
  angle: number;
  heat: boolean;
}) {
  const colour = left ? '#ff6b9c' : '#54b0ff';
  return (
    <g
      transform={'translate(' + centre.x + ' ' + centre.y + ') scale(' + (left ? 1 : -1) + ' 1)'}
      stroke="#261641"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <g transform={'rotate(' + -angle + ')'}>
        <path d="M0 -8H30V8H0Z" fill="#565080" />
        <path d="M6 -4H28" stroke="#ccabe9" strokeLinecap="round" />
        <rect x="24" y="-11" width="9" height="22" rx="3" fill={heat ? '#fb8a24' : '#978dde'} />
      </g>
      <rect x="-24" y="4" width="46" height="17" rx="9" fill="#484273" />
      {[-13, 0, 13].map((x) => (
        <circle key={x} cx={x} cy="12" r="4" strokeWidth="1.6" fill="#e7d4ff" />
      ))}
      <path d="M-24 6L-24 -10Q-20 -26 -1 -23Q12 -21 17 -10L21 6Z" fill={colour} />
      <path d="M-20 -18L-18 -28L-10 -21M3 -21L9 -29L12 -15" fill={colour} />
      <ellipse cx="-1" cy="-7" rx="14" ry="9" fill="#fffaed" stroke="none" />
      <path d="M-8 -11v3M7 -11v3" strokeLinecap="round" strokeWidth="3.9" />
      <path d="M-3 -5q2 3 4 0 2 3 4 0" fill="none" strokeWidth="1.7" />
    </g>
  );
}

function Volley(ctx: Context) {
  const { m, room, local, seat, send, busy } = ctx,
    s = m.cannon!,
    { last } = s;
  const flight = useFlight(!!last, 1370);
  const active = !flight.playing && !m.finished && !busy && (local || m.turn === seat);
  const playing = flight.playing || m.finished ? last : undefined;
  const shooter = playing?.seat ?? m.turn;
  const [angle, rotate] = useState(s.prior[m.turn]?.angle ?? 47);
  const [power, charge] = useState(s.prior[m.turn]?.power ?? 86);
  const [boost, superShot] = useState(false);
  const surface = playing ?? s;
  const wind = surface.wind;
  const aim = playing ?? { angle, power, boost };
  const arc = cannonArc(shooter, surface, aim);
  const t = playing ? Math.min(1, flight.frame / 0.71) : 0;
  const burst = (flight.frame - 0.71) / 0.29;
  const ground = t === 1 ? s.ground : surface.ground;
  const place = cannonOrigin(shooter, ground);
  const i = Math.floor((arc.points.length - 1) * t);
  const ball = arc.points[i];
  const gestures = useAim(active, (p) => {
    const dx = Math.max(1, (p.x - place.x) * (shooter ? -1 : 1));
    const dy = Math.max(1, place.y - p.y);
    rotate(clamp(Math.round((180 * Math.atan2(dy, dx)) / Math.PI), 12, 68));
    charge(clamp(Math.round(28 + Math.hypot(dx, dy) / 2.9), 35, 100));
  });
  const result =
    last &&
    room.players[last.seat].name +
      (last.damage ? ' dealt ' + last.damage + ' damage!' : ' missed the target.');
  return (
    <SportsGame
      ctx={ctx}
      actor={shooter}
      flight={flight}
      ratio={480 / 300}
      trim={319}
      kicker={
        <b>
          <Wind size={17} /> Wind {Math.abs(wind)} {wind < 0 ? 'left' : 'right'}
        </b>
      }
      hint="Drag to aim or use the sliders. Reach 100 damage or lead after the last shot."
      result={result}
      fire={() => send({ type: 'cannon', step: s.step, angle, power, boost })}
      action={boost ? 'Fire super blast' : 'Fire'}
      field={
        <svg {...gestures} viewBox="0 0 480 300" role="img" aria-label="Two cannons on a changing hillside">
          <Summit ground={ground} />
          {[0, 1].map((id) => {
            const centre = cannonOrigin(id, ground);
            const hp = 100 - m.points[1 - id];
            return (
              <g key={id}>
                <Launcher
                  centre={centre}
                  left={id === 0}
                  angle={id === shooter ? aim.angle : (s.prior[id]?.angle ?? 42)}
                  heat={id === shooter && aim.boost}
                />
                <rect x={centre.x - 32} y={centre.y - 52} width="64" height="11" rx="5.5" fill="#362148" />
                <rect
                  x={centre.x - 30}
                  y={centre.y - 50}
                  width={(60 * hp) / 100}
                  height="7"
                  rx="3.5"
                  fill={id ? '#8ce4ff' : '#ff93b5'}
                />
              </g>
            );
          })}
          {active &&
            arc.points
              .slice(14, 95)
              .filter((_, n) => n % 6 === 0)
              .map((p, n) => (
                <circle key={n} cx={p.x} cy={p.y} r={3.8 - n * 0.11} fill="#fff7b6" opacity={1 - n / 19} />
              ))}
          {playing && (
            <>
              <polyline
                points={arc.points
                  .slice(0, i + 1)
                  .map((p) => p.x + ',' + p.y)
                  .join(' ')}
                fill="none"
                stroke="#ffed9f"
                strokeWidth="3"
                strokeDasharray="2 7"
                strokeLinecap="round"
                opacity=".76"
              />
              {t < 1 && (
                <circle
                  cx={ball.x}
                  cy={ball.y}
                  r={aim.boost ? 11 : 7}
                  fill={aim.boost ? '#ff6f4f' : '#f7ecff'}
                  stroke="#35124e"
                  strokeWidth="3"
                />
              )}
              {t === 1 && arc.hit && (
                <>
                  <circle
                    cx={ball.x}
                    cy={ball.y}
                    r={Math.sqrt(burst) * (aim.boost ? 70 : 45)}
                    fill="#ffec9a"
                    stroke="#ff7d3e"
                    strokeWidth="5"
                    opacity={1 - burst}
                  />
                  <Burst x={ball.x} y={ball.y} t={burst} size={aim.boost ? 94 : 58} />
                </>
              )}
            </>
          )}
        </svg>
      }
    >
      <div className="sport20Ranges">
        <AimSlider title="Angle" value={angle} set={rotate} lo={12} hi={68} unit="°" />
        <AimSlider title="Power" value={power} set={charge} lo={35} hi={100} unit="%" />
      </div>
      <button
        type="button"
        className="sport20Boost"
        aria-pressed={boost}
        disabled={s.used[m.turn]}
        onClick={() => superShot(!boost)}
      >
        <Flame size={18} />
        {s.used[m.turn] ? 'Super blast used' : 'Super blast · 1 left'}
      </button>
    </SportsGame>
  );
}

export function CannonGame(ctx: Context) {
  return <Volley key={ctx.m.key + ':' + ctx.m.cannon!.step} {...ctx} />;
}
