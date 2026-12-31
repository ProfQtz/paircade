'use client';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { RotateCcw, RotateCw, Target, Trophy, Zap } from 'lucide-react';
import type { Context } from './play';
import {
  angleTo,
  poolAngle,
  poolGuide,
  poolHoles,
  poolLimit,
  poolShot,
  poolTable,
  type PoolBall,
} from '@/lib/pool';

const { w, h, r, hole } = poolTable;
const colours = [
  '#fffdfa',
  '#ffcc24',
  '#3d82ff',
  '#fb535b',
  '#b27aff',
  '#ff912a',
  '#52e784',
  '#da537e',
  '#30324f',
  '#47e5ef',
];
const names = ['white', 'yellow', 'blue', 'red', 'purple', 'orange', 'green', 'pink', 'black', 'aqua'];

function Table() {
  return (
    <>
      <defs>
        <linearGradient id="pqWood" x1="0" x2=".9" y1="0" y2="1">
          <stop stopColor="#82539a" />
          <stop offset=".4" stopColor="#422d5d" />
          <stop offset="1" stopColor="#321f4a" />
        </linearGradient>
        <linearGradient id="pqBrass" x2=".2" y2="1">
          <stop stopColor="#fff6b4" />
          <stop offset=".52" stopColor="#ffc06a" />
          <stop offset="1" stopColor="#d8774c" />
        </linearGradient>
        <radialGradient id="pqCloth" r=".69">
          <stop stopColor="#21b796" />
          <stop offset=".78" stopColor="#09867e" />
          <stop offset="1" stopColor="#006056" />
        </radialGradient>
        <radialGradient id="pqBall" cx=".32" cy=".23" r=".81">
          <stop stopColor="white" stopOpacity=".34" />
          <stop offset=".5" stopColor="white" stopOpacity="0" />
          <stop offset=".9" stopColor="#21103c" stopOpacity=".35" />
          <stop offset="1" stopColor="#2d1145" stopOpacity=".2" />
        </radialGradient>
        <pattern id="pqWeave" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 1L1 0M2 3L3 2" stroke="white" opacity=".08" />
        </pattern>
        <clipPath id="pqCut">
          <rect x="-18" y="-18" width={w + 36} height={h + 36} rx="23" />
        </clipPath>
      </defs>
      <rect x="-18" y="-17" width={w + 36} height={h + 37} fill="#231734" rx="23" />
      <g clipPath="url(#pqCut)">
        <rect x="-18" y="-18" width={w + 36} height={h + 36} fill="url(#pqWood)" />
        <rect
          x="-16"
          y="-16"
          width={w + 32}
          height={h + 32}
          rx="20"
          fill="none"
          stroke="#dfa1ff"
          opacity=".4"
        />
        <rect x="-7" y="-7" width={w + 14} height={h + 14} fill="#0d564e" stroke="#261733" strokeWidth="2" />
        <rect x="-5" y="-5" width={w + 10} height={h + 10} fill="#139984" stroke="#51c3a3" />
        <rect width={w} height={h} fill="url(#pqCloth)" stroke="#075955" strokeWidth="2.4" />
        <rect width={w} height={h} fill="url(#pqWeave)" />
        {[0, 1].map((i) => (
          <g key={i} fill="#ffe5a8">
            {[1, 2, 3, 5, 6, 7].map((n) => (
              <path
                key={n}
                d="M-2 0L0 -3L2 0L0 3Z"
                transform={'translate(' + (i ? w + 12 : -12) + ' ' + (h * n) / 8 + ')'}
              />
            ))}
            {[1, 2, 3].map((n) => (
              <path
                key={n}
                d="M-3 0L0 -2L3 0L0 2Z"
                transform={'translate(' + (w * n) / 4 + ' ' + (i ? h + 12 : -12) + ')'}
              />
            ))}
          </g>
        ))}
        <g fill="none" stroke="#b1ffe3" opacity=".25">
          <path d="M0 334H264M89 334a43 43 0 0 0 86 0" />
          <circle cx={w / 2} cy={h / 2} r="37" />
          <circle cx={w / 2} cy={h / 2} r="33" strokeDasharray="2 3" />
          <path d="M117 237L147 203M117 203L147 237" strokeWidth="3" strokeLinecap="round" />
          <path d="M132 203 C124 194 116 205 132 213C148 205 140 194 132 203" fill="#b1ffe3" />
          <circle cx="132" cy="236" r="5" fill="#b1ffe3" />
          <path d="M75 220h10m-5-5v10m99-5h10m-5-5v10" strokeWidth="2" strokeLinecap="round" />
        </g>
        {poolHoles.map(({ x, y }, i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <circle r={hole + 4} fill="url(#pqBrass)" stroke="#261733" strokeWidth="1.5" />
            <circle r={hole + 1} fill="#392741" />
            <circle r={hole} fill="#100f22" />
            <path d="M-11 5Q0 18 11 5" stroke="#48385d" fill="none" strokeWidth="2" />
          </g>
        ))}
      </g>
    </>
  );
}
function Ball({ ball, wide }: { ball: PoolBall; wide: boolean }) {
  const { id, x, y } = ball;
  return (
    <g transform={`translate(${x} ${y})${wide ? ' rotate(-90)' : ''}`}>
      <ellipse cy="3" rx={r} ry={r - 1} fill="#152439" opacity=".4" />
      <circle r={r - 0.3} fill={colours[id]} stroke="#29213f" strokeWidth=".85" />
      <circle r={r - 0.55} fill="url(#pqBall)" />
      {id > 0 && (
        <>
          <circle r="6.1" fill="#fffaf6" />
          <text
            textAnchor="middle"
            y="3.8"
            fontFamily="sans-serif"
            fontWeight="900"
            fontSize="10.7"
            fill="#282342"
          >
            {id}
          </text>
        </>
      )}
      <ellipse
        cx="-4"
        cy="-6.4"
        rx="2.5"
        ry="1.35"
        transform="rotate(-25 -4 -6.4)"
        fill="white"
        opacity=".84"
      />
    </g>
  );
}
function Sight({
  cue,
  angle,
  power,
  guide,
}: {
  cue: PoolBall;
  angle: number;
  power: number;
  guide: ReturnType<typeof poolGuide>;
}) {
  const { end, hit, tip } = guide;
  return (
    <g clipPath="url(#pqCut)">
      <g
        transform={
          'translate(' +
          cue.x +
          ' ' +
          cue.y +
          ') rotate(' +
          angle / 100 +
          ') translate(0 ' +
          (15 + power * 0.13) +
          ')'
        }
      >
        <path d="M-1.75 0L-4 190H4L1.75 0Z" fill="#ffdb97" stroke="#53384c" />
        <path d="M-1 6L-2.5 175" stroke="#fff8d9" strokeWidth="1.6" />
        <path d="M-2 0h4v4h-4" fill="#4b84dc" />
        <path d="M-3 110L-4 190H4L3 110Z" fill="#412562" />
        <path d="M-3 115h6m-6 4h6" stroke="#ffc266" strokeWidth="2" />
      </g>
      <line x1={cue.x} y1={cue.y} x2={end.x} y2={end.y} stroke="#f5ffff" strokeWidth="1.8" />
      <circle cx={end.x} cy={end.y} r={r} stroke="white" strokeWidth="1.6" fill="#fff3" />
      {hit && tip && (
        <>
          <circle cx={hit.x} cy={hit.y} r={r + 2.5} stroke="#fff8a4" strokeWidth="1.3" fill="none" />
          <line
            x1={hit.x}
            y1={hit.y}
            x2={tip.x}
            y2={tip.y}
            stroke="#fff59c"
            strokeWidth="3"
            strokeDasharray="1 6"
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  );
}
export function PoolScore({ m }: Context) {
  return (
    <span className="headMini">
      <Target size={16} />
      {m.pool!.step}/{poolLimit}
    </span>
  );
}

// The room stores one portrait coordinate system. Only rotate the view, so
// partners on differently shaped screens always share the same shot.
const tableQuery =
  '(min-width: 960px) and (min-aspect-ratio: 5/4), (min-width: 568px) and (max-height: 540px) and (min-aspect-ratio: 5/4)';
function subscribeTable(change: () => void) {
  const query = window.matchMedia(tableQuery);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}
const wideTable = () => window.matchMedia(tableQuery).matches;

export function PoolGame(ctx: Context) {
  return <Rack key={ctx.m.key + ':' + ctx.m.pool!.step} {...ctx} />;
}
function Rack({ m, room, local, seat, busy, send }: Context) {
  const s = m.pool!,
    cue = s.balls[0],
    last = s.last;
  const [angle, aim] = useState(() => {
    const dist = (p: PoolBall) => Math.hypot(p.x - cue.x, p.y - cue.y);
    const near = s.balls.slice(1).sort((a, b) => dist(a) - dist(b))[0];
    return near ? angleTo(cue, near) : 0;
  });
  const wide = useSyncExternalStore(subscribeTable, wideTable, () => false);
  const surface = useRef<SVGGElement>(null);
  const rotation = wide ? 9000 : 0;
  const displayAngle = poolAngle(angle + rotation);
  const [power, setPower] = useState(s.step === 0 ? 96 : 63);
  // A keyed rack keeps chat and other room refreshes from replaying the shot.
  const [frames] = useState(() => {
    if (!last || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches))
      return [];
    return poolShot(last.before, last, true).frames;
  });
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!frames.length) return;
    let token = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const i = Math.floor((Math.max(0, now - start) * frames.length) / Math.max(420, frames.length / 0.09));
      setIndex(i);
      if (i < frames.length) token = requestAnimationFrame(tick);
    };
    token = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(token);
  }, [frames]);
  const rolling = index < frames.length;
  const active = rolling ? last!.seat : m.turn;
  const done = m.finished && !rolling;
  const myTurn = !rolling && !m.finished && (local || seat === m.turn);
  const disabled = !myTurn || busy;
  const guide = useMemo(() => poolGuide(s.balls, { angle, power }), [s.balls, angle, power]);
  function target(e: PointerEvent<SVGSVGElement>, tap: boolean) {
    const matrix = surface.current?.getScreenCTM();
    if (!matrix) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    if (Math.hypot(pt.x - cue.x, pt.y - cue.y) < 5) return;
    // A tap on a ball centres the aim. Dragging is always continuous.
    const snap = tap && s.balls.find((ball) => ball.id !== 0 && Math.hypot(pt.x - ball.x, pt.y - ball.y) < r);
    aim(angleTo(cue, snap || pt));
  }
  const name = (i: number) => room.players[i].name;
  const result = done ? (m.winner === -1 ? 'A tie on the felt!' : name(m.winner) + ' wins!') : '';
  const call = rolling
    ? name(active) + ' shoots…'
    : done
      ? result
      : !local && active === seat
        ? 'Your turn'
        : name(active) + '’s turn';
  const report = !last
    ? 'First to five colours wins.'
    : rolling
      ? 'Rolling…'
      : last.scratch
        ? 'White ball in! ' +
          (last.pots.length ? name(1 - last.seat) + ' gets +' + last.pots.length + '.' : 'Turn passes.')
        : last.pots.length
          ? name(last.seat) + ' pots ' + last.pots.length + (done ? '!' : ' and shoots again!')
          : 'No pot. Turn passes.';
  const tip =
    s.step === 0
      ? 'Tap or drag to aim. Break the rack!'
      : guide.short
        ? 'Add power to reach your target.'
        : guide.hit
          ? 'Aiming at ' + names[guide.hit.id] + ' ' + guide.hit.id + ' · Drag to adjust'
          : 'Bank shot · Drag to change aim';
  const credited = last?.scratch ? 1 - last.seat : last?.seat;
  return (
    <div className={wide ? 'pqStage pqLandscape' : 'pqStage'}>
      <div className="pqPair">
        {room.players.map((p, i) => {
          const sunk = s.sunk[i],
            count = sunk.length - (rolling && i === credited ? last!.pots.length : 0);
          return (
            <div key={i} className={'pqSeat pqSeat' + i + (i === active && !done ? ' pqActive' : '')}>
              <div>
                <strong>{p.name}</strong>
                <b>{count}</b>
              </div>
              <div className="pqTrack" aria-hidden="true">
                {Array.from({ length: Math.max(5, count) }, (_, n) => (
                  <i key={n} style={n < count ? { background: colours[sunk[n]] } : undefined} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <svg
        className={'pqTable' + (disabled ? '' : ' pqAim')}
        viewBox={`-20 -20 ${(wide ? h : w) + 40} ${(wide ? w : h) + 40}`}
        role="img"
        aria-label={
          'Pool table. ' +
          (s.balls.length - 1) +
          ' colours left. ' +
          (myTurn ? 'Tap or drag to aim, or use the controls.' : '')
        }
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          target(e, true);
        }}
        onPointerMove={(e) => {
          if (!disabled && e.currentTarget.hasPointerCapture(e.pointerId)) target(e, false);
        }}
      >
        <g ref={surface} transform={wide ? `translate(${h} 0) rotate(90)` : undefined}>
          <Table />
          {myTurn && <Sight {...{ cue, angle, power, guide }} />}
          {(rolling ? frames[index] : s.balls).map((ball) => (
            <Ball key={ball.id} ball={ball} wide={wide} />
          ))}
        </g>
      </svg>
      <div className="pqBox">
        <div className="pqCall" role="status">
          {done && <Trophy color="#aa670d" fill="#ffdb66" size={34} />}
          <strong>{call}</strong>
          <span>{report}</span>
          {done && (
            <b>
              {m.points[0]} – {m.points[1]} · {s.step} shots
            </b>
          )}
        </div>
        {!done && (
          <>
            <div className="pqAngles">
              <button
                type="button"
                aria-label="Aim left"
                disabled={disabled}
                onClick={() => aim(poolAngle(angle - 25))}
              >
                <RotateCcw size={18} />
              </button>
              <label>
                {' '}
                Aim
                <input
                  type="range"
                  aria-label="Aim clockwise"
                  disabled={disabled}
                  min={0}
                  max={35999}
                  step={1}
                  value={displayAngle}
                  onChange={(e) => aim(poolAngle(Number(e.target.value) - rotation))}
                  aria-valuetext={displayAngle / 100 + ' degrees clockwise'}
                />
              </label>
              <button
                type="button"
                aria-label="Aim right"
                disabled={disabled}
                onClick={() => aim(poolAngle(angle + 25))}
              >
                <RotateCw size={18} />
              </button>
            </div>
            <div className="pqShot">
              <label>
                <span>
                  Power <b>{power}%</b>
                </span>
                <input
                  type="range"
                  aria-label="Shot power"
                  min={1}
                  max={100}
                  disabled={disabled}
                  value={power}
                  onChange={(e) => setPower(Number(e.target.value))}
                />
              </label>
              <button
                className="btn purple"
                disabled={disabled}
                onClick={() => send({ type: 'pool', step: s.step, angle, power })}
              >
                <Zap size={18} fill="#ffdc62" />
                Shoot
              </button>
            </div>
            <p className="pqTip">{myTurn ? tip : rolling ? '' : name(active) + ' is aiming…'}</p>
          </>
        )}
      </div>
    </div>
  );
}
