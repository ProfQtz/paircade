'use client';
import { roundCount } from '@/lib/length';

import { useState } from 'react';
import { Brush, Drill, Landmark, Shovel, Trophy } from 'lucide-react';
import {
  digActions,
  digColumns,
  digPreview,
  digSites,
  digTurns,
  exposed,
  fossilNames,
  rockCount,
  setValue,
  type DigMove,
} from '@/lib/dig';
import type { Context } from './play';
import { Avatar } from './bits';
import { NextStep } from './expanded';

type Tool = DigMove['tool'];
const tools = [
  {
    tool: 'spade',
    title: 'Spade',
    hint: 'Pick a bright tile. Watch what you uncover for your rival.',
    Icon: Shovel,
  },
  {
    tool: 'brush',
    title: 'Brush',
    hint: 'Double a bright tile’s value once per site. Set bonus stays +6.',
    Icon: Brush,
  },
  { tool: 'drill', title: 'Drill', hint: 'Reach any buried tile once per site.', Icon: Drill },
] as const;
const address = (cell: number) => 'ABCDE'[cell % digColumns] + (1 + Math.floor(cell / digColumns));

export function DigScore({ m, room }: Context) {
  return (
    <span
      className="headMini ffScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <b>{m.points[0]}</b>–<b>{m.points[1]}</b>
    </span>
  );
}

function Fossil({ id }: { id: number }) {
  return (
    <svg
      className="ffPiece"
      viewBox="0 0 40 40"
      aria-hidden="true"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === 0 ? (
        <g stroke="#754228">
          <path
            d="M4 21Q1 8 14 5q9-2 15 6l7 4q3 2 1 9l-3 5-3-4-3 6-3-5-4 5-2-6-6 1-3 5-6-3z"
            fill="#fff6d4"
          />
          <path d="M10 27q11 7 23 5l-2 4H13z" fill="#f5c690" />
          <path d="M7 14q2-7 11-6" stroke="white" strokeWidth="3" fill="none" />
          <ellipse cx="15" cy="16" rx="5" ry="6" transform="rotate(18 15 16)" fill="#76482d" />
          <path d="M25 16l3 4h-5z" fill="#754228" />
          <circle cx="33" cy="19" r="1.2" fill="#754228" stroke="none" />
        </g>
      ) : id === 1 ? (
        <g stroke="#16595f" transform="rotate(16 20 20)">
          <path d="M20 3C7 3-3 37 20 37S33 3 20 3Z" fill="#c7fff1" />
          <path d="M15 31q15-2 13-20 6 12 2 19-6 9-17 3z" stroke="none" fill="#70d3ca" />
          <g fill="#229590" stroke="none">
            <circle cx="21" cy="13" r="4" />
            <ellipse cx="12" cy="22" rx="3.2" ry="4" />
            <circle cx="24" cy="28" r="5" />
            <circle cx="28" cy="20" r="2" />
          </g>
          <path d="M13 14l2-5" stroke="white" strokeWidth="3" />
        </g>
      ) : id === 2 ? (
        <g stroke="#8f3443">
          <path d="M4 28Q5 6 36 5 16 18 22 33q-6 8-18-5Z" fill="#fc7d77" />
          <path d="M8 23q4-11 16-14" stroke="#ffd6b4" strokeWidth="3" fill="none" />
          <path d="M5 22q5 6 16 6M10 30l1-3m5 5v-3" fill="none" />
        </g>
      ) : id === 3 ? (
        <g stroke="#5f426d">
          <path d="M3 26 9 9l15-5 10 7 4 16-9 9H11z" fill="#8865a7" />
          <path d="M3 26 9 9l7 6-5 10zm21-22 10 7-7 5-11-1z" fill="#c8a1ee" />
          <path d="M14 17c0-8 13-8 13 0 0 4-6 4-6 7m0 5v.1" fill="none" stroke="#fff8c9" strokeWidth="4" />
        </g>
      ) : id === 4 ? (
        <g stroke="#9e4e0c">
          <path d="m3 16 8-11h18l8 11-17 20z" fill="#ffb12f" />
          <path d="M4 16h32M11 6l9 29 9-29M14 16l6-11 6 11" strokeWidth="1.8" fill="#fff587" />
          <path d="M8 12l4-5h7" fill="none" stroke="white" strokeWidth="3" />
        </g>
      ) : (
        <g fill="#af8e80" stroke="#795955">
          <circle cx="23" cy="11" r="4" />
          <circle cx="13" cy="21" r="3" />
          <path d="M3 32q4-7 9-4 7-14 14-6 7-3 9 10z" />
        </g>
      )}
    </svg>
  );
}

function Landscape({ round, turn }: { round: number; turn: number }) {
  return (
    <div className="ffHorizon">
      <svg viewBox="0 0 400 64" aria-hidden="true" preserveAspectRatio="xMinYMax slice">
        {round === 2 ? (
          <g fill="#fff6ce">
            <path d="M111 6a20 20 0 1 0 19 29A19 19 0 0 1 111 6Z" />
            <path d="m12 9 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm122 1 1 5 4 1-4 1-1 5-1-5-5-1 5-1Z" />
          </g>
        ) : (
          <circle cx="103" cy="26" r="18" fill="#fff6bd" />
        )}
        <path
          fill="#fff"
          opacity=".7"
          d="M130 23q1-8 11-6 8-14 19-3 10-6 14 9zm-127 6q3-11 9-7 12-19 20 0 9-6 14 7z"
        />
        <path d="M0 33 42 15l56 31 45-20 35 10 88-23 51 25 62-23 21 14v35H0z" fill="var(--ffFar)" />
        <path d="M0 40q65 22 125 4t112 1q64 12 104-4t59-4v27H0z" fill="var(--ffNear)" />
        {round === 0 ? (
          <g fill="#379075">
            <path d="M6 60Q2 40 20 31q2 10-10 14 7-6 13-4-4 7-13 7Q14 32 1 23q-4 11 6 22z" />
          </g>
        ) : round === 1 ? (
          <path
            stroke="#ffab86"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            d="M17 60V33m0 9q10 0 10-9M17 49Q6 49 6 40m102 21V39m-8 7q0 6 8 6 11 0 11-9"
          />
        ) : round === 2 ? (
          <g fill="#ba9def" stroke="#473176" strokeWidth="2">
            <path d="M3 61l-4-27 8-11 10 12-6 26zM8 61l9-20 11-2-1 13-12 9zm91 0-3-14 7-10 8 8-3 16z" />
            <path d="M7 23l3 15-3 21M103 39l1 19" stroke="#ecd8ff" />
          </g>
        ) : round === 3 ? (
          <g fill="white">
            <path d="m0 40 24-32 26 32-17-9-3 6-8-12-6 11-3-5zM97 38l15-21 14 21-9-4-3 3-3-6-5 7z" />
            <circle cx="15" cy="15" r="2" />
            <circle cx="46" cy="5" r="3" />
            <circle cx="90" cy="9" r="2" />
            <circle cx="8" cy="53" r="3" />
          </g>
        ) : round === 4 ? (
          <g stroke="#537750" strokeWidth="4" fill="#52a46f" strokeLinejoin="round">
            <path d="M16 58q10-24 2-38" fill="none" />
            <path d="M18 20Q22 6 39 14l-13 2 11 9q-11-1-19-5Q2 23 0 30q-4-10 11-16l-9-3q11-4 16 9Z" />
            <circle cx="20" cy="24" r="6" stroke="#b85c1e" fill="#ffab2e" />
          </g>
        ) : (
          <g>
            <path d="M-12 55 11 18h19l21 37z" fill="#8a4853" />
            <path d="M11 18h19l10 18-13-12-3 12-8-14-1 10-5-6-9 8z" fill="#ffa042" />
            <path d="M8 12q-9-5 3-8 5-8 15-3 18-3 14 5-3 3-14 3l-4 7z" fill="#885663" />
          </g>
        )}
        <g fill="#b0ee8f" stroke="#286449" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
          <path d="m22 55 3-13 10 5-1-13 10 4-1-15 9 2 2-11 8 4 11-8 3 11" fill="#459479" />
          <path d="m2 44q15 15 29 6 12-6 15-18 2-16 20-16 14-1 18 11 14-1 13 12-2 12-22 11h-8l1 13H50l-2-6-4 6H26L26 58Q8 60 2 44Z" />
          <path d="M77 41q6 5 13 1" fill="none" />
          <path d="M66 28v4m22 2h1" stroke="#233a39" strokeWidth="4" />
          <ellipse cx="60" cy="39" rx="5" ry="3" fill="#ff9e88" stroke="none" />
          <path d="M13 63L7 52l12 6 4-10 4 11 10-5-4 9" fill="#3e967b" />
        </g>
      </svg>
      <div>
        <h2>{digSites[round][0]}</h2>
        <span>
          Turn {turn} of {digTurns}
        </span>
      </div>
    </div>
  );
}

function Exhibits({ m, room }: Context) {
  const s = m.dig!;
  return (
    <div className="ffCabinets">
      {room.players.map((player, i) => (
        <div key={i} className={'ffShelf ffSeat' + i + (!m.revealed && m.turn === i ? ' ffCurrent' : '')}>
          <div>
            <Avatar index={player.avatar} size={21} />
            <strong>{player.name}</strong>
          </div>
          <div>
            {s.stock[i].map((n, j) => (
              <span role="img" key={j} aria-label={n + ' ' + fossilNames[j]}>
                <Fossil id={j} />
                {n}
              </span>
            ))}
            <span role="img" aria-label={s.sets[i] + ' sets'} title="Museum sets">
              <Landmark size={16} />
              {s.sets[i]}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Recent({ m, room }: Context) {
  const s = m.dig!,
    last = s.last;
  if (!last) return null;
  const tile = s.tiles[last.cell];
  const find = tile === 3 ? (last.value ? 'Amber' : 'Dust') : fossilNames[tile];
  return (
    <div className="ffLatest" role="status">
      <strong>{room.players[last.seat].name}</strong>
      <span>
        {last.tool === 'brush' ? 'Brushed ' : last.tool === 'drill' ? 'Drilled ' : ''}
        {find.toLowerCase()} +{last.value}
        {last.set ? ' · set +6' : ''}
      </span>
    </div>
  );
}

function Recap(ctx: Context) {
  const { m, room } = ctx,
    s = m.dig!;
  const final = m.finished;
  const points = final ? m.points : s.earned;
  const tied = points[0] === points[1];
  const lead = points[0] > points[1] ? room.players[0] : room.players[1];
  const title = tied ? 'A tie!' : lead.name + (final ? ' wins!' : ' wins the site!');
  return (
    <div className="ffWrap ffResults">
      {final ? (
        <img src="/art/dig.webp" alt="" width="220" height="109" />
      ) : (
        <>
          <Landscape round={m.stage ?? m.round} turn={digTurns} />
          <Recent {...ctx} />
        </>
      )}
      <h2 role="status">{title}</h2>
      <div className="ffPodium">
        {room.players.map(({ name, avatar }, seat) => (
          <div key={seat} className={'ffSeat' + seat}>
            <Avatar index={avatar} size={34} />
            <strong>{name}</strong>
            <b>{points[seat]} pts</b>
            <span>
              {s.sets[seat]} museum {s.sets[seat] === 1 ? 'set' : 'sets'}
              {!final && ' so far'}
            </span>
          </div>
        ))}
      </div>
      {final ? (
        <div className="ffLog">
          {s.log.map(({ title, points }) => (
            <div key={title}>
              <span>{title}</span>
              {points.map((n, i) => (
                <b key={i}>
                  {n > points[1 - i] && <Trophy size={16} fill="#ffcf53" color="#986212" />}
                  {n}
                </b>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="ffCouple">{s.prompt}</p>
          {m.round + 1 < roundCount(m) && (
            <p>Keep your spare fossils. Both tools recharge at the next site.</p>
          )}
          <NextStep {...ctx} />
        </>
      )}
    </div>
  );
}

function Site(ctx: Context) {
  const { m, room, seat, local, busy, send } = ctx,
    s = m.dig!,
    player = m.turn;
  const [tool, select] = useState<Tool>('spade');
  const [selected, choose] = useState<number | null>(null);
  const moves = digActions(m);
  const active = local || seat === player;
  const enabled = active && !busy;
  const options = moves.filter((a) => a.tool === tool);
  const pick = options.find((a) => a.cell === selected);
  const forecast = pick && digPreview(s, player, pick.cell, pick.tool);
  const label =
    pick && forecast
      ? (tool === 'brush'
          ? 'Brush'
          : tool === 'drill'
            ? 'Drill'
            : s.tiles[pick.cell] === 3
              ? 'Open'
              : 'Dig') +
        ' ' +
        address(pick.cell) +
        ' · +' +
        (forecast.min + (forecast.set ? setValue : 0)) +
        (forecast.max !== forecast.min ? ' or +' + forecast.max : '') +
        (forecast.set ? ' (set +' + setValue + ')' : '')
      : 'Select a tile';
  const remaining = rockCount(s);

  return (
    <div className="ffWrap">
      <Exhibits {...ctx} />
      <div className="ffStatus" role="status">
        <strong>{active && !local ? 'Your turn' : room.players[player].name + '’s turn'}</strong>
        <span>{fossilNames[s.favourite]} 4 pts · Others 2</span>
      </div>
      <div className="ffMap">
        <Landscape round={m.stage ?? m.round} turn={s.turns + 1} />
        <div className="ffTiles" role="group" aria-label="Dig site. Dig from top to bottom.">
          {s.tiles.map((tile, cell) => {
            const owner = s.owners[cell],
              taken = owner !== -1;
            const shown = taken && tile === 3 ? (s.amber.includes(cell) ? 4 : 5) : tile;
            const bright = options.some((a) => a.cell === cell);
            const name = taken && tile === 3 ? (shown === 4 ? 'Amber' : 'Dust') : fossilNames[tile];
            const value =
              tile === 3
                ? s.left === remaining
                  ? '6'
                  : s.left
                    ? '0 or 6'
                    : '0'
                : tile === s.favourite
                  ? '4'
                  : '2';
            const text =
              address(cell) +
              ', ' +
              name +
              ', ' +
              (taken
                ? 'taken by ' + room.players[owner].name
                : (exposed(s, cell) ? 'exposed' : 'buried') + ', ' + value + ' points');
            return (
              <button
                type="button"
                key={cell}
                disabled={!bright || !enabled}
                aria-pressed={selected === cell}
                aria-label={text}
                title={text}
                className={
                  (taken ? 'ffTaken ffSeat' + owner : bright ? 'ffBright' : 'ffBuried') +
                  (selected === cell ? ' ffPicked' : '') +
                  (s.last?.cell === cell ? ' ffFresh' : '')
                }
                onClick={() => choose(cell)}
              >
                <Fossil id={shown} />
                {!taken && tile !== 3 && <b className={tile === s.favourite ? 'ffRare' : ''}>{value}</b>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="ffOdds">
        <Fossil id={3} />
        <span>{remaining ? 'Amber +6 · ' + s.left + '/' + remaining + ' left' : 'All rocks opened'}</span>
        <span>
          Set +6 <Fossil id={0} />
          <Fossil id={1} />
          <Fossil id={2} />
        </span>
      </div>
      <div className="ffTools" role="group" aria-label="Tools">
        {tools.map(({ tool: t, title, hint, Icon }) => {
          const spent = t !== 'spade' && !s[t][player];
          const canUse = moves.some((a) => a.tool === t);
          return (
            <button
              key={t}
              type="button"
              title={hint}
              aria-pressed={t === tool}
              disabled={!enabled || !canUse}
              className={spent ? 'ffSpent' : ''}
              aria-label={spent ? title + ' used' : title}
              onClick={() => {
                if (!moves.some((a) => a.cell === selected && a.tool === t)) choose(null);
                select(t);
              }}
            >
              <Icon size={18} />
              {title}
            </button>
          );
        })}
      </div>
      <p className="ffHelp" aria-live="polite">
        {active ? tools.find((t) => t.tool === tool)!.hint : 'Watch which tile opens up for you next.'}
      </p>
      <button
        type="button"
        aria-live="polite"
        className="btn purple wide"
        disabled={!enabled || !pick}
        onClick={() => {
          if (pick) send(pick);
        }}
      >
        {active ? label : 'Waiting for ' + room.players[player].name + '…'}
      </button>
      {s.last ? (
        <Recent {...ctx} />
      ) : (
        <p className="ffNote">Brush and drill once each per site. Collect all three fossils to make a set.</p>
      )}
    </div>
  );
}

export function DigGame(ctx: Context) {
  const { m } = ctx;
  return (
    <div className={'ffSite ffSite' + (m.stage ?? m.round)}>
      {m.revealed || m.finished ? <Recap {...ctx} /> : <Site key={m.key + '-' + m.dig!.step} {...ctx} />}
    </div>
  );
}
