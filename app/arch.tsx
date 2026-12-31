'use client';
import { useState, useEffect, useMemo, type PointerEvent } from 'react';
import { Wind, Trophy, Target, Sparkles, Heart, ArrowLeft, ArrowRight } from 'lucide-react';
import { ranges, drift, goldUsed, impact } from '@/lib/arch';
import { NextStep } from './expanded';
import type { Context } from './play';

const team = ['#e82e72', '#305fd8'];
const clamp = (x: number, n: number) => Math.max(-n, Math.min(x, n));
const rings = ['#fef7ee', '#463963', '#33cae3', '#ff5279', '#ffdc54'];
const skies = [
  ['#52cefc', '#d6f9fc', '#2189dc', '#4be6de', '#ffdb8d'],
  ['#3bbbdf', '#baf5e6', '#1285a7', '#60e5d3', '#fbd8a2'],
  ['#ffaa78', '#fff1bc', '#428bc9', '#8ee7df', '#ffd799'],
  ['#90a5ed', '#f0e6ff', '#4c60ac', '#78cddc', '#efcebf'],
  ['#f389b6', '#ffe1d2', '#8b59cc', '#53d7df', '#ffc791'],
  ['#f86b86', '#ffd99c', '#864c98', '#e78cb8', '#ffb894'],
  ['#aa53b3', '#ffac7c', '#6953b5', '#eda3bf', '#f5a89c'],
  ['#30276c', '#a27cdb', '#342f7c', '#4a84ba', '#9676a7'],
];

function Coast({ round }: { round: number }) {
  const [sky, haze, blue, foam, sand] = skies[round];
  const radius = ranges[round].radius;
  const night = round === 7;
  return (
    <g>
      <defs>
        <linearGradient id="abLight" x2="0%" y2="100%">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={haze} />
        </linearGradient>
        <linearGradient id="abOcean" x2="0%" y2="100%">
          <stop stopColor={blue} />
          <stop offset="1" stopColor={foam} />
        </linearGradient>
        <g id="abCloud" fill="#fff">
          <path d="M0 0Q1 -11 14 -10C16 -32 42 -31 46 -16Q62 -23 65 -9Q82 -9 83 0Z" />
        </g>
        <g id="abPalm">
          <path d="M-10 95Q-11 24 14 0Q-2 24 4 95" fill="#b4674a" stroke="#72354c" strokeWidth="2" />
          <path
            d="M-8 75h9m-7 -16h7m-6 -17h7"
            fill="none"
            stroke="#f7ab6e"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {[0, 1, 2, 3, 4].map((n) => (
            <path
              key={n}
              d="M0 0Q27 -34 56 -6Q36 -7 33 -4L26 -10L27 -3Q14 -3 0 0Z"
              transform={'translate(13 1) rotate(' + (n * 57 - 197) + ')'}
              fill={n % 2 ? '#66d285' : '#25ad99'}
              stroke="#24696b"
              strokeWidth="1.6"
            />
          ))}
          <circle cx="11" cy="4" r="6" fill="#85423b" />
          <circle cx="20" cy="4" r="5" fill="#ad6443" />
        </g>
      </defs>
      <path fill="url(#abLight)" d="M0 0H352V126H0Z" />
      <g transform={'translate(' + (round % 2 ? 61 : 276) + ' ' + (night ? 46 : 48 + round * 8) + ')'}>
        <circle r="34" fill="#fff5bb" opacity=".2" />
        <circle r="25" fill={night ? '#fff9e1' : '#fff3ac'} />
        {night && (
          <path
            d="M5 -18l-6 2 4 4M-16 7h4m14 9l5 -5"
            fill="none"
            stroke="#d6d1e9"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
      </g>
      {night ? (
        Array.from({ length: 25 }, (_, i) => (
          <path
            key={i}
            d="M-3 0L-1 -1L0 -4L1 -1L3 0L1 1L0 4L-1 1Z"
            transform={'translate(' + ((47 * i) % 352) + ' ' + ((31 * i) % 95) + ')'}
            fill="#fff1c2"
          />
        ))
      ) : (
        <>
          <g opacity=".72">
            <use href="#abCloud" transform="translate(-6 65) scale(.8)" />
            <use href="#abCloud" transform="translate(62 43) scale(.53)" />
            <use href="#abCloud" transform="translate(251 74) scale(.7)" />
            <use href="#abCloud" transform="translate(302 29) scale(.51)" />
          </g>
          <path
            d="M43 35q6 -2 9 5q3 -8 9 -5M73 25q4 -2 7 3q3 -6 7 -3"
            stroke="#36375a"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      <path
        d="M0 120L20 101Q29 88 45 102L62 95Q77 90 84 104L143 121L271 103L284 87Q301 64 311 74L352 99V124H0Z"
        fill={blue}
        opacity=".5"
      />
      <path d="M0 124Q38 96 81 120L246 109Q295 91 352 115V128H0Z" fill={blue} />
      <path d="M0 121H352V210H0Z" fill="url(#abOcean)" />
      <path
        d="M20 135h31m16 6h18m-41 9h18m217 -15h54m-33 9h19m-58 8h20m47 -25h16M11 166h63m195 7h31"
        stroke="#fff7eb"
        strokeWidth="2.7"
        strokeLinecap="round"
        opacity=".64"
      />
      {round === 5 || round === 7 ? (
        <g transform="translate(292 65)">
          <path fill="#544174" d="M-38 61Q-9 31 32 60Z" />
          <path d="M-11 50L-7 6H7L11 50Z" fill="#fff0e1" stroke="#48335a" strokeWidth="2" />
          <path d="M-9 35L9 25L8 13L-8 25Z" fill="#ff6762" />
          <path d="M-10 7V-8H10V7Z" fill="#ffe670" stroke="#493257" strokeWidth="2" />
          <path d="M0 -20L16 -6H-16Z" fill="#fa6164" stroke="#4a325a" strokeWidth="2" />
          <path d="M-10 -4L-63 -15V21L-10 2Z" fill="#fffdbe" opacity=".53" />
        </g>
      ) : (
        <g transform={'translate(' + (round % 2 ? 291 : 66) + ' 132)'}>
          <path d="M-19 0H21L16 7H-15Z" fill="#e15165" stroke="#713754" strokeWidth="1.8" />
          <path d="M0 0V-40" stroke="#62385c" strokeWidth="2" />
          <path d="M-2 -38L-19 -5H-2Z" fill="#fff6d9" />
          <path d="M2 -30L18 -6H2Z" fill="#ffcf57" />
        </g>
      )}
      <path d="M0 173Q92 162 176 180T352 166V238H0Z" stroke="#f2ffff" strokeWidth="8" fill={sand} />
      <g opacity=".5" fill="none" stroke="#ad694c" strokeLinecap="round" strokeWidth="3">
        <path d="M43 201h3m14 8h11m218 -7h7m19 -15h8m-180 24h3m57 -20h6m-127 5h3M5 229h15M268 223h3" />
      </g>
      <g opacity={night ? 0.75 : 1}>
        <use
          href="#abPalm"
          transform={round % 2 ? 'translate(7 91) scale(1.05)' : 'translate(344 91) scale(-1 1)'}
        />
        <g transform="translate(43 217) rotate(-25)">
          <path
            d="M0 -13L5 -5L15 -4L7 3L9 13L0 8L-9 13L-7 3L-15 -4L-5 -5Z"
            fill="#ff785d"
            stroke="#ad4251"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle r="3" fill="#ffd5ac" />
        </g>
        <path
          d="M310 218Q291 211 298 206T309 203Q320 191 322 205Q333 208 315 219Z"
          fill="#ffd3ed"
          stroke="#904f73"
          strokeWidth="2"
        />
      </g>
      <ellipse cx="176" cy="209" rx="76" ry="8" fill="#46274f" opacity=".18" />
      <path d="M131 206L176 99L221 206" stroke="#703d45" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d="M131 206L176 99L221 206" stroke="#d78251" strokeWidth="9" fill="none" strokeLinecap="round" />
      <g transform="translate(176 110)">
        <circle cy="3" r={radius + 6} fill="#a86045" stroke="#4c3159" strokeWidth="3" />
        <circle r={radius + 5} fill="#ffd693" stroke="#573257" strokeWidth="2" />
        {rings.map((fill, i) => (
          <circle key={i} r={(radius * (5 - i)) / 5} fill={fill} stroke="#462b54" strokeWidth="1.3" />
        ))}
        <path d="M0 -5V5M-5 0H5" stroke="#c06524" strokeWidth="2" />
      </g>
    </g>
  );
}
export function ArchScore({ room, m }: Context) {
  return (
    <span
      className="headMini abScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <i />
      {m.points.join(' – ')}
      <i />
    </span>
  );
}

function End({ room, m }: Context) {
  const log = m.arch!.log;
  const bulls = log.reduce((n, s) => n + s.bulls[0] + s.bulls[1], 0);
  return (
    <div className="abEnd">
      <Trophy size={42} color="#aa5e00" fill="#ffdc54" />
      <h2>{m.winner === -1 ? 'A perfect tie!' : room.players[m.winner].name + ' wins!'}</h2>
      <p>
        {m.points.join(' – ')} points · {bulls} {bulls === 1 ? 'bullseye' : 'bullseyes'} together
      </p>
      <table>
        <thead>
          <tr>
            <th>Range</th>
            {room.players.map((p, i) => (
              <th key={i}>{p.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {log.map(({ name, points }, i) => (
            <tr key={i}>
              <th>{name}</th>
              {points.map((v, j) => (
                <td key={j} className={v > points[1 - j] ? 'abBest' : ''}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th>Bullseyes</th>
            {[0, 1].map((i) => (
              <td key={i}>{log.reduce((a, b) => a + b.bulls[i], 0)}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
export function ArchGame(ctx: Context) {
  const { m } = ctx;
  if (m.finished) return <End {...ctx} />;
  return <RangePlay key={m.key + '-' + m.round + '-' + m.arch!.step} {...ctx} />;
}

function RangePlay(ctx: Context) {
  const { m, room, seat, local, busy, send } = ctx;
  const s = m.arch!;
  const stage = m.stage ?? m.round;
  const range = ranges[stage];
  const coast = useMemo(() => <Coast round={stage} />, [stage]);
  const last = s.hits.at(-1);
  const [time, setTime] = useState(last && m.ready === -1 ? 0 : 1);
  const flying = time < 1;
  const mine = local || m.turn === seat;
  const active = mine && !m.revealed && !busy && !flying;
  const own = s.hits.filter((h) => h.seat === m.turn).at(-1);
  const [x, aimX] = useState(0);
  const [y, aimY] = useState(own?.y ?? 0);
  const [boost, chooseBoost] = useState(false);
  const used = goldUsed(s, m.turn);
  const gold = !used && (boost || s.step >= 4);
  const step = flying ? s.step - 1 : Math.min(5, s.step);
  const arrow = Math.floor(step / 2);
  const wind = s.wind[arrow];
  const delta = drift(stage, wind);
  const current = flying ? last!.seat : m.turn;
  const name = room.players[current].name;
  const summary = s.log[m.round];
  const points = summary?.points;
  const hitName = last?.bull ? 'Bullseye!' : last?.points ? 'On target' : 'Miss';
  const result = last
    ? room.players[last.seat].name + ' · ' + hitName + ' +' + last.points + (last.gold ? ' (gold)' : '')
    : '';
  useEffect(() => {
    if (!last || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTime(1);
      return;
    }
    if (m.ready !== -1) return;
    let frame: number;
    const start = performance.now();
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / (470 + range.distance * 7)));
      setTime(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [last?.seat, range.distance]);
  function aim(e: PointerEvent<SVGSVGElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    aimX(clamp(Math.round(((e.clientX - b.left) * 352) / b.width - 176), 110));
    aimY(clamp(Math.round(110 - ((e.clientY - b.top) * 232) / b.height), 96));
  }
  const action = () => {
    if (active) send({ type: 'arch', round: m.round, step: s.step, x, y, gold });
  };
  const status = flying
    ? name + ' shoots…'
    : m.revealed
      ? points[0] === points[1]
        ? 'Even at the bay!'
        : room.players[Number(points[1] > points[0])].name + ' takes the range!'
      : !local && mine
        ? 'Your turn'
        : name + '’s turn';
  return (
    <div className="abRange">
      <div className="abTitle">
        <h2>{range.name}</h2>
        <span>
          <Target size={16} />
          {range.distance} m · {m.revealed && !flying ? 'Complete' : 'Shot ' + (arrow + 1) + '/3'}
        </span>
      </div>
      <div className="abPair">
        {room.players.map((p, i) => {
          const shots = s.hits.filter((h) => h.seat === i);
          return (
            <div
              key={i}
              className={'abP' + i + (current === i && (!m.revealed || flying) ? ' abCurrent' : '')}
            >
              <b title={p.name}>{p.name}</b>
              <span>
                {[0, 1, 2].map((j) => {
                  const h = shots[j];
                  return (
                    <i
                      aria-label={
                        'Shot ' +
                        (j + 1) +
                        (h ? ' · ' + h.points + (h.gold ? ' golden arrow' : '') : ' pending')
                      }
                      key={j}
                      className={h?.gold ? 'abDouble' : ''}
                    >
                      {!h ? '·' : flying && h === last ? '…' : h.points}
                    </i>
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
      <div className="abScene">
        <div className="abWind">
          <span>
            <Wind size={16} /> m/s
          </span>
          {s.wind.map((n, i) => (
            <span
              key={i}
              className={arrow === i ? 'abNow' : ''}
              aria-label={
                'Shot ' +
                (i + 1) +
                ', wind ' +
                Math.abs(n) +
                ' metres per second ' +
                (n < 0 ? 'left' : 'right')
              }
            >
              {n < 0 ? <ArrowLeft size={19} /> : <ArrowRight size={19} />}
              {Math.abs(n)}
            </span>
          ))}
        </div>
        <svg
          viewBox="0 0 352 232"
          className={active ? 'abField abLive' : 'abField'}
          role="img"
          aria-label={
            'Target at ' +
            range.distance +
            ' metres. Wind ' +
            Math.abs(wind) +
            ' metres per second ' +
            (wind < 0 ? 'left' : 'right') +
            '. Aim on the target or use the sliders.'
          }
          onPointerDown={(e) => {
            if (active && e.isPrimary) {
              e.currentTarget.setPointerCapture(e.pointerId);
              aim(e);
            }
          }}
          onPointerMove={(e) => {
            if (active && e.currentTarget.hasPointerCapture(e.pointerId)) aim(e);
          }}
        >
          {coast}
          <g transform="translate(176 110)">
            {s.hits.map((h, i) => {
              const moving = flying && last === h;
              const d = drift(stage, s.wind[Math.floor(i / 2)]);
              const t = moving ? time : 1;
              const xx = clamp(h.x * t + d.x * t * t, 168);
              const yy = Math.max(
                -102,
                Math.min(114, 126 * (1 - t) - h.y * t - d.y * t * t - 87 * t * (1 - t)),
              );
              const color = h.gold ? '#ffc736' : team[h.seat];
              return (
                <g transform={'translate(' + xx + ' ' + yy + ')'} key={i}>
                  {(moving || ((m.revealed || !mine) && last === h)) && (
                    <g
                      transform={
                        'rotate(' +
                        (moving
                          ? (Math.atan2(-213 - h.y + 2 * (87 - d.y) * t, h.x + 2 * d.x * t) * 180) / Math.PI
                          : -55) +
                        ') scale(' +
                        (moving ? 1.8 - t : 0.8) +
                        ')'
                      }
                    >
                      <path d="M0 0H-36" stroke="#422444" strokeWidth="5" />
                      <path d="M0 0H-36" stroke="#fff" strokeWidth="2.6" />
                      <path
                        d="M-23 0L-30 -6H-44L-40 0L-44 6H-30Z"
                        fill={color}
                        stroke="#432a43"
                        strokeWidth="1.7"
                      />
                    </g>
                  )}
                  <circle r={last === h ? 5 : 3.7} fill={team[h.seat]} stroke="#381c52" strokeWidth="3.6" />
                  <circle
                    r={last === h ? 5 : 3.7}
                    fill={team[h.seat]}
                    stroke={h.gold ? '#ffeb58' : 'white'}
                    strokeWidth="2.2"
                  />
                </g>
              );
            })}
            {!flying && !m.revealed && mine && (
              <g transform={'translate(' + x + ' ' + -y + ')'} fill="none" strokeLinecap="round">
                <path
                  d={'M0 0l' + delta.x / 2 + ' ' + -delta.y / 2}
                  stroke="#393054"
                  strokeWidth="3"
                  strokeDasharray="2 5"
                />
                <circle
                  cx={delta.x / 2}
                  cy={-delta.y / 2}
                  r="3.6"
                  fill="white"
                  stroke="#251c45"
                  strokeWidth="2"
                />
                {[5, 2.3].map((w, i) => (
                  <g key={w} strokeWidth={w} stroke={i ? (gold ? '#ffdb32' : 'white') : '#2a2441'}>
                    <circle r="11" />
                    <path d="M0 -16v8M0 8v8M-16 0h8M8 0h8" />
                  </g>
                ))}
              </g>
            )}
          </g>
        </svg>
        <div className="abHint" role="status">
          {flying ? 'Arrow in flight…' : result || 'Tap or drag the sight to aim.'}
        </div>
      </div>
      <div className="abTools">
        <h3 role="status">{status}</h3>
        {m.revealed ? (
          <div className="abDone">
            <strong>{points.join(' – ')} points</strong>
            <p>
              <Heart size={16} fill="#ff7ca7" /> {s.prompt}
            </p>
            <NextStep {...ctx} busy={busy || flying} />
          </div>
        ) : mine ? (
          <>
            <p className="abGuide">
              Aim high and {wind < 0 ? 'right' : 'left'}. The dot shows half the drift and drop.
            </p>
            <div className="abSlider">
              <label>
                Across <b>{x === 0 ? 'Centre' : Math.abs(x) + (x < 0 ? ' left' : ' right')}</b>
                <input
                  type="range"
                  min={-110}
                  max={110}
                  value={x}
                  aria-valuetext={x === 0 ? 'Centre' : Math.abs(x) + (x < 0 ? ' left' : ' right')}
                  disabled={!active}
                  onChange={(e) => aimX(+e.target.value)}
                />
              </label>
              <label>
                Height <b>{y === 0 ? 'Centre' : Math.abs(y) + (y < 0 ? ' down' : ' up')}</b>
                <input
                  type="range"
                  min={-96}
                  max={96}
                  value={y}
                  aria-valuetext={y === 0 ? 'Centre' : Math.abs(y) + (y < 0 ? ' down' : ' up')}
                  disabled={!active}
                  onChange={(e) => aimY(+e.target.value)}
                />
              </label>
            </div>
            <div className="abButtons">
              <button
                className="abGold"
                aria-pressed={gold}
                disabled={used || !active || s.step >= 4}
                onClick={() => chooseBoost(!boost)}
              >
                <Sparkles size={16} />
                {used ? 'Gold used' : gold ? 'Gold on · 2×' : 'Use gold · 2×'}
              </button>
              <button className="btn purple" disabled={!active} onClick={action}>
                <Target size={17} />
                Shoot
              </button>
            </div>
          </>
        ) : (
          <p className="abGuide">{name} is aiming. Watch where the arrow lands.</p>
        )}
      </div>
    </div>
  );
}
