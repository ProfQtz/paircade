'use client';
import { useState, type KeyboardEvent } from 'react';
import { Crown, Flag, Layers, Repeat2, Star } from 'lucide-react';
import { checkersActions, draughtSquare, isJump, isKing, isRed, type Checker } from '@/lib/checkers';
import type { Context } from './play';

function Stone({ p }: { p: Checker }) {
  const royal = isKing(p);
  return (
    <span aria-hidden className={'ckStone ' + (isRed(p) ? 'ckRed' : 'ckBlack') + (royal ? ' ckRoyal' : '')}>
      <span>{royal ? <Crown /> : <Star />}</span>
    </span>
  );
}
export function CheckersScore({ m }: Context) {
  return (
    <span className="headMini">
      <Layers size={16} /> {m.checkers!.log.length + (m.finished ? 0 : 1)}
    </span>
  );
}
const tile = (i: number) => (i + (i >> 3)) % 2 === 1;
const identify = (p: Checker) =>
  p === '.' ? 'empty' : (isRed(p) ? 'red' : 'black') + (isKing(p) ? ' king' : ' piece');
export function CheckersGame({ m, room, seat, busy, local, send }: Context) {
  const [flip, rotate] = useState(!local && seat !== m.starter);
  const [pending, choose] = useState({ at: -1, step: -1 });
  const [confirm, ask] = useState(false);
  const s = m.checkers!,
    over = m.finished;
  const own = !over && (local || seat === m.turn),
    interact = own && !busy;
  const moves = own ? checkersActions(m) : [];
  const mustJump = moves.length > 0 && isJump(moves[0]);
  const origins = new Set(moves.map((a) => a.from));
  const fixed = s.forced !== -1 || (mustJump && origins.size === 1);
  const selected = !own ? -1 : fixed ? moves[0].from : pending.step === s.step ? pending.at : -1;
  const targets = moves.filter((a) => a.from === selected);
  const actor = room.players[m.turn].name;
  const activeColour = m.starter === m.turn ? 'Red' : 'Black';
  const won = over && m.winner >= 0;
  const title = over
    ? (won ? room.players[m.winner].name + ' wins!' : 'Draw') + ' · ' + s.reason
    : (local || !own ? actor + '’s turn' : 'Your turn') + ' · ' + activeColour;
  const hint = over
    ? ''
    : !own
      ? s.forced !== -1
        ? actor + ' must keep jumping.'
        : 'Waiting for ' + actor + ' to play.'
      : s.forced !== -1
        ? 'Keep jumping with the same piece.'
        : mustJump
          ? selected === -1
            ? 'Jump required. Pick a glowing piece.'
            : 'Jump to a glowing square to capture.'
          : selected === -1
            ? 'Tap a piece with a white marker to move.'
            : 'Tap a glowing square to land there.';
  const clear = () => {
    choose({ at: -1, step: -1 });
    ask(false);
  };
  function act(n: number) {
    if (!interact || confirm) return;
    const step = targets.find((a) => a.to === n);
    if (step) {
      clear();
      send(step);
      return;
    }
    if (!fixed) choose({ at: n !== selected && origins.has(n) ? n : -1, step: s.step });
  }
  function key(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (e.key === 'Escape') clear();
    const delta = { ArrowLeft: -2, ArrowRight: 2, ArrowDown: 8, ArrowUp: -8 }[e.key];
    if (!delta) return;
    e.preventDefault();
    // Only the 32 playable cells are controls. Up and down follow the nearest file.
    const d = Math.abs(delta) === 8 ? delta + (i % 2 ? -1 : 1) : delta;
    if (Math.abs(d) === 2 && (i + d) >> 3 !== i >> 3) return;
    e.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>('[data-checker="' + (i + d) + '"]')
      ?.focus();
  }
  const positions = Array.from({ length: 64 }, (_, i) => (flip ? 63 - i : i));
  const last = s.path.at(-1);
  return (
    <section className="ckGame">
      <div className="ckPair">
        {[m.starter, 1 - m.starter].map((player, i) => {
          const pieces = s.squares.filter((p) => p !== '.' && isRed(p) === (i === 0));
          const kings = pieces.filter(isKing).length;
          return (
            <div key={player} className={(over ? m.winner === player : m.turn === player) ? 'ckActive' : ''}>
              <Stone p={i === 0 ? 'r' : 'b'} />
              <div>
                <strong>{room.players[player].name}</strong>
                <small>
                  {i ? 'Black' : 'Red'} · {pieces.length} left{' '}
                  {kings > 0 && (
                    <span aria-label={kings + ' kings'}>
                      <Crown size={13} />
                      {kings}
                    </span>
                  )}
                </small>
              </div>
            </div>
          );
        })}
      </div>
      <div className="ckStatus" role="status">
        {title}
      </div>
      <div className="ckBoard" role="group" aria-label="Checkers board">
        {positions.map((n, i) => {
          if (!tile(n)) return <span key={n} className="ckLight" />;
          const p = s.squares[n],
            sq = draughtSquare(n),
            target = targets.some((a) => a.to === n);
          const marked = origins.has(n) && selected !== n;
          const label = [
            sq,
            identify(p),
            target ? (mustJump ? 'jump here' : 'move here') : marked ? 'can move' : '',
            n === selected ? 'selected' : '',
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <button
              key={n}
              type="button"
              aria-label={label}
              aria-pressed={selected === n}
              disabled={!interact || confirm}
              data-checker={i}
              className={[
                'ckSquare',
                n === selected ? 'ckSelected' : target ? 'ckTarget' : s.path.includes(n) ? 'ckLast' : '',
                marked ? 'ckPlayable' : '',
                last === n ? 'ckArrive' : '',
              ].join(' ')}
              onClick={() => act(n)}
              onKeyDown={(e) => key(e, i)}
            >
              {p !== '.' && <Stone p={p} />}
              {target && <i />}
            </button>
          );
        })}
      </div>
      {!over && (
        <p className={'ckHint' + (mustJump ? ' ckMust' : '')} aria-live="polite">
          {hint}
        </p>
      )}
      {confirm && own ? (
        <div className="ckDecision" role="group" aria-label="Confirm resignation">
          <strong>Resign as {actor}?</strong>
          <div className="ckTools">
            <button
              className="ckYes"
              disabled={busy}
              onClick={() => {
                clear();
                send({ type: 'checkers', step: s.step, resign: true });
              }}
            >
              Resign game
            </button>
            <button onClick={clear}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="ckTools">
          <button onClick={() => rotate(!flip)}>
            <Repeat2 size={16} />
            Flip board
          </button>
          <details>
            <summary>Moves ({s.log.length})</summary>
            <div className="ckLog">
              {s.log.length === 0 && <p>No turns played yet.</p>}
              {Array.from({ length: Math.ceil(s.log.length / 2) }, (_, i) => (
                <div key={i}>
                  <b>{i + 1}.</b>
                  <span>{s.log[2 * i]}</span>
                  <span>{s.log[2 * i + 1]}</span>
                </div>
              ))}
            </div>
          </details>
          {!over && (
            <button disabled={!interact} onClick={() => ask(true)}>
              <Flag size={15} />
              Resign
            </button>
          )}
        </div>
      )}
    </section>
  );
}
