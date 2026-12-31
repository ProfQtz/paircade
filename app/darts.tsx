'use client';
import { memo, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Crosshair, MousePointer2, Target, Trophy } from 'lucide-react';
import { wedges, dartPoint, dartLabel, pickDartsAim, checkout, visitCap, type DartsAim } from '@/lib/darts';
import type { Context } from './play';

export function DartsScore({ m }: Context) {
  return (
    <span className="headMini">
      <Target size={16} /> {Math.floor(m.darts!.visit / 2) + 1}/{visitCap}
    </span>
  );
}
function band(inner: number, outer: number) {
  const a = Math.sin(Math.PI / 20),
    b = Math.cos(Math.PI / 20);
  return (
    'M ' +
    -a * outer +
    ' ' +
    -b * outer +
    ' A ' +
    outer +
    ' ' +
    outer +
    ' 0 0 1 ' +
    a * outer +
    ' ' +
    -b * outer +
    ' L ' +
    a * inner +
    ' ' +
    -b * inner +
    ' A ' +
    inner +
    ' ' +
    inner +
    ' 0 0 0 ' +
    -a * inner +
    ' ' +
    -b * inner +
    ' Z'
  );
}
const Board = memo(function Board() {
  return (
    <g aria-hidden="true">
      <circle r="205" fill="#18172e" />
      <circle r="201" fill="#29243e" stroke="#635270" strokeWidth="3" />
      <circle r="197" fill="#262239" stroke="#423953" strokeWidth="1.4" />
      <circle r="172" fill="#fff2c6" stroke="#cfa573" strokeWidth="1.8" />
      {wedges.map((v, i) => {
        const plain = i % 2 ? '#ffedcd' : '#332e47',
          colour = i % 2 ? '#19b496' : '#f24d6a',
          a = (i * Math.PI) / 10;
        return (
          <g key={v}>
            <g transform={'rotate(' + i * 18 + ')'} stroke="#ddcbae" strokeWidth="1.05">
              <path fill={plain} d={band(15.9, 99)} />
              <path fill={colour} d={band(99, 107)} />
              <path fill={plain} d={band(107, 162)} />
              <path fill={colour} d={band(162, 170)} />
            </g>
            <text
              x={Math.sin(a) * 185}
              y={-Math.cos(a) * 185 + 7}
              fontSize="21"
              fontWeight="900"
              fill="#fff7e7"
              textAnchor="middle"
            >
              {v}
            </text>
          </g>
        );
      })}
      <circle r="15.9" fill="#17b396" stroke="#ffe7bd" strokeWidth="1.5" />
      <circle r="6.35" fill="#fe4264" stroke="#ffedc3" strokeWidth="1.5" />
    </g>
  );
});
const teams = ['#ff5089', '#549eff'];
function Dart({ seat, latest }: { seat: number; latest: boolean }) {
  return (
    <g className={latest ? 'dtFlying' : ''} aria-hidden="true">
      <circle r="5" stroke="#312545" strokeWidth="1.5" fill="white" />
      <path d="M0 0 L23 -37" stroke="#25233a" strokeWidth="5" strokeLinecap="round" />
      <path d="M0 0 L23 -37" stroke="#f6ecd9" strokeWidth="2" />
      <path d="M6 -9L15 -23" stroke="#ffa94d" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M16 -25 L16 -40 31 -48 32 -31Z"
        fill={teams[seat]}
        stroke="#302744"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M16 -25L31 -48" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}
const numbers = Array.from({ length: 20 }, (_, i) => i + 1);
const clamp = (v: number) => Math.min(1, Math.max(-1, v));

function Visit({ m, room, seat, local, busy, send }: Context) {
  const s = m.darts!,
    active = m.turn,
    done = m.finished,
    myTurn = !done && (local || seat === active);
  const [aim, setAim] = useState<DartsAim>({ value: 20, ring: 1 });
  const left = 301 - m.points[m.turn],
    route = checkout(left, 3 - s.count);
  const target = dartPoint(aim, 0, s.step);
  const lane = dartPoint(aim, 1000, s.step);
  const meter = useRef<HTMLSpanElement>(null),
    sight = useRef<SVGCircleElement>(null);
  const phase = useRef(-1000);
  const targetRef = useRef(aim);
  useEffect(() => {
    targetRef.current = aim;
  }, [aim]);
  useEffect(() => {
    if (!myTurn) return;
    let token = 0;
    const beginning = performance.now();
    const swing = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1800 : 1100;
    function update(now: number) {
      const t = ((now - beginning) / swing) % 2;
      const d = clamp(1 - 2 * Math.abs(t - 1));
      phase.current = Math.round(1000 * d);
      const p = dartPoint(targetRef.current, phase.current, s.step);
      if (meter.current) meter.current.style.left = 50 + 46 * d + '%';
      if (sight.current) {
        sight.current.setAttribute('cx', String(p.x));
        sight.current.setAttribute('cy', String(p.y));
      }
      token = requestAnimationFrame(update);
    }
    update(beginning);
    return () => cancelAnimationFrame(token);
  }, [myTurn, s.step]);
  function point(e: PointerEvent<SVGSVGElement>) {
    if (!myTurn || busy || !e.isPrimary) return;
    const box = e.currentTarget.getBoundingClientRect(),
      x = ((e.clientX - box.left) / box.width - 0.5) * 414,
      y = ((e.clientY - box.top) / box.height - 0.5) * 414;
    if (Math.hypot(x, y) <= 207) setAim(pickDartsAim(x, y));
  }
  const hit = s.hits.at(-1),
    name = (n: number) => room.players[n].name;
  const darts = hit ? s.hits.filter((h) => h.visit === hit.visit) : [];
  const result = !done ? '' : m.winner === -1 ? 'Draw!' : name(m.winner) + ' wins!';
  const last = hit
    ? name(hit.seat) +
      ' · ' +
      hit.label +
      (hit.bust
        ? ' · Bust! Back to ' + hit.after
        : hit.score
          ? ' · ' + hit.before + ' − ' + hit.score + ' = ' + hit.after
          : ' · ' + hit.after + ' left')
    : 'Tap a number or ring to aim.';
  const routeText = route.map(dartLabel).join(' → ');
  const goal = aim.ring * aim.value;
  const hint = route.length
    ? 'Finish with ' + routeText
    : goal > left
      ? 'That would bust.'
      : left > 60
        ? 'Triple 20 scores 60.'
        : 'Leave 20 or less to finish.';
  return (
    <div className="dtGrid">
      <div className="dtPlayers">
        {room.players.map((p, i) => (
          <div key={i} className={'dtP' + i + ((done ? m.winner : active) === i ? ' dtCurrent' : '')}>
            <strong>{p.name}</strong>
            <b>{301 - m.points[i]}</b>
            <small>left</small>
          </div>
        ))}
      </div>
      <svg
        className={'dtBoard' + (myTurn ? ' dtReady' : '')}
        viewBox="-207 -207 414 414"
        role="img"
        aria-label={
          'Dartboard. ' + (myTurn ? 'Tap a wedge to aim or use the controls.' : '') + (hit ? ' ' + last : '')
        }
        onPointerDown={(e) => {
          if (myTurn && !busy && e.isPrimary && e.button === 0) {
            e.currentTarget.setPointerCapture(e.pointerId);
            point(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
        }}
      >
        <Board />
        {darts.map((h, i) => (
          <g
            key={h.visit + '-' + i}
            transform={'translate(' + h.x + ' ' + h.y + ')'}
            opacity={h === hit ? 1 : 0.67}
          >
            <Dart seat={h.seat} latest={h === hit} />
          </g>
        ))}
        {myTurn && (
          <g pointerEvents="none">
            <path
              d={'M' + (target.x * 2 - lane.x) + ' ' + (target.y * 2 - lane.y) + 'L' + lane.x + ' ' + lane.y}
              stroke="#241d42"
              strokeWidth="4"
              opacity=".42"
            />
            <path
              d={'M' + (target.x * 2 - lane.x) + ' ' + (target.y * 2 - lane.y) + 'L' + lane.x + ' ' + lane.y}
              stroke="#fff"
              strokeWidth="2"
              strokeDasharray="3 4"
            />
            <circle cx={target.x} cy={target.y} r="10" fill="none" stroke="#29223e" strokeWidth="6" />
            <circle cx={target.x} cy={target.y} r="10" fill="none" stroke="white" strokeWidth="3" />
            <circle ref={sight} r="6" fill="#ffdf44" stroke="#241d42" strokeWidth="2.5" />
          </g>
        )}
      </svg>
      <div className="dtControls">
        <div role="status" className="dtStatus">
          <strong>
            {done ? (
              <>
                <Trophy size={21} />
                {result}
              </>
            ) : (
              <>
                {name(active)}
                {name(active).endsWith('s') ? '’' : '’s'} turn <span> Dart {s.count + 1}/3</span>
              </>
            )}
          </strong>
          <p key={s.step} className={hit?.bust ? 'dtBust' : ''}>
            {last}
          </p>
        </div>
        {myTurn ? (
          <>
            <div className="dtAim">
              <label>
                <Crosshair size={16} />
                <select
                  aria-label="Target number"
                  disabled={busy}
                  value={aim.value}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    setAim({ value, ring: value === 25 ? 2 : aim.ring });
                  }}
                >
                  {numbers.map((n) => (
                    <option value={n} key={n}>
                      {n}
                    </option>
                  ))}
                  <option value={25}>Bull</option>
                </select>
              </label>
              <div role="group" aria-label="Ring">
                {(aim.value === 25 ? ['25', '50'] : ['Single', 'Double', 'Triple']).map((label, i) => (
                  <button
                    type="button"
                    key={label}
                    disabled={busy}
                    aria-pressed={aim.ring === i + 1}
                    onClick={() => setAim({ ...aim, ring: i + 1 })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="dtRelease">
              <div className="dtRail" aria-hidden="true">
                <i />
                <span ref={meter} />
              </div>
              <button
                type="button"
                className="btn purple"
                disabled={busy}
                onClick={() => send({ type: 'darts', step: s.step, ...aim, release: phase.current })}
              >
                Throw <MousePointer2 size={17} />
              </button>
            </div>
            <div className="dtAdvice">
              <b className={goal > left ? 'dtOver' : ''}>
                {goal > left ? 'Bust' : 'Aim'} · {goal}
              </b>
              <span>{hint}</span>
            </div>
          </>
        ) : done ? (
          <div className="dtFinal">
            <b>
              {left === 0
                ? 'Checked out in ' + s.hits.filter((h) => h.seat === m.turn).length + ' darts'
                : 'After ' + visitCap + ' turns each'}
            </b>
            {room.players.map((p, i) => (
              <div key={i}>
                <span>{p.name}</span>
                <b>{m.points[i]} scored</b>
              </div>
            ))}
          </div>
        ) : (
          <p className="dtWait">{name(active)} is lining up a shot…</p>
        )}
        <p className="dtPrompt">
          {done
            ? ''
            : myTurn
              ? 'Throw when the gold dot meets the centre.'
              : 'Both scores update after each throw.'}
        </p>
      </div>
    </div>
  );
}
export function DartsGame(ctx: Context) {
  return <Visit key={ctx.m.darts!.visit} {...ctx} />;
}
