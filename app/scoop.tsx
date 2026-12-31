'use client';
import { useEffect, useRef, useState } from 'react';
import { IceCreamCone, Turtle } from 'lucide-react';
import { landingZone, scoopShapes } from '@/lib/arcade';
import { Turn } from './expanded';
import type { Context } from './play';

const flavours = [
  ['Strawberry', '#ff9bbb', '#ed5b8d'],
  ['Pistachio', '#9aebbf', '#54cca0'],
  ['Mango', '#ffe27b', '#ffa746'],
  ['Blueberry', '#b9b0ff', '#9286e9'],
  ['Bubblegum', '#92deff', '#5caae8'],
  ['Peach', '#ffbc96', '#ff8876'],
  ['Raspberry', '#ff84b8', '#df4781'],
  ['Vanilla', '#fff9ce', '#f9cd7a'],
];
const left = (x: number) => 48 + x * 2.24;
const level = (i: number) => 287 - i * 29;
type Shape = keyof typeof scoopShapes;
function Ball({ i, shape }: { i: number; shape?: Shape }) {
  const spec = shape && scoopShapes[shape];
  const [, colour, shade] = flavours[i];
  return (
    <g transform={spec ? 'skewX(' + spec.lean + ') scale(' + spec.scale + ' 1)' : undefined}>
      <path
        d="M-30 6a30 28 0 0 1 60 0c12 9-1 18-11 12q-7 9-19 2-10 7-19-2c-11 6-23-3-11-12Z"
        fill={colour}
        stroke="#472943"
        strokeWidth={3}
      />
      <path
        fill={shade}
        d="M-31 8 Q-22 16-15 7 Q-7 17 0 10 Q10 17 16 8 Q28 14 28 1 Q28 6 32 11 Q32 20 19 16 Q10 24 0 18 Q-13 23-19 16Q-36 20-31 8"
      />
      <path
        d="M-19 -8q3-5 10-7"
        stroke="#fff"
        opacity=".85"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <g fill="#3c2741">
        <ellipse cx={-11} cy={0} rx={2.4} ry={3.5} />
        <ellipse cx={11} cy={0} rx={2.4} ry={3.5} />
      </g>
      <path stroke="#3c2741" fill="none" strokeLinecap="round" strokeWidth="2.6" d="M-4 2Q0 8 4 2" />
    </g>
  );
}
function Slider({
  shape,
  height,
  slow,
  busy,
  margin,
  centre,
  position,
}: {
  shape?: Shape;
  height: number;
  slow: boolean;
  position: { current: number };
  busy: boolean;
  margin: number;
  centre: number;
}) {
  const moving = useRef<SVGGElement>(null),
    aim = useRef<SVGLineElement>(null);

  useEffect(() => {
    position.current = centre > 50 ? 0 : 100;
  }, [height, centre, position]);
  useEffect(() => {
    if (busy) return;
    let frame = 0,
      last = performance.now();
    let direction = position.current > 50 ? -1 : 1;
    function tick(now: number) {
      const elapsed = Math.max(0, Math.min(now - last, 50));
      last = now;
      const x = Math.min(
        100,
        Math.max(0, position.current + direction * elapsed * (0.063 + height * 0.008) * (slow ? 0.42 : 1)),
      );
      if (x === 0 || x === 100) direction *= -1;
      position.current = x;
      moving.current?.setAttribute('transform', 'translate(' + left(x) + ' 35)');
      aim.current?.setAttribute('stroke', Math.abs(Math.round(x) - centre) <= margin ? '#1f9e7e' : '#ad75ae');
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [slow, busy, height, centre, margin, position]);
  return (
    <g ref={moving} transform="translate(48 35)">
      <line ref={aim} x1={0} x2={0} y1={21} y2={level(height) - 36} strokeWidth={2.3} strokeDasharray="4 5" />
      <Ball i={height} shape={shape} />
      <rect x={-38} y={-29} width={76} height={55} fill="transparent" />
    </g>
  );
}
// Keep the position local until the click so network latency never moves the scoop.
export function Sundae(ctx: Context) {
  const { m, room, local, seat, busy, send } = ctx,
    t = m.tower!,
    n = t.centres.length;
  const [slow, toggle] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const active = !m.finished && (local || seat === m.turn);
  const { centre, margin } = landingZone(m);
  const position = useRef(0);
  const turnKey = n + '-' + t.lives;
  const [lastDrop, dropped] = useState('');
  useEffect(() => {
    if (!busy) dropped('');
  }, [busy, turnKey]);
  function drop() {
    if (!active || busy || lastDrop === turnKey) return;
    const x = Math.round(position.current);
    dropped(turnKey);
    send({ type: 'drop', x });
  }
  const partner = room.players[m.turn].name;
  const previous = room.players[1 - m.turn].name;
  const verdict =
    t.last === -1
      ? 'Line up the dotted guide with the green strip.'
      : !m.correct
        ? previous + ' missed that one.'
        : (t.helping ?? Math.abs((t.centres.at(-2) ?? 50) - t.last) <= 3)
          ? 'Perfect drop by ' + previous + '!'
          : previous + ' landed a scoop!';
  return (
    <div className="sundaeGame">
      <div className="sundaeScene">
        <svg
          viewBox="0 0 320 364"
          role="img"
          aria-label={n + ' scoops on the cone, ' + t.lives + ' lives remaining'}
          onClick={drop}
          className={active ? 'canDrop' : ''}
        >
          <path
            fill="#fff"
            opacity=".6"
            d="M0 135q18-34 36-12 32-6 28 24H0zm320-25q-13-15-27-3-27-30-40 6-16 0-16 14h83z"
          />
          <ellipse fill="#cb8daa" opacity=".22" cx="160" cy="349" rx="60" ry="6" />
          <g stroke="#542e49" strokeWidth="3" strokeLinejoin="round">
            <path d="M129 295h62l-27 54q-4 5-8 0z" fill="#f9b457" />
            <path
              d="M137 308l24 32m-12-37 23 27m-9-26 14 17m5-13-24 32m12-37-23 27m9-26-14 17"
              stroke="#bd6d40"
              strokeWidth="2"
            />
            <rect x="122" y="288" width="76" height="15" rx="6" fill="#ffdc82" />
          </g>
          {t.centres.map((x, i) => (
            <g key={i} transform={'translate(' + left(x) + ' ' + level(i) + ')'}>
              <g className="landedScoop">
                <Ball i={i} shape={t.shapes?.[i]} />
              </g>
            </g>
          ))}
          {n === 8 && (
            <g transform={'translate(' + left(centre) + ' 53)'}>
              <path d="M0 0Q0-24 17-24" stroke="#2c9166" strokeWidth="4" fill="none" />
              <circle r={11} stroke="#472943" strokeWidth={2} fill="#ff4778" />
            </g>
          )}
          {!m.finished && (
            <>
              <rect
                x={left(centre - margin)}
                y={level(n) - 4}
                width={margin * 4.48}
                height={9}
                rx="4"
                fill="#32b698"
                stroke="white"
                strokeWidth={2}
              />
              {t.shapes && (
                <rect
                  x={left(centre - 3)}
                  y={level(n) - 4}
                  width={6 * 2.24}
                  height={9}
                  rx="4"
                  fill="#ffcb4a"
                  stroke="white"
                  strokeWidth={1.5}
                />
              )}
              {active ? (
                <Slider
                  shape={t.shapes?.[n]}
                  position={position}
                  key={turnKey}
                  height={n}
                  slow={slow}
                  busy={busy}
                  margin={margin}
                  centre={centre}
                />
              ) : (
                <g transform={'translate(160 35)'} opacity=".65">
                  <Ball i={n} shape={t.shapes?.[n]} />
                </g>
              )}
            </>
          )}
        </svg>
      </div>
      <section className="sundaePanel">
        {m.finished ? (
          <div className="endScene" role="status">
            <h2>{n === 8 ? 'Cherry on top!' : 'Out of hearts!'}</h2>
            <p>
              You stacked <b>{n} of 8 scoops</b> together and landed {t.perfect} perfectly.
            </p>
          </div>
        ) : (
          <>
            <Turn ctx={ctx} i={m.turn}>
              {active ? 'Your drop' : 'Their turn'}
            </Turn>
            <h2>{flavours[n][0]} scoop</h2>
            {t.shapes && (
              <span className="scoopShape">
                {scoopShapes[t.shapes[n]].label} · {t.helping ? 'Wider catch!' : 'Aim for gold'}
              </span>
            )}
            <div className="scoopCount" aria-label={n + ' of 8 scoops landed'}>
              {flavours.map(([name, fill], i) => (
                <i key={name} style={i < n ? { background: fill } : undefined} />
              ))}
            </div>
            <p role="status">{verdict}</p>
            {active ? (
              <>
                <button className="btn purple" disabled={busy || lastDrop === turnKey} onClick={drop}>
                  <IceCreamCone size={20} />
                  Drop scoop
                </button>
                <button className="scoopSlow" aria-pressed={slow} onClick={() => toggle(!slow)}>
                  <Turtle size={20} />
                  Slower mode {slow ? 'on' : 'off'}
                </button>
              </>
            ) : (
              <p className="hint">Waiting for {partner} to drop the next one…</p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
