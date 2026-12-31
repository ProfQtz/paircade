'use client';

import { useState } from 'react';
import { Layers, Trophy, Undo2, Cat } from 'lucide-react';
import { dominoActions, dominoDots, dominoEnds, dominoPair, type DominoState } from '@/lib/domino';
import { NextStep } from './expanded';
import type { Context } from './play';

const pips = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 1, 2, 6, 7, 8]];
const colours = ['', '#bf3350', '#205fb9', '#077f6e', '#452580', '#b84510', '#292043'];
const label = (n: number) => (n === 0 ? 'blank' : String(n));
const tileName = (n: number) => dominoPair(n).map(label).join(' and ');

function Ivory({ a, b, gold = false }: { a: number; b: number; gold?: boolean }) {
  return (
    <g>
      <rect x="-26" y="-11" width="52" height="26" rx="4" fill="#0a153d" opacity=".38" />
      <rect x="-26" y="-12" width="52" height="26" rx="4" fill={gold ? '#ffb528' : '#c9bedc'} />
      <rect
        x="-26"
        y="-14"
        width="52"
        height="25"
        rx="4"
        fill={gold ? '#ffe593' : '#fffdf1'}
        stroke={gold ? '#ffce48' : '#e3d8cf'}
        strokeWidth="0.9"
      />
      <path d="M0 -11V8" stroke="#ab9986" strokeWidth="1" />
      <circle cx="0" cy="-1.5" r="1.4" fill="#b8985e" />
      {[a, b].map((n, side) => (
        <g key={side} fill={colours[n]}>
          {pips[n].map((p) => (
            <circle
              key={p}
              cx={(side ? 13 : -13) + ((p % 3) - 1) * 7}
              cy={-1.5 + (Math.floor(p / 3) - 1) * 7}
              r="2.6"
            />
          ))}
        </g>
      ))}
    </g>
  );
}

function Face({ tile }: { tile: number }) {
  const [a, b] = dominoPair(tile);
  return (
    <svg aria-hidden="true" viewBox="-27 -15 54 31">
      <Ivory a={a} b={b} />
    </svg>
  );
}

function End({ side, x, y }: { side: 'A' | 'B'; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="14" fill={side === 'A' ? '#96fff0' : '#ffb6da'} />
      <text textAnchor="middle" fontSize="19" y="6.6" fill="#302048" fontWeight="950">
        {side}
      </text>
    </g>
  );
}

// Fold the chain on the table. The order of the pips always runs from A to B,
// including on rows that face left. Doubles lie across the path.
function Chain({ s }: { s: DominoState }) {
  const { chain, last } = s;
  const n = chain.length;
  if (!n)
    return (
      <div className="dmOpening">
        <span aria-hidden="true">
          <Cat size={22} />
          <i />
          <Cat size={22} />
        </span>
        <b>Opening tile</b>
      </div>
    );
  const cols = n > 20 ? 6 : 5;
  const rows = Math.ceil(n / cols);
  const dx = 56,
    dy = 62;
  const width = Math.max(212, Math.min(n, cols) * dx + 74);
  const at = (i: number) => {
    const row = Math.floor(i / cols);
    const sign = row % 2 ? -1 : 1;
    const x =
      (width - Math.min(n, cols) * dx) / 2 + (sign < 0 ? cols - 1 - (i % cols) : i % cols) * dx + dx / 2;
    return { x, y: row * dy + dy / 2, sign };
  };
  const lastPos = at(n - 1);
  const newest = last?.action === 'play' ? (last.side === 'A' ? 0 : n - 1) : -1;
  return (
    <svg
      viewBox={`0 0 ${width} ${rows * dy}`}
      className="dmChain"
      style={{ maxHeight: rows * 86 }}
      role="img"
      aria-label={'From A to B, ' + chain.map(([a, b]) => label(a) + ' and ' + label(b)).join(', ')}
    >
      {Array.from({ length: rows }, (_, row) => {
        const { x, y, sign } = at(row * cols);
        const end = at(Math.min(n, (row + 1) * cols) - 1);
        return (
          <path
            key={row}
            d={
              `M${x},${y} H${end.x}` +
              (row < rows - 1 ? ` h${sign * 26} a31 31 0 0 ${sign > 0 ? 1 : 0} 0 ${dy} h${-sign * 26}` : '')
            }
            fill="none"
            stroke="#89ddd9"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        );
      })}
      {chain.map(([a, b], i) => {
        const { x, y, sign } = at(i);
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${a === b ? 90 : sign < 0 ? 180 : 0})`}>
            <Ivory a={a} b={b} gold={newest === i} />
          </g>
        );
      })}
      <End side="A" x={at(0).x - 45} y={at(0).y} />
      <End side="B" x={lastPos.x + 45 * lastPos.sign} y={lastPos.y} />
    </svg>
  );
}

export function DominoScore({ m, room }: Context) {
  return (
    <span className="headMini" aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}>
      <Layers size={16} />
      {m.points[0]} – {m.points[1]}
    </span>
  );
}

function Scores({ room, m }: Context) {
  return (
    <div className="dmScores">
      {room.players.map(({ name }, i) => (
        <div key={i} className={!m.revealed && m.turn === i ? 'dmActive' : ''}>
          <span>{name}</span>
          <strong>{m.points[i]}</strong>
        </div>
      ))}
    </div>
  );
}

function Summary(ctx: Context) {
  const { m, room } = ctx,
    s = m.domino!,
    r = s.log[m.round];
  return (
    <div className="dmSummary">
      {m.finished && (
        <>
          <Trophy size={40} color="#ae6018" fill="#ffd764" />
          <h2>{m.winner === -1 ? 'A perfect tie!' : room.players[m.winner].name + ' wins!'}</h2>
        </>
      )}
      <Scores {...ctx} />
      {m.finished ? (
        <div className="dmLog">
          {s.log.map((item, i) => (
            <div key={i}>
              <span>Hand {i + 1}</span>
              <b>{item.winner < 0 ? 'Draw' : room.players[item.winner].name}</b>
              <strong>+{item.gain}</strong>
            </div>
          ))}
        </div>
      ) : (
        <>
          <p>{r.reason === 'blocked' ? 'Blocked chain · Lowest hand wins' : 'Hand cleared!'}</p>
          <h2 role="status">
            {r.winner < 0
              ? 'A tie!'
              : room.players[r.winner].name + ' scores ' + r.gain + ' ' + (r.gain === 1 ? 'point' : 'points')}
          </h2>
          <div className="dmCloth">
            <Chain s={s} />
          </div>
          {s.hands.map((hand, i) => (
            <div className="dmLeft" key={i}>
              <div>
                <b>{room.players[i].name}</b>
                <span>
                  {r.totals[i]} {r.totals[i] === 1 ? 'dot' : 'dots'} left
                </span>
              </div>
              {hand.length ? (
                <div className="dmRemainder">
                  {hand.map((t) => (
                    <span key={t} role="img" aria-label={tileName(t)}>
                      <Face tile={t} />
                    </span>
                  ))}
                </div>
              ) : (
                <p>No tiles left</p>
              )}
            </div>
          ))}
          <NextStep {...ctx} />
        </>
      )}
    </div>
  );
}

function Table(ctx: Context) {
  const { m, room, send, busy, seat, local } = ctx;
  const s = m.domino!,
    hand = s.hands[seat],
    opponent = 1 - seat;
  const mine = m.turn === seat;
  const [pick, setPick] = useState<number | null>(null);
  const moves = mine ? dominoActions(m) : [];
  const fallback = moves[0]?.action === 'play' ? undefined : moves[0];
  const available = (tile: number) => moves.filter((v) => v.action === 'play' && v.tile === tile);
  const ends = s.chain.length ? dominoEnds(s) : [];
  const { last } = s;
  const lastText = last
    ? room.players[last.seat].name +
      (last.action === 'play'
        ? ' played ' + dominoPair(last.tile).join(' · ')
        : last.action === 'draw'
          ? ' drew a tile'
          : ' passed')
    : 'Seven tiles each';
  const choose = pick !== null;
  return (
    <div className="dmStage">
      <Scores {...ctx} />
      <div className="dmCloth">
        <div className="dmRival">
          <span>
            {room.players[opponent].name} · {s.hands[opponent].length}{' '}
            {s.hands[opponent].length === 1 ? 'tile' : 'tiles'}
          </span>
          <strong>
            <Layers size={15} /> Pile · {s.stock.length}
          </strong>
        </div>
        <div className="dmBoard">
          <Chain s={s} />
        </div>
        <p>{lastText}</p>
      </div>
      <div className="dmTurn" role="status">
        <strong>
          {choose ? 'Choose an end' : mine && !local ? 'Your turn' : room.players[m.turn].name + '’s turn'}
        </strong>
        <p>
          {choose
            ? 'Pick where to play ' + tileName(pick) + '.'
            : !mine
              ? 'Waiting for your partner to play.'
              : fallback
                ? fallback.action === 'pass'
                  ? 'No match and the pile is empty.'
                  : 'No match. Draw until a tile fits.'
                : !s.chain.length
                  ? 'Choose any tile to start the chain.'
                  : 'Tap a highlighted tile to play.'}
        </p>
      </div>
      {fallback ? (
        <button className="btn purple dmDraw" disabled={busy} onClick={() => send(fallback)}>
          {fallback.action === 'draw' ? (
            <>
              <Layers size={18} />
              Draw a tile
            </>
          ) : (
            'Pass turn'
          )}
        </button>
      ) : (
        !!ends.length && (
          <div className="dmEnds">
            {ends.map((end, i) => {
              const letter = i === 0 ? 'A' : 'B';
              const move = choose
                ? available(pick).find((v) => v.action === 'play' && v.side === letter)
                : undefined;
              const labelText = 'End ' + letter + ' · ' + label(end);
              return move ? (
                <button key={letter} disabled={busy} onClick={() => send(move)}>
                  {labelText}
                </button>
              ) : (
                <span key={letter}>{labelText}</span>
              );
            })}
            {choose && (
              <button aria-label="Cancel choice" type="button" disabled={busy} onClick={() => setPick(null)}>
                <Undo2 size={18} />
              </button>
            )}
          </div>
        )
      )}
      <div className="dmTitle">
        <b>
          {local ? room.players[seat].name + '’s hand' : 'Your hand'} · {hand.length}
        </b>
        <span>
          {dominoDots(hand)} {dominoDots(hand) === 1 ? 'dot' : 'dots'}
        </span>
      </div>
      <div className="dmRack">
        {[...hand]
          .sort((a, b) => a - b)
          .map((tile) => {
            const options = available(tile);
            const playable = options.length > 0;
            return (
              <button
                key={tile}
                type="button"
                aria-label={(playable ? 'Play ' : '') + tileName(tile)}
                disabled={!playable || busy}
                className={pick === tile ? 'dmPicked' : playable ? 'dmLegal' : ''}
                onClick={() =>
                  options.length === 1 ? send(options[0]) : setPick(pick === tile ? null : tile)
                }
              >
                <Face tile={tile} />
              </button>
            );
          })}
      </div>
    </div>
  );
}
export function DominoGame(ctx: Context) {
  if (ctx.m.revealed || ctx.m.finished) return <Summary {...ctx} />;
  return <Table key={ctx.m.domino!.step} {...ctx} />;
}
