'use client';

import { useState, type KeyboardEvent } from 'react';
import { Flag, Repeat2, Crown } from 'lucide-react';
import { chessActions, squareName, whitePiece } from '@/lib/chess';
import type { Context } from './play';

const names: Record<string, string> = {
  p: 'pawn',
  q: 'queen',
  n: 'knight',
  r: 'rook',
  b: 'bishop',
  k: 'king',
};

// Rounded tournament set. Every piece uses the same pedestal and contrasting
// line details so that the silhouettes stay distinct on the smallest boards.
function Piece({ value }: { value: string }) {
  const kind = value.toLowerCase(),
    white = whitePiece(value);
  const line = white ? '#2a214a' : '#211835',
    face = white ? '#fffdf5' : '#423861';
  const etch = white ? '#574574' : '#ddceff',
    accent = white ? '#fa827f' : '#fbd571';
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="pcPiece"
      stroke={line}
      fill={face}
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {kind === 'p' && (
        <>
          <path d="M14 37Q20 31 19 24C11 19 15 9 24 9S37 19 29 24Q28 31 34 37Z" />
          <path d="M17 25H31" stroke={etch} strokeWidth="2.3" />
          <path d="M20 16Q20.5 14 23 14" stroke={white ? '#dfdae9' : '#9384b5'} fill="none" />
        </>
      )}
      {kind === 'r' && (
        <>
          <path d="M10 7H17V13H21V7H27V13H31V7H38V18L33 22V30L36 37H12L15 30V22L10 18Z" />
          <path d="M15 21H33M16 31H32" stroke={etch} strokeWidth="2" />
          <path d="M24 25V27" stroke={etch} />
        </>
      )}
      {kind === 'n' && (
        <>
          <path d="M13 36Q14 31 20 27L24 21L13 26L7 22L13 14L19 11L18 5L25 9L30 6L31 12Q41 19 36 36Z" />
          <path d="M30 17Q35 24 31 31" fill="none" stroke={etch} strokeWidth="2.2" />
          <circle cx="19" cy="16" r="1.8" fill={etch} stroke="none" />
          <path d="M12.5 21L13 20" stroke={etch} strokeWidth="2.2" />
        </>
      )}
      {kind === 'b' && (
        <>
          <path d="M13 36L18 27Q7 21 24 6Q41 21 30 27L35 36Z" />
          <circle cx="24" cy="6" r="3" fill={accent} strokeWidth="2" />
          <path d="M28 12L22 20M17 27H31" stroke={etch} />
        </>
      )}
      {kind === 'q' && (
        <>
          <path d="M13 36L13 28L7 14L17 20L15 9L22 18L24 6L27 18L34 9L32 20L41 14L35 28L35 36Z" />
          {[
            [7, 14],
            [15, 9],
            [24, 6],
            [34, 9],
            [41, 14],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="2.4" strokeWidth="1.8" fill={accent} />
          ))}
          <path d="M14 28H34" stroke={etch} strokeWidth="2.2" />
        </>
      )}
      {kind === 'k' && (
        <>
          <path d="M13 36L14 28Q1 7 20 15L22 16V11H18V7H22V3H26V7H30V11H26V16L28 15Q47 7 34 28L35 36Z" />
          <path d="M15 28H33" stroke={etch} strokeWidth="2.2" />
          <path d="M24 16Q19 10 18 17Q18 20 24 24Q30 20 30 17Q29 10 24 16Z" fill={accent} strokeWidth="1.4" />
        </>
      )}
      <path
        d={kind === 'p' ? 'M15 35H33Q37 35 37 41H11Q11 35 15 35Z' : 'M12 35H36Q40 35 40 42H8Q8 35 12 35Z'}
      />
      <path
        d={kind === 'p' ? 'M15 38H33' : 'M13 38.5H35'}
        stroke={white ? '#d0c6e4' : '#9182b0'}
        strokeWidth="1.7"
      />
    </svg>
  );
}

export function ChessScore({ m }: Context) {
  return (
    <span className="headMini">
      <Crown size={17} fill="#ffdd83" color="#9b5b05" />{' '}
      {m.finished
        ? m.winner < 0
          ? '½–½'
          : m.winner === m.starter
            ? '1–0'
            : '0–1'
        : 'Move ' + (Math.floor(m.chess!.log.length / 2) + 1)}
    </span>
  );
}

export function ChessGame({ m, seat, room, local, busy, send }: Context) {
  const [flipped, flip] = useState(!local && seat !== m.starter);
  const [selected, select] = useState(-1);
  const [promote, toSquare] = useState(-1);
  const [resign, confirm] = useState(false);
  const s = m.chess!;
  const turn = room.players[m.turn].name;
  const over = m.finished;
  const active = !over && (local || m.turn === seat);
  const canPlay = active && !busy;
  const moves = active ? chessActions(m) : [];
  const own = (i: number) => s.squares[i] !== '.' && s.white === whitePiece(s.squares[i]);
  const possible = moves.filter((a) => a.from === selected);
  const choices = possible.filter((a) => a.to === promote && a.promotion);
  const popup = active && (resign || choices.length > 0);
  const status = over
    ? (m.winner === -1 ? 'Draw' : room.players[m.winner].name + ' wins') + ' · ' + s.reason
    : (s.inCheck ? 'Check! ' : '') + (local || !active ? turn + '’s turn' : 'Your turn');
  const reset = () => {
    select(-1);
    toSquare(-1);
    confirm(false);
  };
  function choose(i: number) {
    if (!canPlay || popup) return;
    if (own(i)) {
      select(selected === i ? -1 : i);
      return;
    }
    const move = possible.find((a) => a.to === i);
    if (!move) {
      select(-1);
      return;
    }
    if (move.promotion) {
      toSquare(i);
      return;
    }
    reset();
    send(move);
  }
  function navigate(ev: KeyboardEvent<HTMLButtonElement>, i: number) {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 };
    if (ev.key === 'Escape') reset();
    const d = offsets[ev.key];
    if (!d) return;
    ev.preventDefault();
    if ((d === 1 && i % 8 === 7) || (d === -1 && i % 8 === 0)) return;
    ev.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>('[data-chess-index="' + (i + d) + '"]')
      ?.focus();
  }
  const ordered = [m.starter, 1 - m.starter];
  const history = Array.from({ length: Math.ceil(s.log.length / 2) }, (_, i) =>
    s.log.slice(i * 2, i * 2 + 2),
  );
  return (
    <div className="pcChess">
      <div className="pcSides">
        {ordered.map((player, i) => (
          <div key={player} className={(over ? m.winner === player : m.turn === player) ? 'pcNow' : ''}>
            <Piece value={i ? 'k' : 'K'} />
            <div>
              <small>{i ? 'Black' : 'White'}</small>
              <b>{room.players[player].name}</b>
            </div>
          </div>
        ))}
      </div>
      <div className={'pcTurn' + (s.inCheck && !over ? ' pcCheck' : '')} role="status">
        {status}
      </div>
      <div className="pcBoard" role="group" aria-label="Chessboard">
        {Array.from({ length: 64 }, (_, i) => {
          const n = flipped ? 63 - i : i;
          const p = s.squares[n],
            square = squareName(n);
          const checked = s.inCheck && p === (s.white ? 'K' : 'k');
          const on = selected === n && active;
          const dest = possible.some((move) => move.to === n);
          const target = dest && (p !== '.' || (s.ep === n && s.squares[selected].toLowerCase() === 'p'));
          const label = [
            square,
            p === '.' ? 'empty' : (whitePiece(p) ? 'white ' : 'black ') + names[p.toLowerCase()],
            checked ? 'in check' : '',
            dest ? (target ? 'capture' : 'legal destination') : '',
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <button
              type="button"
              key={n}
              aria-label={label}
              disabled={!canPlay || popup}
              aria-pressed={on}
              data-chess-index={i}
              onKeyDown={(e) => navigate(e, i)}
              onClick={() => choose(n)}
              className={[
                'pcCell',
                (i + (i >> 3)) % 2 ? 'pcDark' : '',
                s.last.includes(n) ? 'pcLast' : '',
                on ? 'pcChosen' : '',
                checked ? 'pcThreat' : '',
                dest ? (target ? 'pcTake' : 'pcDot') : '',
              ].join(' ')}
            >
              {i % 8 === 0 && (
                <small className="pcRank" aria-hidden="true">
                  {square[1]}
                </small>
              )}
              {i >= 56 && (
                <small className="pcFile" aria-hidden="true">
                  {square[0]}
                </small>
              )}
              {p !== '.' && <Piece value={p} />}
            </button>
          );
        })}
        {popup && (
          <div className="pcShade">
            <div
              className="pcDecision"
              role="group"
              aria-label={resign ? 'Confirm resignation' : 'Promote pawn'}
            >
              {resign ? (
                <>
                  <strong>Resign as {turn}?</strong>
                  <button
                    className="pcGiveUp"
                    disabled={!canPlay}
                    onClick={() => {
                      reset();
                      send({ type: 'chess', ply: s.log.length, resign: true });
                    }}
                  >
                    Resign game
                  </button>
                </>
              ) : (
                <>
                  <strong>Promote your pawn</strong>
                  <div className="pcPromote">
                    {choices.map((a) => (
                      <button
                        disabled={!canPlay}
                        key={a.promotion}
                        aria-label={'Promote to ' + names[a.promotion!]}
                        onClick={() => {
                          reset();
                          send(a);
                        }}
                      >
                        <Piece value={s.white ? a.promotion!.toUpperCase() : a.promotion!} />
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button onClick={reset}>Cancel</button>
            </div>
          </div>
        )}
      </div>
      {!over && (
        <div className="pcHint">
          {selected >= 0 && active
            ? possible.length
              ? 'Tap a highlighted square.'
              : 'No legal moves for this piece.'
            : s.log.length
              ? 'Last move · ' + s.log[s.log.length - 1]
              : 'Tap a piece to see its moves.'}
        </div>
      )}
      <div className="pcTools">
        <button disabled={popup} onClick={() => flip(!flipped)}>
          <Repeat2 size={16} /> Flip board
        </button>
        <details>
          <summary>Moves ({s.log.length})</summary>
          <div className="pcLog">
            {!history.length
              ? 'No moves yet'
              : history.map((pair, i) => (
                  <div key={i}>
                    <span>{i + 1}.</span>
                    <b>{pair[0]}</b>
                    <b>{pair[1]}</b>
                  </div>
                ))}
          </div>
        </details>
        {!over && (
          <button
            disabled={!canPlay || popup}
            onClick={() => {
              reset();
              confirm(true);
            }}
          >
            <Flag size={15} /> Resign
          </button>
        )}
      </div>
    </div>
  );
}
