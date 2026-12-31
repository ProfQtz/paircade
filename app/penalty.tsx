'use client';
import { useRef, useState, useEffect, type CSSProperties } from 'react';
import { Check, CircleDot, Crosshair, Hand, RotateCcw, Trophy, X } from 'lucide-react';
import { penaltyAccuracy, type PenaltyKick } from '@/lib/penalty';
import type { Context } from './play';

const zones = ['Top left', 'Top centre', 'Top right', 'Bottom left', 'Bottom centre', 'Bottom right'];
const posX = (i: number) => 78 + (i % 3) * 102;
const posY = (i: number) => (i < 3 ? 74 : 135);

export function PenaltyScore({ m }: Context) {
  const s = m.penalty!,
    n = s.kicks.length - (s.result ? 1 : 0);
  return (
    <span className="headMini">
      <CircleDot size={16} />
      {n < 10 ? Math.floor(n / 2) + 1 + ' / 5' : 'Extra ' + (Math.floor(n / 2) - 4)}
    </span>
  );
}

function Stadium() {
  return (
    <g>
      <defs>
        <linearGradient id="pkSky" x2="0" y2="1">
          <stop stopColor="#322171" />
          <stop offset="1" stopColor="#ffa08c" />
        </linearGradient>
        <linearGradient id="pkTurf" x2="0" y2="1">
          <stop stopColor="#068768" />
          <stop offset="1" stopColor="#47dc93" />
        </linearGradient>
        <pattern id="pkNet" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0H12V12" stroke="white" strokeWidth="1.7" fill="none" opacity=".38" />
        </pattern>
        <pattern id="pkCrowd" width="34" height="13" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="7" r="2.1" fill="#ffd98b" />
          <circle cx="12" cy="4" r="2.6" fill="#f375a7" />
          <circle cx="29" cy="3" r="2.5" fill="#bd89f9" />
          <circle cx="22" cy="9" r="2.4" fill="#84daff" />
        </pattern>
      </defs>
      <path fill="url(#pkSky)" d="M0 0H360V90H0Z" />
      <path fill="#433378" d="M0 38Q180 81 360 38V135H0Z" />
      <path fill="url(#pkCrowd)" d="M0 38Q180 81 360 38V135H0Z" />
      <path stroke="#e3b5ff" d="M0 38Q180 81 360 38" fill="none" strokeWidth="3" />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(360 0) scale(-1 1)' : undefined}>
          <path d="M32 15L8 146H192L54 15" opacity=".13" fill="#fff893" />
          <path d="M34 16V42" stroke="#372967" strokeWidth="6" />
          <rect x="11" y="10" width="46" height="15" fill="#fbc8c2" rx="4" />
          {[18, 26, 34, 42, 50].map((x) => (
            <path key={x} d={'M' + x + ' 15v5'} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
          ))}
          <path d="M80 13l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM141 22l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#ffefae" />
          <circle cx="111" cy="9" r="1.4" fill="white" />
        </g>
      ))}
      <path fill="#362567" d="M0 118H360V138H0Z" />
      <path fill="url(#pkTurf)" d="M0 136H360V260H0Z" />
      <path d="M0 146H360V162H0ZM0 187H360V215H0Z" fill="#026d62" opacity=".18" />
      <path d="M0 157H360M0 197H360M144 213H216" stroke="#e6fff1" strokeWidth="3" opacity=".85" />
      <path d="M29 44H331V157H29Z" fill="#101f53" opacity=".49" />
      <path d="M29 44H331V157H29Z" fill="url(#pkNet)" />
      <path
        d="M29 44L48 60H312L331 44M29 157L48 137H312L331 157M48 137V60M312 137V60"
        stroke="#fff"
        strokeWidth="1.4"
        opacity=".47"
        fill="none"
      />
      <path d="M29 157V44H331V157" stroke="#232143" strokeWidth="12" strokeLinejoin="round" fill="none" />
      <path d="M29 157V44H331V157" stroke="white" strokeWidth="8" strokeLinejoin="round" fill="none" />
    </g>
  );
}

function Keeper({ blue }: { blue: boolean }) {
  return (
    <g stroke="#23213e" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-6 7L-13 29M6 7L13 29" strokeWidth="11" />
      <path d="M-6 7L-13 29M6 7L13 29" strokeWidth="6" stroke="white" />
      <path d="M-12 26Q-26 26 -23 33H-8V26ZM12 26Q26 26 23 33H8V26Z" fill="#f5a53d" />
      <path
        d="M-12 -6L-33 -18L-41 -8L-16 7V17H16V7L41 -8L33 -18L12 -6Z"
        fill={blue ? '#419bff' : '#ff527f'}
      />
      <path d="M-6 4L0 10L6 4Q5 0 0 3Q-5 0-6 4" stroke="white" fill="white" />
      {[-1, 1].map((n) => (
        <g key={n} transform={'scale(' + n + ' 1)'}>
          <path d="M35 -9Q23 -24 31 -25L36 -21Q29 -37 40 -33Q52 -28 45 -13Z" fill="#fff6df" />
          <path d="M33 -10L44 -17" stroke="#f8b83a" strokeWidth="5" />
        </g>
      ))}
      <path
        d="M-27 -22L-26 -46Q-25 -52 -10 -39Q0 -41 10 -39Q25 -52 26 -46L27 -22C32 9-32 9-27 -22"
        fill="#ffcc7e"
      />
      <path d="M-23 -39L-22 -45L-16 -39M16 -39L22 -45L23 -39" fill="#ff95a6" stroke="none" />
      <ellipse cx="0" cy="-15" rx="21" ry="11" fill="#fff7e4" stroke="none" />
      <path d="M-6 -38L-5 -33M5 -38L4 -33" stroke="#e08442" strokeWidth="5" />
      <path d="M-14 -24L-8 -22M14 -24L8 -22M-11 -20V-17M11 -20V-17" strokeWidth="3.6" />
      <path d="M-4 -12Q-2 -10 0 -14Q2 -10 4 -12" fill="none" strokeWidth="2" />
      <path d="M-20 -15h4M20 -15h-4" stroke="#ff8796" strokeWidth="4" />
    </g>
  );
}

function Football() {
  return (
    <g stroke="#201d40" strokeWidth="2">
      <circle r="23" fill="#fff" />
      <path
        d="M0 -10L10 -2L6 9H-6L-10 -2ZM-10 -20L0 -16L10 -20Q0 -25-10 -20M21 -9L16 -3L21 6Q25 -1 21 -9M-21 -9L-16 -3L-21 6Q-25 -1-21 -9M11 19L13 11L19 12Q14 21 11 19M-11 19L-13 11L-19 12Q-14 21-11 19"
        fill="#201d40"
      />
      <path d="M0 -10V-18M10 -2L19 -3M-10 -2L-19 -3M6 9L14 13M-6 9L-14 13" />
    </g>
  );
}

function Pitch({ result, blue }: { result: PenaltyKick | null; blue: boolean }) {
  const dive = result?.dive ?? 4;
  const save = result?.outcome === 'save';
  const x = result ? posX(result.zone) : 180,
    y = result ? (result.outcome === 'miss' ? 18 : posY(result.zone)) : 216;
  const kx = (posX(dive) - 180) * 0.81,
    ky = (save ? y : posY(dive)) - 125 + (dive < 3 ? 7 : -9);
  const ballStyle = { '--px': x - 180 + 'px', '--py': y - 216 + 'px' } as CSSProperties;
  const catStyle = { '--kx': kx + 'px', '--ky': ky + 'px', '--angle': kx * 0.66 + 'deg' } as CSSProperties;
  return (
    <svg aria-hidden="true" className={'pkPitch' + (result ? ' pkLive' : '')} viewBox="0 0 360 254">
      <Stadium />
      <ellipse cx="180" cy="157" rx="34" ry="5" fill="#0e4c50" opacity=".46" />
      <g transform="translate(180 125)">
        <g className="pkCat" style={catStyle}>
          <Keeper blue={blue} />
        </g>
      </g>
      {result && (
        <path
          d={'M180 216Q' + (180 + x) / 2 + ' ' + (y - 5) + ' ' + x + ' ' + y}
          className="pkTrail"
          stroke="#fffece"
          strokeDasharray="4 5"
          strokeWidth="2.8"
          strokeLinecap="round"
          opacity=".77"
          fill="none"
        />
      )}
      {!result && <ellipse cx="180" cy="239" rx="24" ry="5" opacity=".34" fill="#00383a" />}
      <g transform="translate(180 216)">
        <g className="pkBall" style={ballStyle}>
          <Football />
        </g>
      </g>
    </svg>
  );
}

function KickMeter({ disabled, kick }: { disabled: boolean; kick: (n: number) => void }) {
  const value = useRef(-1000),
    dot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const start = performance.now(),
      period = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 2000 : 1000;
    let token = 0;
    function update(now: number) {
      const t = ((now - start) / period) % 2;
      const release = Math.max(-1, 1 - 2 * Math.abs(t - 1));
      value.current = Math.round(1000 * release);
      if (dot.current) dot.current.style.left = 50 + 50 * release + '%';
      token = requestAnimationFrame(update);
    }
    update(start);
    return () => cancelAnimationFrame(token);
  }, []);
  return (
    <div className="pkKick">
      <div className="pkRail" aria-hidden="true">
        <span ref={dot} />
      </div>
      <button type="button" disabled={disabled} onClick={() => kick(value.current)} className="btn purple">
        <CircleDot size={18} /> Kick
      </button>
    </div>
  );
}

function Turn({ m, room, seat, local, busy, send }: Context) {
  const s = m.penalty!,
    { result, step, defending } = s;
  const [zone, choose] = useState(-1),
    [replay, play] = useState(0);
  const active = !result && m.turn === seat;
  const name = (i: number) => room.players[i].name;
  const shooter = result ? result.seat : defending ? 1 - m.turn : m.turn;
  const waiting = s.ready === seat;
  const base = { type: 'penalty' as const, step };
  const number = Math.floor((s.kicks.length - (result ? 1 : 0)) / 2) + 1;
  const verdict = result
    ? result.outcome === 'goal'
      ? name(shooter) + ' scores!'
      : result.outcome === 'save'
        ? name(1 - shooter) + ' saves!'
        : 'Over the bar!'
    : '';
  const intro = defending ? 'Choose where to dive' : 'Choose where to shoot';
  const hint = defending
    ? 'A slow shot can be saved anywhere in its column.'
    : 'Green is perfect, gold is slow, red goes over.';
  return (
    <div className="pkGame">
      <div className="pkScores">
        {room.players.map(({ name }, i) => {
          const shots = s.kicks.filter((k) => k.seat === i);
          return (
            <div key={i} className={(m.finished ? m.winner === i : i === shooter) ? 'pkOn' : ''}>
              <strong>{name}</strong>
              <b>{m.points[i]}</b>
              <div className="pkDots">
                {Array.from({ length: Math.max(5, number) }, (_, j) => {
                  const state = shots[j]?.outcome;
                  return (
                    <span
                      key={j}
                      className={state || ''}
                      role="img"
                      aria-label={'Kick ' + (j + 1) + ', ' + (state || 'pending')}
                    >
                      {state === 'goal' ? <Check size={11} /> : state ? <X size={11} /> : null}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="pkField">
        <Pitch key={replay} result={result} blue={shooter === 0} />
        {active &&
          zones.map((label, i) => (
            <button
              key={i}
              type="button"
              aria-label={label}
              disabled={busy}
              aria-pressed={zone === i}
              onClick={() => choose(i)}
              style={{ left: posX(i) / 3.6 + '%', top: posY(i) / 2.54 + '%' }}
            >
              {zone === i ? defending ? <Hand size={23} /> : <Crosshair size={23} /> : <i />}
            </button>
          ))}
      </div>
      {result ? (
        <div className="pkReveal">
          <div role="status">
            <strong>
              {m.finished ? (
                <>
                  <Trophy size={20} />
                  {m.winner < 0 ? 'It’s a draw!' : name(m.winner) + ' wins!'}
                </>
              ) : (
                verdict
              )}
            </strong>
            <p>
              {m.finished ? verdict + ' ' : ''}
              {zones[result.zone]} ·{' '}
              {penaltyAccuracy(result.release) === 'perfect'
                ? 'Perfect strike'
                : result.outcome === 'miss'
                  ? 'Miss'
                  : 'Slow shot'}
              <br />
              {name(1 - shooter)} dived {zones[result.dive].toLowerCase()}.
            </p>
          </div>
          <div className="pkActions">
            <button type="button" className="pkReplay" onClick={() => play((x) => x + 1)}>
              <RotateCcw size={17} />
              Replay
            </button>
            {!m.finished && (
              <button
                type="button"
                className="btn purple"
                disabled={busy || waiting}
                onClick={() => send({ ...base, action: 'next' })}
              >
                {waiting ? 'Waiting…' : 'Next kick'}
              </button>
            )}
          </div>
          {!m.finished && (
            <p>
              {s.kicks.length >= 10 ? 'Sudden death · ' : ''}
              {name(1 - shooter)} shoots next.
            </p>
          )}
        </div>
      ) : (
        <>
          <div role="status">
            <strong>
              {number > 5 ? 'Sudden death · ' : ''}
              {active
                ? local
                  ? name(seat) + (defending ? ' in goal' : ' to shoot')
                  : intro
                : name(m.turn) + (defending ? ' is choosing a dive…' : ' is taking a shot…')}
            </strong>
            <p>
              {active
                ? zone < 0
                  ? local
                    ? intro
                    : 'Tap a target in the net.'
                  : zones[zone] + ' selected'
                : defending
                  ? 'Your shot is locked in.'
                  : 'Get ready to make a save.'}
            </p>
          </div>
          {active && (
            <>
              {defending ? (
                <button
                  type="button"
                  className="btn purple wide"
                  disabled={busy || zone < 0}
                  onClick={() => send({ ...base, action: 'dive', zone })}
                >
                  <Hand size={18} /> Dive
                </button>
              ) : (
                <KickMeter
                  disabled={busy || zone < 0}
                  kick={(release) => send({ ...base, action: 'kick', zone, release })}
                />
              )}
              <p>{hint}</p>
            </>
          )}
        </>
      )}
    </div>
  );
}
export function PenaltyGame(ctx: Context) {
  return <Turn key={ctx.m.penalty!.step} {...ctx} />;
}
