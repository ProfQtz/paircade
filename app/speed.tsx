'use client';
import { useEffect, useState, useMemo } from 'react';
import { Flag, Trophy, Fuel, Gauge, Wind, Zap } from 'lucide-react';
import { finish, lap, gears, speedCircuits, speedPreview, type SpeedState, type Gear } from '@/lib/speed';
import { NextStep } from './expanded';
import type { Context } from './play';

const paints = [
  ['#ff4485', '#a7114e', '#ffd6e2'],
  ['#3983ff', '#1b3ba5', '#d4edff'],
];
export function SpeedScore({ room, m }: Context) {
  return (
    <span
      className="ssScore headMini"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <i />
      {m.points.join(' – ')}
      <i />
    </span>
  );
}

// Centre lines travel anticlockwise from the chequered stripe. Sample the cubic
// segments by arc length to space the visual checkpoints and car motion evenly.
type XY = [number, number];
const nodes: XY[][] = [
  [
    [173, 211],
    [272, 205],
    [317, 162],
    [310, 78],
    [249, 42],
    [125, 42],
    [53, 70],
    [47, 155],
    [96, 204],
  ],
  [
    [170, 178],
    [262, 206],
    [316, 173],
    [307, 109],
    [234, 42],
    [134, 77],
    [62, 56],
    [40, 134],
    [102, 200],
  ],
  [
    [172, 212],
    [269, 180],
    [314, 103],
    [279, 42],
    [185, 61],
    [94, 41],
    [39, 91],
    [76, 172],
  ],
  [
    [178, 207],
    [265, 199],
    [318, 142],
    [298, 67],
    [232, 42],
    [118, 43],
    [80, 85],
    [39, 153],
    [71, 206],
  ],
  [
    [167, 181],
    [273, 210],
    [316, 168],
    [315, 72],
    [272, 42],
    [191, 73],
    [114, 41],
    [48, 76],
    [51, 179],
    [101, 208],
  ],
  [
    [173, 207],
    [258, 210],
    [316, 157],
    [307, 82],
    [230, 75],
    [165, 41],
    [79, 45],
    [36, 104],
    [67, 173],
  ],
  [
    [172, 193],
    [265, 206],
    [319, 171],
    [309, 106],
    [284, 51],
    [224, 45],
    [159, 72],
    [78, 58],
    [38, 113],
    [69, 199],
  ],
  [
    [174, 206],
    [260, 209],
    [316, 160],
    [295, 85],
    [236, 56],
    [152, 36],
    [90, 65],
    [41, 137],
    [86, 207],
  ],
];
function buildCircuit(points: XY[]) {
  const n = points.length;
  const curve = (i: number, u: number, j: number) => {
    const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((k) => points[(k + n) % n][j]);
    return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  };
  const line = [{ x: points[0][0], y: points[0][1], at: 0 }];
  for (let i = 0; i < n; i++)
    for (let j = 1; j <= 48; j++) {
      const x = curve(i, j / 48, 0),
        y = curve(i, j / 48, 1),
        prev = line.at(-1)!;
      line.push({ x, y, at: prev.at + Math.hypot(x - prev.x, y - prev.y) });
    }
  const path =
    'M' +
    line
      .filter((_, i) => i % 3 === 0)
      .map((p) => p.x.toFixed(1) + ' ' + p.y.toFixed(1))
      .join('L') +
    'Z';
  const point = (space: number, lane: number) => {
    const distance = ((((space % lap) + lap) % lap) / lap) * line.at(-1)!.at;
    const i = Math.max(
        1,
        line.findIndex((p) => p.at >= distance),
      ),
      a = line[i - 1],
      b = line[i];
    const mix = (distance - a.at) / (b.at - a.at);
    const angle = Math.atan2(b.y - a.y, b.x - a.x),
      offset = (lane - 0.5) * 20;
    const x = a.x + (b.x - a.x) * mix - Math.sin(angle) * offset;
    const y = a.y + (b.y - a.y) * mix + Math.cos(angle) * offset;
    return { x, y, angle: (angle * 180) / Math.PI };
  };
  return { point, path };
}
const roads = nodes.map(buildCircuit);
const themes = [
  ['#75e6e2', '#38bddf', '#fbea96', '#f5bd63'],
  ['#ffb3d5', '#fa7eb5', '#fff0c2', '#eba77e'],
  ['#afe3a1', '#72bc87', '#8be0ce', '#54adc2'],
  ['#ceefff', '#79bbe4', '#f7fcff', '#aacde2'],
  ['#ffda92', '#f2a863', '#ffbd78', '#e58553'],
  ['#bbaaff', '#9f68ea', '#f5eaff', '#cda9f4'],
  ['#5ed2d2', '#2086be', '#84e9cc', '#59b4cc'],
  ['#5057ac', '#2c2564', '#a281de', '#7654bb'],
];
function Landmark({ id, x, y, size = 1 }: { id: number; x: number; y: number; size?: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cy="1" rx="13" ry="4" fill="#443874" opacity=".22" />
      {id === 0 ? (
        <>
          <path d="M2 0Q2 -14 -6 -22" stroke="#b4754f" strokeWidth="6" fill="none" />
          <path
            d="M-6 -22 Q-15 -36 -23 -22 Q-15 -25 -6 -22 Q-20 -20 -16 -8 Q-10 -17 -6 -22 Q-3 -7 9 -10 Q4 -16 -6 -22 Q4 -27 14 -23 Q9 -35 -6 -22 Q0 -36 -12 -36 Z"
            fill="#20b973"
            stroke="#19775f"
            strokeWidth="1.6"
          />
          <circle cx="-5" cy="-20" r="3.4" fill="#bd6b31" />
        </>
      ) : id === 1 ? (
        <>
          <path d="M0 0V-18" stroke="white" strokeWidth="5" />
          <circle cy="-22" r="13" fill="#ff5c91" stroke="#a93077" strokeWidth="2" />
          <path
            d="M-10 -20A10 10 0 1 1 7 -16 C1 -9 -9 -16 -5 -24 Q-2 -29 3 -24"
            fill="none"
            stroke="#fff2cc"
            strokeWidth="3.5"
          />
        </>
      ) : id === 2 ? (
        <>
          <path d="M0 0V-17" stroke="#865044" strokeWidth="5" />
          <path
            d="M-4 -8 Q-21 -8 -15 -24 Q-13 -28 -10 -27 Q-1 -42 9 -29 Q17 -30 17 -19 Q17 -10 8 -10 Q5 -6 -4 -8"
            fill="#ffa9cd"
            stroke="#e879a6"
            strokeWidth="2"
          />
          <path d="M-9 -23 Q-7 -29 -1 -29" stroke="#ffeffa" strokeWidth="3" fill="none" />
        </>
      ) : id === 3 ? (
        <>
          <path d="M-15 0L0 -31L16 0Z" fill="#378a95" stroke="#286486" strokeWidth="2" />
          <path d="M-9 -11L0 -33L11 -11L3 -15L0 -10L-5 -15Z" fill="white" />
        </>
      ) : id === 4 ? (
        <>
          <path
            d="M0 -1V-30 M-1 -10Q-12 -10 -12 -21M0 -15Q12 -15 11 -25"
            stroke="#398569"
            strokeWidth="8"
            fill="none"
          />
          <path d="M-1 -28V-4" stroke="#79c789" strokeWidth="3" />
          <circle cy="-33" r="4" fill="#ff6f82" />
        </>
      ) : id === 5 ? (
        <>
          <path d="M-18 0A9 9 0 1 1 -16 -17 A14 14 0 0 1 10 -19A10 10 0 1 1 15 0Z" fill="white" />
          <path d="M-7 -10v2m12 -2v2" stroke="#7349a8" strokeWidth="3" />
          <path d="M-3 -8q2 4 5 0" stroke="#7349a8" strokeWidth="1.6" fill="none" />
        </>
      ) : id === 6 ? (
        <>
          <path
            d="M0 0L-1 -27M0 -9Q-13 -10 -13 -24M-1 -15Q9 -14 9 -29 M-12 -15L-19 -17M8 -21L16 -26"
            stroke="#ff8279"
            strokeWidth="6"
            fill="none"
          />
          <circle cx="3" cy="-35" r="3" fill="#d4f5fb" />
        </>
      ) : (
        <>
          <circle cy="-13" r="15" fill="#ffbd70" stroke="#ff916b" strokeWidth="2" />
          <path d="M-14 -12C-42 10 42 -15 13 -21" stroke="#fdf6bf" fill="none" strokeWidth="4" />
          <circle cx="-5" cy="-19" r="3" fill="#ffedd0" />
        </>
      )}
    </g>
  );
}
function Track({ round, s }: { round: number; s: SpeedState }) {
  const road = roads[round],
    theme = themes[round],
    flag = road.point(0, 0.5);
  return (
    <>
      <defs>
        <linearGradient id="ssGround" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={theme[0]} />
          <stop offset="1" stopColor={theme[1]} />
        </linearGradient>
        <pattern id="ssChecks" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#312747" />
          <path fill="white" d="M0 0h4v4H0zM4 4h4v4H4z" />
        </pattern>
      </defs>
      <rect width="360" height="250" fill="url(#ssGround)" />
      {Array.from({ length: 45 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 89) % 356}
          cy={(i * i * 43 + 17) % 250}
          r={1 + (i % 3)}
          fill="#fff"
          opacity=".48"
        />
      ))}
      <path
        d={road.path}
        fill={theme[2]}
        stroke={theme[3]}
        strokeWidth="65"
        strokeLinejoin="round"
        transform="translate(0 4)"
      />
      <path d={road.path} fill="none" stroke={theme[2]} strokeWidth="61" strokeLinejoin="round" />
      {[
        [155, 145, 1.12],
        [203, 150, 0.94],
        [110, 133, 0.72],
        [248, 132, 0.72],
        [18, 245, 0.72],
        [341, 46, 0.78],
      ].map(([x, y, z], i) => (
        <Landmark key={i} id={round} x={x} y={y} size={z} />
      ))}
      <g fill="none" strokeLinejoin="round">
        <path d={road.path} stroke="#433258" strokeWidth="51" />
        <path d={road.path} stroke="#fff4f4" strokeWidth="47" />
        <path d={road.path} stroke="#f75271" strokeWidth="47" strokeDasharray="12 13" />
        <path d={road.path} stroke="#534f70" strokeWidth="40" />
        <path d={road.path} stroke="#bbb4d2" strokeWidth="1.5" strokeDasharray="7 6" />
      </g>
      <g transform={'translate(' + flag.x + ' ' + flag.y + ') rotate(' + flag.angle + ')'}>
        <rect x="-8" y="-20" width="16" height="40" fill="url(#ssChecks)" />
        <path d="M15 -6l7 6 -7 6" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
      </g>
      {[0, 1].flatMap((lane) =>
        Array.from({ length: lap - 1 }, (_, i) => {
          const k = i + 1,
            p = road.point(k, lane);
          return (
            <g key={lane + '-' + i} transform={'translate(' + p.x + ' ' + p.y + ')'}>
              {s.cones[lane].includes(k) ? (
                <>
                  <path d="M-6 5 L-2 -7Q0 -10 2 -7L6 5Z" fill="#ff833f" stroke="#61253c" strokeWidth="1.5" />
                  <path d="M-3 -2H3L4 1H-4Z" fill="#fff" />
                  <path d="M-6 5H6" strokeWidth="3" stroke="#ff7b38" strokeLinecap="round" />
                </>
              ) : s.boosts[lane].includes(k) ? (
                <>
                  <circle r="8" fill="#ffca29" stroke="#fff3b1" strokeWidth="1.2" />
                  <path d="M1 -6L-5 1H-1L-2 6L5 -1H1L3 -6Z" fill="#924111" />
                </>
              ) : (
                <circle r="2.5" fill="#a29ebc" />
              )}
            </g>
          );
        }),
      )}
    </>
  );
}
function Car({
  i,
  spot,
  active,
  flame,
  paired,
}: {
  i: number;
  spot: { x: number; y: number; angle: number };
  active: boolean;
  flame: boolean;
  paired: boolean;
}) {
  const [paint, outline, shine] = paints[i];
  return (
    <g
      transform={
        'translate(' +
        spot.x +
        ' ' +
        spot.y +
        ') rotate(' +
        spot.angle +
        ') scale(' +
        (paired ? 0.69 : 1) +
        ')'
      }
    >
      {active && <ellipse rx="17" ry="11" fill="#fff" opacity=".8" />}
      {flame && <path d="M-11 -5L-26 0L-11 5" fill="#ffad00" stroke="#fff883" strokeWidth="2" />}
      {[-9, 6].map((x) => (
        <rect x={x} y="-9" width="6" height="18" rx="2" key={x} fill="#211f3c" />
      ))}
      <rect x="-13" y="-7" width="26" height="14" rx="5" fill={paint} stroke={outline} strokeWidth="1.8" />
      <path d="M-6 -5H4Q8 0 4 5H-6Q-9 0 -6 -5" fill="#26214f" />
      <rect x="-5" y="-5.5" width="6" height="11" rx="1" fill={shine} />
      <path d="M2 -4L3 -2M11 -4v2M11 2v2" stroke="white" strokeWidth="2.3" strokeLinecap="round" />
      <rect x="-14" y="-7" width="3" height="14" rx="1.5" fill={outline} />
    </g>
  );
}

const titles = ['Charge', 'Drift', 'Nitro'];
const lanes = ['Inside', 'Outside'];
function Race(ctx: Context) {
  const { m, room, busy, local, seat, send } = ctx;
  const { round, revealed } = m;
  const turn = m.quick && !local ? seat : m.turn;
  const s = m.speed!,
    trackId = s.track ?? round,
    track = speedCircuits[trackId],
    road = roads[trackId],
    last = s.last;
  const name = (i: number) => room.players[i].name;
  const [lane, steer] = useState(s.lane[turn]);
  const [gear, select] = useState<Gear>('drift');
  // Opening the second driver's private view must not replay the previous move.
  const [progress, animate] = useState(last && m.ready === -1 && s.locked === undefined ? 0 : 1);
  const rolling = !!last && progress < 1,
    mine = m.quick ? s.locked !== turn : local || seat === turn;
  const active = mine && !rolling && !busy && !revealed;
  const duration =
    last && s.locked === undefined ? 230 + Math.max(...(s.pair ?? [last]).map((d) => d.gain)) * 76 : 0;
  useEffect(() => {
    if (!duration || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animate(1);
      return;
    }
    let id = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const fraction = Math.max(0, Math.min(1, (now - start) / duration));
      animate(fraction);
      if (fraction < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [duration]);
  const terrain = useMemo(() => <Track round={trackId} s={s} />, [trackId, s]);
  const plan = speedPreview(s, turn, lane, gear);
  const index = rolling && !m.quick ? last.seat : turn;
  const positions = s.distance.map((n, i) => {
    const drive = s.pair?.[i] ?? (i === index ? last : null);
    if (rolling && drive) {
      const t = progress * progress * (3 - 2 * progress);
      const offset = drive.gain * t;
      return {
        distance: drive.from + offset,
        lane: drive.startLane + (drive.lane - drive.startLane) * Math.min(1, offset),
      };
    }
    return { distance: n, lane: s.lane[i] };
  });
  const sameTile =
    positions[0].distance % lap === positions[1].distance % lap && positions[0].lane === positions[1].lane;
  const preview = mine && !revealed && !rolling;
  const guide = preview
    ? Array.from({ length: plan.gain * 8 + 1 }, (_, j) =>
        road.point(plan.from + j / 8, plan.startLane + (lane - plan.startLane) * Math.min(1, j / 8)),
      )
    : [];
  const next = guide.at(-1);
  const result = s.log[round]?.winner;
  const lastChance = Math.max(...s.distance) >= finish;
  const title = rolling
    ? m.quick
      ? 'Off you go!'
      : name(index) + ' drives…'
    : revealed
      ? result < 0
        ? 'One point each!'
        : name(result) + ' wins 2 points!'
      : m.quick
        ? !mine
          ? 'Move locked!'
          : local
            ? name(turn) + ' · Pick in secret'
            : s.locked !== undefined
              ? name(s.locked) + ' is ready'
              : 'Pick in secret'
        : !local && mine
          ? 'Your turn'
          : name(turn) + '’s turn';
  const note = plan.braked
    ? 'Cone stops you early'
    : plan.boost
      ? 'Gold bolt adds 2'
      : gear === 'drift'
        ? 'Skip cones & switch for free'
        : plan.switched
          ? 'Lane switch costs 1'
          : gear === 'charge'
            ? s.fuel[turn] === 3
              ? 'Fuel tank full'
              : 'Gain a nitro can'
            : 'Spend a nitro can';
  return (
    <div className="ssRace">
      <div className="ssTitle">
        <h2>{track.title}</h2>
        <span>
          <Flag size={15} />
          {revealed
            ? 'Finish'
            : lastChance
              ? 'Last turn'
              : 'Lap ' + (s.distance[index] < lap ? 1 : 2) + ' of 2'}
        </span>
      </div>
      <div className="ssGrid">
        {room.players.map((p, i) => (
          <div key={i} className={'ssRider ssR' + i + (i === index && !revealed ? ' ssActive' : '')}>
            <div>
              <i />
              <b>{p.name}</b>
              <strong>
                {s.distance[i]}
                {s.distance[i] < finish ? ' / ' + finish : ' 🏁'}
              </strong>
            </div>
            <div>
              <span>{lanes[s.lane[i]]}</span>
              <span aria-label={s.fuel[i] + ' nitro cans'}>
                {[1, 2, 3].map((n) => (
                  <Fuel key={n} size={15} style={{ opacity: n <= s.fuel[i] ? 1 : 0.24 }} />
                ))}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="ssMap">
        <svg
          viewBox="0 0 360 250"
          role="img"
          aria-label={
            track.title +
            '. Two laps of 18 spaces. ' +
            room.players
              .map((p, i) => p.name + ' at ' + s.distance[i] + ' on the ' + lanes[s.lane[i]] + ' lane')
              .join('. ')
          }
        >
          {terrain}
          {next && (
            <>
              <polyline
                points={guide.map((p) => p.x + ',' + p.y).join(' ')}
                fill="none"
                stroke="white"
                strokeDasharray="2 6"
                strokeLinecap="round"
                strokeWidth="3"
              />
              <circle cx={next.x} cy={next.y} r="9.5" fill="none" stroke="white" strokeWidth="2.3" />
            </>
          )}
          {[1 - index, index].map((i) => {
            const drive = s.pair?.[i] ?? (i === index ? last : null);
            const p = positions[i],
              pos = road.point(p.distance, p.lane);
            if (sameTile) {
              pos.x += (i === 0 ? -10 : 10) * Math.cos((pos.angle * Math.PI) / 180);
              pos.y += (i === 0 ? -10 : 10) * Math.sin((pos.angle * Math.PI) / 180);
            }
            return (
              <Car
                key={i}
                i={i}
                spot={pos}
                paired={sameTile}
                active={i === index && !revealed}
                flame={rolling && !!drive && (drive.gear === 'nitro' || drive.boost)}
              />
            );
          })}
        </svg>
        <div className="ssKey">
          <span>
            <Zap size={15} fill="#ffcd4c" color="#a85a08" />
            Land for +2
          </span>
          <span>
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path fill="#ff8048" stroke="#8c422c" d="M7 1h2l5 13H2z" />
              <path d="M5 6h6l1 3H4Z" fill="white" />
            </svg>
            Stops your car
          </span>
        </div>
      </div>
      <div className="ssInfo">
        <h3 role="status">{title}</h3>
        {revealed ? (
          <>
            <p>
              {s.log[round].turns} turns each · {s.distance.join(' – ')} spaces
            </p>
            <div className="ssAsk">{s.prompt}</div>
            <NextStep {...ctx} busy={rolling || busy} />
          </>
        ) : mine ? (
          <>
            <div className="ssLanes" role="group" aria-label="Pick your racing line">
              {lanes.map((label, i) => (
                <button key={i} disabled={!active} aria-pressed={lane === i} onClick={() => steer(i)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="ssGears" role="group" aria-label="Driving style">
              {gears.map((v, j) => {
                const disabled = v === 'nitro' && !s.fuel[turn];
                const Icon = [Fuel, Wind, Gauge][j];
                return (
                  <button
                    key={j}
                    disabled={!active || disabled}
                    aria-pressed={gear === v}
                    onClick={() => select(v)}
                  >
                    <Icon size={18} />
                    {titles[j]}
                    <span>{disabled ? 'Empty' : '+' + speedPreview(s, turn, lane, v).gain}</span>
                  </button>
                );
              })}
            </div>
            <p aria-live="polite">{note}</p>
            <button
              className="btn purple"
              disabled={!active}
              onClick={() => send({ type: 'speed', step: s.step, gear, lane })}
            >
              {m.quick ? 'Lock move' : 'Drive'} · +{plan.gain}
            </button>
          </>
        ) : (
          <p>Waiting for {name(m.turn)} to pick a lane and drive.</p>
        )}
        {!revealed && (
          <small>
            {s.pair
              ? s.pair
                  .map(
                    (d) =>
                      name(d.seat) +
                      ' · ' +
                      titles[gears.indexOf(d.gear)] +
                      ' +' +
                      d.gain +
                      (d.boost ? ' ⚡' : ''),
                  )
                  .join('  /  ')
              : last
                ? name(last.seat) +
                  ' · ' +
                  titles[gears.indexOf(last.gear)] +
                  ' +' +
                  last.gain +
                  (last.boost ? ' with a bolt' : last.braked ? ' at a cone' : '')
                : m.quick
                  ? 'Both cars move when you’ve locked in. Hit the same bolt and you both get +2.'
                  : 'Choose a lane, then a driving style.'}
          </small>
        )}
      </div>
    </div>
  );
}
export function SpeedGame(ctx: Context) {
  const { m, room } = ctx;
  if (!m.finished) return <Race key={m.key + '-' + m.speed!.step + '-' + m.round} {...ctx} />;
  return (
    <div className="ssEnd">
      <Trophy size={46} color="#b36c12" fill="#ffd05b" />
      <h2 role="status">
        {m.winner === -1 ? 'Championship draw!' : room.players[m.winner].name + ' takes the cup!'}
      </h2>
      <p>
        {m.points.join(' – ')} points across {m.speed!.log.length} races
      </p>
      <table>
        <thead>
          <tr>
            <th>Distance</th>
            {room.players.map((p, i) => (
              <th key={i}>{p.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.speed!.log.map(({ title, distance, winner }) => (
            <tr key={title}>
              <th>{title}</th>
              {distance.map((v, i) => (
                <td className={winner === i ? 'ssWon' : ''} key={i}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
