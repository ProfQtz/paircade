'use client';
import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { Flag, Trophy, ChevronLeft, ChevronRight, Goal } from 'lucide-react';
import { puttHole, puttLimit, roll, type Spot } from '@/lib/putt';
import type { Context } from './play';
import { NextStep } from './expanded';

const players = [
  ['#ff719b', '#b51b5a'],
  ['#72acff', '#304bcc'],
];
export function PuttScore({ room, m }: Context) {
  return (
    <span
      className="headMini ppScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <i />
      {m.points[0]} – {m.points[1]}
      <i />
    </span>
  );
}
function Green({ round, flip }: { round: number; flip: number }) {
  const h = puttHole(round, flip);
  return (
    <>
      <defs>
        <pattern
          id="ppMow"
          width="60"
          height="60"
          patternTransform="rotate(28)"
          patternUnits="userSpaceOnUse"
        >
          <rect width="60" height="60" fill="#71d897" />
          <path fill="#85e4a4" d="M0 0h30v60H0z" />
          <path
            fill="none"
            stroke="#279565"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity=".24"
            d="M12 24l-2 -3m4 3l1 -4m25 30l1 -4m2 4l2 -2"
          />
        </pattern>
        <linearGradient id="ppRim" x2="0%" y2="100%">
          <stop stopColor="#9b83df" />
          <stop offset="1" stopColor="#6654ba" />
        </linearGradient>
        <radialGradient id="ppShade">
          <stop offset=".73" stopColor="#1c6e55" stopOpacity="0" />
          <stop offset="1" stopColor="#1c6e55" stopOpacity=".18" />
        </radialGradient>
      </defs>
      <rect width="340" height="244" rx="24" fill="#4b378b" />
      <rect x="3" y="2" width="334" height="237" rx="21" fill="url(#ppRim)" />
      <rect
        x="8"
        y="8"
        width="324"
        height="228"
        rx="17"
        stroke="#cfc3ff"
        strokeDasharray="10 7"
        strokeWidth="1.6"
        fill="none"
        opacity=".8"
      />
      <rect
        x="14"
        y="14"
        width="312"
        height="216"
        rx="9"
        fill="url(#ppMow)"
        stroke="#365b60"
        strokeWidth="3"
      />
      <rect x="15" y="15" width="310" height="214" rx="8" fill="url(#ppShade)" />
      {[
        [18, 4],
        [322, 4],
        [18, 239],
        [322, 239],
      ].map(([x, y]) => (
        <circle key={x + '-' + y} cx={x} cy={y} r={2.3} fill="#ffe8a1" />
      ))}
      {h.sand.map(({ x, y }, i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <ellipse rx="32" ry="23" fill="#ffdb92" stroke="#dfab60" strokeWidth="2" />
          <path
            d="M-29 -5Q-24 -20 -3 -20M6 19Q21 19 27 8"
            stroke="#fff4bf"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M-12 5l-4 -5m6 2l-4 -5M9 -8l6 5m-3 -7l6 5"
            fill="none"
            stroke="#d59e56"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}
      {h.rails.map(([a, b], i) => (
        <g key={i} strokeLinecap="round">
          <path
            d={'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y}
            transform="translate(0 3)"
            stroke="#346451"
            strokeWidth="17"
            opacity=".45"
          />
          <path d={'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y} stroke="#994e42" strokeWidth="16" />
          <path d={'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y} stroke="#ed9263" strokeWidth="12" />
          <path
            d={'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y}
            transform="translate(0 -2)"
            stroke="#ffc486"
            strokeWidth="4"
          />
          {[a, b].map(({ x, y }, j) => (
            <circle key={j} cx={x} cy={y} r="3.5" fill="#f8b775" stroke="#b66242" strokeWidth="1.5" />
          ))}
        </g>
      ))}
      {h.bumps.map(({ x, y }, i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <circle cy="3" r="17" fill="#39675e" opacity=".4" />
          <rect
            x="-10"
            y="-4"
            width="20"
            height="20"
            rx="7"
            stroke="#9d453b"
            strokeWidth="2"
            fill="#fff0d1"
          />
          <path
            d="M-16 2C-16 -20 14 -25 16 1Q16 7 0 6T-16 2"
            stroke="#a72c54"
            strokeWidth="2"
            fill="#ff6176"
          />
          <g fill="#fff6d5">
            <circle cx="-8" cy="-2" r="3" />
            <circle cx="1" cy="-10" r="4" />
            <circle cx="8" cy="0" r="3.4" />
          </g>
          <path d="M-4 9v2m8 -2v2" stroke="#67333f" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      <circle
        cx={h.tee.x}
        cy={h.tee.y}
        r="13"
        fill="#ffffff30"
        stroke="white"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <g transform={'translate(' + h.cup.x + ' ' + h.cup.y + ')'}>
        <circle r="12" fill="#293448" stroke="white" strokeWidth="3" />
        <path d="M0 -2v-31" stroke="#3b3058" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M1 -31l24 7-24 7z"
          fill="#ff4a87"
          stroke="#ad2657"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path fill="#fff" d="M9 -26c-3 -4 -7 1 0 5 7 -4 3 -9 0 -5Z" />
      </g>
    </>
  );
}
function Ball({ s, seat, highlight }: { s: Spot; seat: number; highlight: boolean }) {
  const [light, dark] = players[seat];
  return (
    <g transform={'translate(' + s.x + ' ' + s.y + ')'}>
      {highlight && <circle r="11" stroke="white" strokeWidth="2" fill="none" />}
      <ellipse cy="3.8" rx="7" ry="5" fill="#205842" opacity=".5" />
      <circle r="6.6" fill={light} stroke={dark} strokeWidth="2.1" />
      <circle cx="-2" cy="-2.5" r="2.5" fill="white" />
    </g>
  );
}
function Guide({ path }: { path: Spot[] }) {
  let length = 0,
    points = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const { x, y } = path[i];
    length += Math.hypot(x - path[i - 1].x, y - path[i - 1].y);
    points.push(path[i]);
    if (length > 94) break;
  }
  const tail = points[points.length - 1];
  return (
    <g fill="none" strokeLinecap="round">
      <polyline
        stroke="#1e594c"
        strokeWidth="5"
        opacity=".4"
        points={points.map((a) => a.x + ',' + a.y).join(' ')}
      />
      <polyline
        stroke="white"
        strokeWidth="3"
        strokeDasharray="2 6"
        points={points.map((a) => a.x + ',' + a.y).join(' ')}
      />
      <circle cx={tail.x} cy={tail.y} r="3.2" fill="#fff" stroke="#32725e" />
    </g>
  );
}

function Scorecard({ room, m }: Context) {
  const { log } = m.putt!;
  const aces = log.flatMap((h) => h.strokes).filter((n) => n === 1).length;
  return (
    <div className="ppEnd" role="status">
      <Trophy size={44} fill="#ffdd62" color="#ca811e" />
      <h2>{m.winner < 0 ? 'All square!' : room.players[m.winner].name + ' wins!'}</h2>
      <p>
        {m.points.join(' – ')} points · {aces} {aces === 1 ? 'hole' : 'holes'} in one
      </p>
      <table>
        <thead>
          <tr>
            <th>Strokes</th>
            {room.players.map((p, i) => (
              <th key={i}>{p.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {log.map(({ name, strokes, winner }, i) => (
            <tr key={i}>
              <th>
                {i + 1}. {name}
              </th>
              {strokes.map((s, j) => (
                <td key={j} className={winner === j ? 'ppWon' : ''}>
                  {s || 'Miss'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PuttGame(ctx: Context) {
  const { m } = ctx;
  if (m.finished) return <Scorecard {...ctx} />;
  return <HoleView key={m.key + '-' + m.round + '-' + m.putt!.step} {...ctx} />;
}
function HoleView(ctx: Context) {
  const { m, busy, room, seat, local, send } = ctx;
  const g = m.putt!;
  const { turn, revealed } = m;
  const h = useMemo(() => puttHole(m.round, g.flip), [m.round, g.flip]);
  const turf = useMemo(() => <Green round={m.round} flip={g.flip} />, [m.round, g.flip]);
  const ball = g.balls[turn];
  const name = (i: number) => room.players[i].name;
  const mine = local || turn === seat;
  const initial = Math.round((Math.atan2(170 - ball.x, ball.y - 122) * 180) / Math.PI / 15) * 15;
  const [angle, aim] = useState(initial);
  const [power, setPower] = useState(55);
  // Snapshot the previous shot once per unique turn. Chat, polling and a partner tapping
  // Next must not restart its animation.
  const [path] = useState(() => (g.last && m.ready === -1 ? roll(h, g.last.from, g.last).path : []));
  const [frame, show] = useState(0);
  const rolling = frame < path.length;
  const active = !busy && mine && !rolling && !revealed;
  const guide = useMemo(() => roll(h, ball, { angle, power }).path, [h, ball.x, ball.y, angle, power]);
  const score = g.log[m.round];
  const result = score?.winner;
  const moving = rolling ? g.last!.seat : turn;
  const prev = g.last?.seat;
  const tooFast = useMemo(
    () =>
      path.length > 0 &&
      !g.sunk[g.last!.seat] &&
      path.some((q) => Math.hypot(q.x - h.cup.x, q.y - h.cup.y) <= 10),
    [path],
  );
  const hint = rolling
    ? 'Watch where the ball lands.'
    : tooFast
      ? 'It raced over the cup. A softer putt helps.'
      : !mine
        ? 'Watch your partner’s shot on the green.'
        : prev !== undefined && g.sunk[prev]
          ? name(prev) + ' sank it. Your ball is still in play.'
          : 'Tap the green to aim, then set your power.';
  useEffect(() => {
    if (!path.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(path.length);
      return;
    }
    let id: number;
    const start = performance.now(),
      duration = Math.max(320, Math.min(1650, path.length * 5.5));
    const tick = (time: number) => {
      const next = Math.max(0, Math.floor((path.length * (time - start)) / duration));
      show(next);
      if (next < path.length) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [path]);
  function target(e: PointerEvent<SVGSVGElement>) {
    if (!active || !e.isPrimary) return;
    const b = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - b.left) * 340) / b.width - ball.x;
    const dy = ball.y - ((e.clientY - b.top) * 244) / b.height;
    if (Math.hypot(dx, dy) > 3) aim(Math.round((Math.atan2(dx, dy) * 180) / Math.PI));
  }
  const tip =
    h.bumps.length && h.sand.length
      ? 'Mushrooms boost your ball. Sand slows it down.'
      : h.bumps.length
        ? 'Mushrooms give you an extra bounce.'
        : h.sand.length
          ? 'Sand slows the ball. Give it extra power.'
          : h.rails.length
            ? 'Bank off logs and the sides of the green.'
            : 'A fast putt can roll right over the cup.';
  const status = rolling
    ? name(moving) + ' putts…'
    : revealed
      ? result === -1
        ? 'Both earn a point!'
        : name(result) + ' wins 2 points!'
      : !local && mine
        ? 'Your turn'
        : name(turn) + '’s turn';
  return (
    <div className="ppRound">
      <div className="ppTitle">
        <h2>{h.name}</h2>
        <span>
          <Flag size={15} />{' '}
          {revealed
            ? 'Hole complete'
            : 'Shot ' + (rolling ? g.shots[moving] : g.shots[turn] + 1) + ' of ' + puttLimit}
        </span>
      </div>
      <div className="ppPair">
        {room.players.map((p, i) => {
          const text =
            rolling && moving === i
              ? 'Rolling…'
              : g.sunk[i]
                ? g.shots[i] === 1
                  ? 'Hole in one!'
                  : 'In ' + g.shots[i]
                : g.shots[i] >= puttLimit
                  ? 'Miss'
                  : g.shots[i] + '/5';
          return (
            <div key={i} className={'ppP' + i + (moving === i && !revealed ? ' ppActive' : '')}>
              <i />
              <b>{p.name}</b>
              <strong>{text}</strong>
            </div>
          );
        })}
      </div>
      <svg
        viewBox="0 0 340 244"
        className={'ppGreen' + (active ? ' ppAim' : '')}
        role="img"
        aria-label={'Mini golf at ' + h.name + '. Aim on the green or use the angle control.'}
        onPointerDown={(e) => {
          if (active && e.isPrimary) {
            e.currentTarget.setPointerCapture(e.pointerId);
            target(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) target(e);
        }}
      >
        {turf}
        {!rolling && !revealed && mine && <Guide path={guide} />}
        {!g.sunk[1 - moving] && <Ball s={g.balls[1 - moving]} seat={1 - moving} highlight={false} />}
        {(rolling || !g.sunk[moving]) && (
          <Ball s={rolling ? path[frame] : g.balls[moving]} seat={moving} highlight={!rolling && !revealed} />
        )}
      </svg>
      <div className="ppInfo">
        <h3 role="status">{status}</h3>
        {revealed ? (
          <div className="ppDone">
            <p>
              {score.strokes
                .map((v, i) => name(i) + ' · ' + (v ? v + (v === 1 ? ' shot' : ' shots') : 'Miss'))
                .join('   /   ')}
            </p>
            <NextStep {...ctx} busy={busy || rolling} />
          </div>
        ) : (
          <>
            <p>{hint}</p>
            {mine && (
              <div className="ppControls">
                <label htmlFor="ppAngle">
                  Aim <b>{angle}°</b>
                </label>
                <div>
                  <button
                    aria-label="Turn left one degree"
                    disabled={!active}
                    onClick={() => aim(angle === -180 ? 179 : angle - 1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <input
                    type="range"
                    id="ppAngle"
                    min={-180}
                    max={180}
                    step={1}
                    aria-valuetext={angle + ' degrees clockwise from the top'}
                    value={angle}
                    disabled={!active}
                    onChange={(e) => aim(+e.target.value)}
                  />
                  <button
                    aria-label="Turn right one degree"
                    disabled={!active}
                    onClick={() => aim(angle === 180 ? -179 : angle + 1)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
                <label htmlFor="ppPower">
                  Power <b>{power}%</b>
                </label>
                <input
                  id="ppPower"
                  type="range"
                  min={1}
                  max={100}
                  value={power}
                  disabled={!active}
                  onChange={(e) => setPower(+e.target.value)}
                />
              </div>
            )}
            {mine && (
              <button
                disabled={!active}
                className="btn purple"
                onClick={() => send({ type: 'putt', step: g.step, round: m.round, angle, power })}
              >
                <Goal size={19} />
                Putt
              </button>
            )}
            <small>{tip}</small>
          </>
        )}
      </div>
    </div>
  );
}
