'use client';
import { useState } from 'react';
import { Anchor, ArrowDown, ArrowRight, Crosshair, LockKeyhole, Radar, Shuffle, Trophy } from 'lucide-react';
import type { Context } from './play';
import {
  boats,
  cellsToWin,
  coord,
  hull,
  nearby,
  ocean,
  randomFleet,
  scanLimit,
  side,
  type FleetShot,
} from '@/lib/fleet';

export function FleetScore({ room, m }: Context) {
  return (
    <span
      className="headMini fsScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i] + ' hits').join(', ')}
    >
      <Crosshair size={16} />
      {m.points[0]} – {m.points[1]}
    </span>
  );
}

// Each boat spans its actual board cells. Its windows mark the square centres.
function Boat({ ship, selected, wreck }: { ship: number[]; selected: boolean; wreck: boolean }) {
  const start = ship[0],
    len = ship.length,
    end = len * 48,
    vertical = ship[1] - start === side;
  const paint = boats.find((b) => b.size === len)!.paint;
  return (
    <svg
      aria-hidden="true"
      className={'fsBoat' + (selected ? ' fsLit' : '') + (wreck ? ' fsWreck' : '')}
      style={{
        gridColumn: (start % side) + 1 + ' / span ' + (vertical ? 1 : len),
        gridRow: Math.floor(start / side) + 1 + ' / span ' + (vertical ? len : 1),
      }}
      viewBox={vertical ? '0 0 48 ' + end : '0 0 ' + end + ' 48'}
    >
      <g
        transform={vertical ? 'translate(48 0) rotate(90)' : undefined}
        stroke="#16365a"
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          d={
            'M7 11Q8 6 14 6H' +
            (end - 30) +
            'Q' +
            (end - 14) +
            ' 6 ' +
            (end - 3) +
            ' 24Q' +
            (end - 14) +
            ' 42 ' +
            (end - 30) +
            ' 42H14Q8 42 7 37Z'
          }
          fill={paint}
        />
        <path
          d={'M13 12H' + (end - 29) + 'q10 0 17 10'}
          fill="none"
          stroke="#fff"
          opacity=".76"
          strokeWidth="4"
        />
        <path
          d={'M12 36H' + (end - 30) + 'q9 0 14 -6'}
          fill="none"
          stroke="#16365a"
          opacity=".25"
          strokeWidth="5"
        />
        <rect x="4" y="16" width="7" height="16" rx="3" fill="#eef8ff" />
        {ship.map((cell, i) => (
          <g key={cell} transform={'translate(' + (i * 48 + 24) + ' 24)'}>
            {i === 0 ? (
              <>
                <path
                  d="M-9 -1V-10L-4 -6Q0 -8 4 -6L9 -10V-1C13 11 -13 11 -9 -1Z"
                  fill="#fff7de"
                  strokeWidth="1.8"
                />
                <path d="M-4 -1v1m8 -1v1m-5 3q1 1 2 0" strokeWidth="1.9" fill="none" />
              </>
            ) : (
              <>
                <circle r="9.4" fill="#fff9e8" strokeWidth="2" />
                <circle r="6.2" strokeWidth="1.4" fill="#296283" />
                <path d="M-3 -2l2 -2" stroke="white" strokeWidth="2.6" />
              </>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}

function Mark({ hit }: { hit: boolean }) {
  return hit ? (
    <svg className="fsMark" viewBox="0 0 40 40" aria-hidden="true">
      <path
        stroke="#712644"
        strokeWidth="2.3"
        strokeLinejoin="round"
        fill="#ff603d"
        d="M20 2L25 10L35 6L31 16L38 22L28 25L28 36L20 30L11 36L12 26L2 23L10 16L6 7L16 11Z"
      />
      <path d="M20 10L23 18L30 20L23 23L20 29L17 23L11 20L17 18Z" fill="#fff286" />
    </svg>
  ) : (
    <i className="fsMiss" />
  );
}
function MapGrid({
  label,
  layout,
  shots,
  selected = -1,
  aim = -1,
  zone = -1,
  onTap,
}: {
  label: string;
  layout: number[][];
  shots: FleetShot[];
  selected?: number;
  aim?: number;
  zone?: number;
  onTap?: (cell: number) => void;
}) {
  return (
    <div className="fsOcean" role="group" aria-label={label}>
      <div className="fsLetters" aria-hidden="true">
        {Array.from('ABCDEFG', (x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
      <div className="fsDigits" aria-hidden="true">
        {Array.from('1234567', (x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
      <div className="fsGrid">
        {layout.map((ship, i) => (
          <Boat
            key={ship[0]}
            ship={ship}
            selected={selected === i}
            wreck={ship.every((n) => shots.some((s) => s.cell === n))}
          />
        ))}
        {ocean.map((cell) => {
          const mark = shots.find((s) => s.cell === cell),
            boat = layout.find((b) => b.includes(cell));
          const inside = zone >= 0 && nearby(zone, cell);
          const vessel = boat && boats.find((b) => b.size === boat.length);
          const name = [
            coord(cell),
            vessel?.name,
            mark ? (mark.hit ? 'hit' : 'miss') : '',
            inside ? 'in scan' : '',
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <button
              key={cell}
              type="button"
              aria-label={name}
              aria-pressed={onTap ? cell === aim : undefined}
              disabled={!onTap}
              onClick={() => onTap?.(cell)}
              style={{ gridColumn: (cell % side) + 1, gridRow: Math.floor(cell / side) + 1 }}
              className={
                (inside ? 'fsZone ' : '') +
                (aim === cell ? 'fsAim ' : '') +
                (mark && mark === shots.at(-1) ? 'fsLast' : '')
              }
            >
              {mark ? <Mark hit={mark.hit} /> : null}
              {aim === cell && <Crosshair size={25} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Dock({ m, room, seat, busy, send }: Context) {
  const s = m.fleet!,
    active = m.turn === seat;
  const [layout, set] = useState(s.ships[seat]);
  const [chosen, pick] = useState(0),
    [down, rotate] = useState(layout[0][1] - layout[0][0] === side);
  const [warning, warn] = useState('');
  function select(i: number) {
    pick(i);
    rotate(layout[i][1] - layout[i][0] === side);
    warn('');
  }
  function place(cell: number) {
    const ship = hull(cell, boats[chosen].size, down);
    if (!ship.length) {
      warn('Try a square further ' + (down ? 'up.' : 'left.'));
      return;
    }
    if (layout.some((other, i) => i !== chosen && other.some((n) => ship.includes(n)))) {
      warn('Another boat is in the way.');
      return;
    }
    set(layout.map((b, i) => (i === chosen ? ship : b)));
    warn('');
  }
  const waiting = s.step === 0 ? 'Your turn to hide comes next.' : 'Your boats are locked in.';
  return (
    <div className="fsStage">
      <h2 className="fsTitle">
        <Anchor size={20} />
        {active ? room.players[seat].name + ' · Hide your boats' : 'Waiting for ' + room.players[m.turn].name}
      </h2>
      <div className="fsBoard">
        <MapGrid
          label="Your private map"
          layout={layout}
          shots={[]}
          selected={active ? chosen : -1}
          onTap={active && !busy ? place : undefined}
        />
      </div>
      <div className="fsTools">
        {!active ? (
          <p role="status">{waiting} Your map stays private.</p>
        ) : (
          <>
            <div className="fsSelect">
              {boats.map((b, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={b.name + ' · ' + b.size + ' squares'}
                  aria-pressed={chosen === i}
                  onClick={() => select(i)}
                >
                  {b.name}
                  <span>
                    {layout[i].map((n) => (
                      <i key={n} style={{ background: b.paint }} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            <p role="status">
              {warning ||
                'Tap a square to move ' +
                  boats[chosen].name +
                  ' there. It extends ' +
                  (down ? 'down.' : 'right.')}
            </p>
            <div className="fsRow">
              <button
                className="btn pale"
                onClick={() => {
                  const next = randomFleet();
                  set(next);
                  pick(0);
                  rotate(next[0][1] - next[0][0] === side);
                  warn('');
                }}
              >
                <Shuffle size={17} /> Shuffle
              </button>
              <button
                className="btn pale"
                aria-label={down ? 'Rotate to horizontal' : 'Rotate to vertical'}
                onClick={() => {
                  rotate(!down);
                  warn('');
                }}
              >
                {down ? <ArrowDown size={18} /> : <ArrowRight size={18} />}Rotate
              </button>
            </div>
            <button
              className="btn purple wide"
              disabled={busy}
              onClick={() => send({ type: 'fleet', step: s.step, action: 'place', ships: layout })}
            >
              <LockKeyhole size={17} /> Lock my map
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function LastShot({ name, shots, points }: { name: string; shots: FleetShot[]; points: number }) {
  const last = shots.at(-1);
  const sunk = last?.sunk.length ? boats.find((b) => b.size === last.sunk.length) : undefined;
  return (
    <div className="fsReport">
      <div>
        <b>{name}</b>
        <strong aria-label={points + ' hits of ' + cellsToWin}>
          {points}/{cellsToWin}
        </strong>
      </div>
      {last ? (
        <span className={last.hit ? 'fsHitText' : ''}>
          {coord(last.cell)} · {sunk ? 'Sank ' + sunk.name : last.hit ? 'Hit!' : 'Miss'}
        </span>
      ) : (
        <span>No shot yet</span>
      )}
    </div>
  );
}
function Battle({ m, room, seat, send, busy }: Context) {
  const s = m.fleet!,
    foe = 1 - seat,
    active = m.turn === seat && !m.finished;
  // Remember selections only on the current turn, never on the next one.
  const turn = s.shots[0].length + s.shots[1].length;
  const [looking, look] = useState(-1);
  const [selection, target] = useState({ turn: -1, cell: -1 });
  const home = looking === turn;
  const aim = active && selection.turn === turn ? selection.cell : -1;
  const shooter = home ? foe : seat,
    other = 1 - shooter;
  const echoes = s.echoes[seat];
  const echo = echoes.find((e) => e.cell === aim);
  const canScan = aim >= 0 && !echo && echoes.length < scanLimit;
  const canFire = aim >= 0 && !s.shots[seat].some((t) => t.cell === aim);
  const layout =
    home || m.finished ? s.ships[other] : s.shots[seat].filter((v) => v.sunk.length).map((v) => v.sunk);
  const name = (i: number) => room.players[i].name;
  const select = (cell: number) => target({ turn, cell });
  const title = m.finished
    ? name(m.winner) + ' wins!'
    : active
      ? name(seat) + ' · Your shot'
      : name(foe) + ' is aiming…';
  return (
    <div className="fsStage">
      <div className="fsHeader" aria-live="polite">
        <h2 className="fsTitle">
          {m.finished ? <Trophy size={22} fill="#ffd976" color="#966117" /> : <Radar size={21} />}
          {title}
        </h2>
        <div className="fsReports">
          <LastShot name={name(seat)} shots={s.shots[seat]} points={m.points[seat]} />
          <LastShot name={name(foe)} shots={s.shots[foe]} points={m.points[foe]} />
        </div>
      </div>
      <div className="fsBoard">
        <div className="fsRow fsTabs">
          <button aria-pressed={!home} onClick={() => look(-1)}>
            <Crosshair size={16} />
            {m.finished ? name(foe) : 'Target map'}
          </button>
          <button aria-pressed={home} onClick={() => look(turn)}>
            <Anchor size={16} />
            {m.finished ? name(seat) : 'My fleet'}
          </button>
        </div>
        <MapGrid
          label={name(other) + '’s waters'}
          layout={layout}
          shots={s.shots[shooter]}
          aim={home ? -1 : aim}
          zone={!home && echo ? aim : -1}
          onTap={active && !home && !busy ? select : undefined}
        />
      </div>
      <div className="fsTools">
        {m.finished ? (
          <p>
            {name(m.winner)} found all {cellsToWin} pieces in {s.shots[m.winner].length} shots. Both maps are
            open.
          </p>
        ) : home ? (
          <>
            <p>
              {cellsToWin - m.points[foe]} of {cellsToWin} pieces afloat. Bursts mark hits and rings mark
              misses.
            </p>
            <button className="btn pale wide" onClick={() => look(-1)}>
              Back to target map
            </button>
          </>
        ) : (
          <>
            <p role="status">
              {!active
                ? 'Waiting for ' + name(foe) + '. You have ' + m.points[seat] + ' of ' + cellsToWin + ' hits.'
                : echo
                  ? coord(aim) +
                    ' · ' +
                    echo.count +
                    ' hidden ' +
                    (echo.count === 1 ? 'piece' : 'pieces') +
                    ' in the green area.'
                  : aim === -1
                    ? echoes.length === scanLimit
                      ? 'Choose a square to fire. Tap a past scan to see how many pieces are left.'
                      : 'Choose a square. A scan checks the 3 × 3 area around it and keeps your turn.'
                    : !canFire
                      ? coord(aim) + ' · Already fired here.'
                      : coord(aim) + ' selected · ' + m.points[seat] + ' of ' + cellsToWin + ' hits'}
            </p>
            {active && (
              <div className="fsRow">
                <button
                  className="btn pale"
                  disabled={busy || !canScan}
                  onClick={() => send({ type: 'fleet', step: s.step, action: 'scan', cell: aim })}
                >
                  <Radar size={19} />
                  Scan ({scanLimit - echoes.length})
                </button>
                <button
                  className="btn purple"
                  disabled={busy || !canFire}
                  onClick={() => send({ type: 'fleet', step: s.step, action: 'fire', cell: aim })}
                >
                  <Crosshair size={19} />
                  Fire{aim >= 0 ? ' ' + coord(aim) : ''}
                </button>
              </div>
            )}
            {active && echoes.length > 0 && (
              <div className="fsScans">
                {echoes.map((e) => (
                  <button key={e.cell} aria-pressed={aim === e.cell} onClick={() => select(e.cell)}>
                    <Radar size={16} />
                    {coord(e.cell)} · {e.count} left
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function FleetGame(ctx: Context) {
  return ctx.m.fleet!.step < 2 ? <Dock key={ctx.seat} {...ctx} /> : <Battle key={ctx.seat} {...ctx} />;
}
