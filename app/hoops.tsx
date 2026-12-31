'use client';
import { useEffect, useRef, useState } from 'react';
import { CircleDot, Shuffle, Target } from 'lucide-react';
import { hoopFlight, hoopPeriod, hoopPosition } from '@/lib/hoops';
import { clamp } from '@/lib/sports20';
import { AimSlider, Burst, SportsGame, useAim, useFlight } from './sports20';
import type { Context } from './play';

export function HoopsScore({ m }: Context) {
  return (
    <span className="headMini">
      <CircleDot size={17} />
      {m.points.join(' – ')}
    </span>
  );
}

function Rooftop() {
  return (
    <>
      <defs>
        <linearGradient id="hrSky" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#301f70" />
          <stop offset=".5" stopColor="#9e50bc" />
          <stop offset="1" stopColor="#ff8c8a" />
        </linearGradient>
        <linearGradient id="hrCourt" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#48267c" />
          <stop offset="1" stopColor="#7841d5" />
        </linearGradient>
        <radialGradient id="hrOrange" cx=".38" cy=".24" r=".82">
          <stop stopColor="#ffcf65" />
          <stop offset=".78" stopColor="#ff7129" />
          <stop offset="1" stopColor="#e04131" />
        </radialGradient>
        <pattern id="hrWindows" patternUnits="userSpaceOnUse" width="14" height="20">
          <path fill="#b89bfc" d="M3 4h3v5h-3ZM9 10h3v6H9Z" />
        </pattern>
        <pattern id="hrNet" width="11" height="12" patternUnits="userSpaceOnUse">
          <path stroke="white" strokeWidth="1.6" d="M0 0L11 12M11 0L0 12" />
        </pattern>
      </defs>
      <rect width="360" height="205" fill="url(#hrSky)" />
      <circle cx="286" cy="38" r="20" fill="#ffebaa" />
      <path
        d="M20 29h4m12 18h2M135 22h3M87 15h2M200 38h3M327 54h4M246 14h1"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {Array.from({ length: 13 }, (_, i) => {
        const y = 89 + Math.sin(i * 4) * 36 + (i % 3) * 16;
        return (
          <g key={i}>
            <rect x={i * 29} y={y} width="30" height={200 - y} fill={i % 2 ? '#543282' : '#322467'} />
            <rect x={i * 29 + 3} y={y + 6} width="22" height={194 - y} fill="url(#hrWindows)" opacity=".58" />
          </g>
        );
      })}
      <path d="M0 197h360v123H0Z" fill="url(#hrCourt)" />
      <path d="M0 197h360M40 320l80 -123M320 320L240 197M36 265h288" stroke="#bc8eff" strokeWidth="3" />
      <ellipse cx="180" cy="227" rx="70" ry="22" fill="#ff5f9c" stroke="#ffe2f8" strokeWidth="3" />
      <path d="M5 188V38M355 188V38" stroke="#39f2fa" strokeWidth="10" strokeLinecap="round" />
      <path d="M5 188V38M355 188V38" stroke="white" strokeWidth="3" />
      <path d="M18 70H342" stroke="#301e52" strokeWidth="9" strokeLinecap="round" />
      <path d="M18 70H342" stroke="#ef8aff" strokeWidth="3" />
    </>
  );
}

function Basket() {
  return (
    <>
      <rect
        x="-54"
        y="39"
        width="108"
        height="68"
        rx="9"
        fill="#c4ffff"
        fillOpacity=".92"
        stroke="#261452"
        strokeWidth="4"
      />
      <rect x="-22" y="66" width="44" height="31" fill="#8edef9" stroke="#fff" strokeWidth="4" />
      <path d="M-34 107L-24 143H24L34 107Z" fill="url(#hrNet)" stroke="#fff" strokeWidth="2" />
      <ellipse cy="105" rx="35" ry="9" stroke="#301946" strokeWidth="9" fill="#2f165c" />
      <ellipse cy="105" rx="35" ry="9" stroke="#ff6538" strokeWidth="5" fill="none" />
    </>
  );
}

function Basketball({ x, y, r, turn }: { x: number; y: number; r: number; turn: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + r / 25 + ') rotate(' + turn + ')'}
      stroke="#2b1935"
      strokeWidth="2.5"
    >
      <circle r="25" fill="url(#hrOrange)" />
      <path d="M0 -25V25M-25 0H25M-15 -20Q4 0 -15 20M15 -20Q-4 0 15 20" fill="none" />
    </g>
  );
}

function Shot(ctx: Context) {
  const { m, room, seat, local, busy, send } = ctx;
  const s = m.hoops!,
    { last } = s;
  const [aim, aimAt] = useState(180);
  const [bank, trick] = useState(false);
  const flight = useFlight(!!last, hoopFlight(last?.bank ?? false) + 420);
  const active = !flight.playing && !m.finished && (local || m.turn === seat) && !busy;
  const playing = flight.playing || m.finished ? last : undefined;
  const phase = useRef(0);
  const net = useRef<SVGGElement>(null);
  const period = hoopPeriod(s.step);
  useEffect(() => {
    if (playing || !net.current) return;
    // The rim is the timing control. Keep its speed in sync with scoring even when replays are off.
    const start = performance.now();
    let token = 0;
    const move = (now: number) => {
      const unit = ((now - start) / period) % 1;
      phase.current = Math.floor(10000 * Math.max(0, unit));
      const x = hoopPosition(phase.current, s.step, 0);
      net.current?.setAttribute('transform', 'translate(' + x + ' 0)');
      token = requestAnimationFrame(move);
    };
    move(start);
    return () => cancelAnimationFrame(token);
  }, [period, playing, s.step]);
  const gestures = useAim(active, (p) => aimAt(clamp(Math.round(p.x), 66, 294)));
  const flyingTime = hoopFlight(!!playing?.bank);
  const ms = playing ? (flyingTime + 420) * flight.frame : 0;
  const t = Math.min(1, ms / flyingTime);
  const post = Math.max(0, (ms - flyingTime) / 420);
  const xAim = playing?.aim ?? aim;
  const side = xAim < 180 ? 20 : 340;
  const banking = playing?.bank ?? bank;
  const rim = playing ? hoopPosition(playing.phase, playing.step, ms) : 180;
  const scored = !!playing?.value;
  // Use the same constant horizontal speeds and gravity for the guide and the flight.
  function position(progress: number) {
    const x = banking
      ? progress < 0.42
        ? 180 + ((side - 180) * progress) / 0.42
        : side + ((xAim - side) * (progress - 0.42)) / 0.58
      : 180 + (xAim - 180) * progress;
    return { x, y: 262 - 157 * progress - 407 * progress * (1 - progress) };
  }
  const { x, y } = position(t);
  const actor = playing?.seat ?? m.turn;
  const result =
    last &&
    room.players[last.seat].name +
      (last.value === 3 ? ' banks it! +3' : last.value ? ' scores! +2' : ' missed this one.');
  return (
    <SportsGame
      ctx={ctx}
      actor={actor}
      flight={flight}
      ratio={360 / 310}
      trim={288}
      kicker={<b>{banking ? 'Wall bank · 3 pts' : 'Direct · 2 pts'}</b>}
      hint="Tap to aim. Shoot just before the hoop reaches your marker. Banks take longer."
      result={result}
      fire={() => send({ type: 'hoops', step: s.step, phase: phase.current, aim, bank })}
      action={bank ? 'Bank shot' : 'Shoot'}
      field={
        <svg viewBox="0 0 360 310" {...gestures} role="img" aria-label="Moving basket and shot marker">
          <Rooftop />
          <g ref={net} transform={'translate(' + rim + ' 0)'}>
            <Basket />
          </g>
          {active && (
            <>
              <polyline
                points={Array.from({ length: 51 }, (_, i) => {
                  const point = position(i / 50);
                  return point.x + ',' + point.y;
                }).join(' ')}
                fill="none"
                stroke="#fff4a4"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="1 9"
              />
              <path
                d={'M' + aim + ' 75l-9 -14h18ZM' + aim + ' 136l-9 14h18Z'}
                fill="#fff273"
                stroke="#231442"
                strokeWidth="2"
              />
              <circle cx={aim} cy="105" r="8" fill="#ffeb7a" stroke="#2e124f" strokeWidth="2" />
            </>
          )}
          <ellipse cx={x} cy={292 - t * 67} rx={25 - t * 10} ry="6" fill="#251143" opacity=".52" />
          <Basketball
            x={scored ? x + (rim - x) * post : x}
            y={y + (scored ? post * 101 : post * 114 - 85 * post * (1 - post))}
            r={26 - 12 * t}
            turn={470 * t + post * 100}
          />
          {scored && post < 0.43 && (
            <path d={'M' + (rim - 35) + ' 105q35 18 70 0'} fill="none" stroke="#ff6538" strokeWidth="6" />
          )}
          {scored && <Burst x={rim} y={105} t={post} />}
          {banking && <Burst x={side} y={97} t={(t - 0.42) * 4} size={20} />}
        </svg>
      }
    >
      <div className="sport20Choices">
        <button type="button" aria-pressed={!bank} onClick={() => trick(false)}>
          <Target size={17} />
          Direct
        </button>
        <button type="button" aria-pressed={bank} onClick={() => trick(true)}>
          <Shuffle size={17} />
          Bank
        </button>
      </div>
      <AimSlider title="Aim" value={aim - 180} lo={-114} hi={114} set={(v) => aimAt(180 + v)} />
    </SportsGame>
  );
}

export function HoopsGame(ctx: Context) {
  return <Shot key={ctx.m.key + ':' + ctx.m.hoops!.step} {...ctx} />;
}
