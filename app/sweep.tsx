'use client';
import { useState } from 'react';
import { Bomb, Flag, Heart, Lightbulb, Pickaxe, Sparkles, Star, Trophy, X } from 'lucide-react';
import { clearable, sweepCount, type SweepState } from '@/lib/sweep';
import { NextStep } from './expanded';
import type { Context } from './play';

export function SweepScore({ m }: Context) {
  return (
    <span className="headMini">
      <Star size={17} fill="#ffd968" stroke="#9a6513" />
      {m.score} / 9
    </span>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span className="swStars" aria-label={count + ' of 3 stars'} role="img">
      {[0, 1, 2].map((i) => (
        <Star
          key={i}
          size={22}
          stroke={i < count ? '#915309' : '#aaa3bd'}
          fill={i < count ? '#ffd64c' : '#ede9fa'}
        />
      ))}
    </span>
  );
}

function Results({ m }: Context) {
  const log = m.sweep!.log;
  return (
    <div className="swSummary">
      <Trophy size={42} fill="#ffd64c" stroke="#97500c" />
      <h2 role="status">
        {m.score === 9
          ? 'Perfect sweep!'
          : log.every((r) => r.stars)
            ? 'Three boards clear!'
            : 'Sweep complete'}
      </h2>
      <p>You opened {log.reduce((n, r) => n + r.opened, 0)} safe tiles together.</p>
      {log.map((r, i) => (
        <div className="swBoardLog" key={i}>
          <b>Board {i + 1}</b>
          <span>
            {r.opened} / {r.target}
          </span>
          <Stars count={r.stars} />
        </div>
      ))}
    </div>
  );
}

const location = (s: SweepState, i: number) =>
  String.fromCharCode(65 + (i % s.side)) + (Math.floor(i / s.side) + 1);
const palette = [
  '#1b3270',
  '#224fc7',
  '#086448',
  '#b51d4a',
  '#48269c',
  '#913401',
  '#006570',
  '#2f2948',
  '#734419',
];

function Board(ctx: Context) {
  const { m, seat, room, busy, local, send } = ctx;
  const s = m.sweep!,
    active = local || m.turn === seat,
    live = active && !m.revealed && !busy;
  const [mode, setMode] = useState(-1),
    flagging = mode === s.step;
  const target = s.values.length - s.mines,
    remaining = target - sweepCount(s);
  const base = { type: 'sweep' as const, round: m.round, step: s.step };
  const action = s.last?.action;
  const guide = flagging
    ? 'Tap a covered tile to mark it. Tap a flag to remove it.'
    : !s.step
      ? 'Choose any tile. Your first tap opens a safe patch.'
      : action === 'hit'
        ? 'Mine hit! A hit still counts towards nearby numbers.'
        : action === 'hint'
          ? 'Hint used. The gold ring marks a safe tile.'
          : !s.open.some((v, i) => !v && !s.flags[i])
            ? 'A safe tile is flagged. Tap its flag to remove it.'
            : action === 'marked'
              ? 'Tap a glowing number to clear the tiles around it if you trust your flags.'
              : 'Numbers count mines on all sides, including diagonals.';
  const turn = active && !local ? 'Your turn' : room.players[m.turn].name + '’s turn';
  return (
    <div className="swStage">
      <div className="swHud">
        <span className="swHearts" role="img" aria-label={s.lives + ' hearts left'}>
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              size={19}
              stroke={i < s.lives ? '#aa1f59' : '#aaa3bd'}
              fill={i < s.lives ? '#ff5c91' : '#f1eff7'}
            />
          ))}
        </span>
        <span>
          <Bomb size={16} />
          {s.mines} mines
        </span>
        <span>{remaining} safe left</span>
      </div>
      <div
        className="swBoard"
        role="group"
        aria-label="Minefield"
        style={{ gridTemplateColumns: 'repeat(' + s.side + ', minmax(0,1fr))' }}
      >
        {s.values.map((value, i) => {
          const opened = s.open[i],
            flagged = s.flags[i],
            mine = value === -1 && (opened || m.revealed);
          const wrong = m.revealed && flagged && !mine;
          const number = opened && value > 0;
          const chord = number && !!clearable(s, i).length && !m.revealed;
          const reveal = opened || m.revealed;
          const canClick = live && (!opened || (!flagging && chord));
          const action = flagged || flagging ? 'flag' : 'open';
          const desc = wrong
            ? 'incorrect flag'
            : mine
              ? opened
                ? 'mine hit'
                : flagged
                  ? 'mine flagged'
                  : 'mine'
              : flagged
                ? 'remove flag'
                : number
                  ? value +
                    ' neighbouring ' +
                    (value === 1 ? 'mine' : 'mines') +
                    (chord && !flagging ? ', clear neighbours' : '')
                  : opened
                    ? 'empty'
                    : m.revealed
                      ? 'safe'
                      : flagging
                        ? 'place flag'
                        : 'covered';
          return (
            <button
              key={i}
              type="button"
              disabled={!canClick}
              aria-label={location(s, i) + ', ' + desc}
              onClick={() => send({ ...base, action, cell: i })}
              data-kind={
                mine
                  ? opened
                    ? 'hit'
                    : flagged
                      ? 'found'
                      : 'mine'
                  : wrong
                    ? 'wrong'
                    : flagged
                      ? 'flag'
                      : reveal
                        ? 'open'
                        : 'covered'
              }
              data-lit={(chord && !flagging) || undefined}
              data-last={(!m.revealed && s.last?.cell === i) || undefined}
              style={number ? { color: palette[value] } : undefined}
            >
              {wrong ? (
                <X />
              ) : flagged ? (
                <Flag fill="currentColor" />
              ) : mine ? (
                <Bomb fill="currentColor" />
              ) : number ? (
                <span>{value}</span>
              ) : !reveal && (i + Math.floor(i / s.side) * 2) % 7 === 1 ? (
                <Sparkles className="swGlint" fill="currentColor" />
              ) : null}
            </button>
          );
        })}
      </div>
      {m.revealed ? (
        <div className="swRecap">
          <h2 role="status">
            {s.lives ? 'Board clear!' : 'Out of hearts'} <Stars count={s.lives} />
          </h2>
          <p>
            {s.lives
              ? 'You found all ' + target + ' safe tiles.'
              : 'You opened ' + sweepCount(s) + ' of ' + target + ' safe tiles.'}
          </p>
          <NextStep {...ctx} />
        </div>
      ) : (
        <>
          <strong className="swTurn" role="status">
            {turn}
          </strong>
          <div className="swTools" role="group" aria-label="Tile tools">
            <button type="button" disabled={!live} aria-pressed={!flagging} onClick={() => setMode(-1)}>
              <Pickaxe size={17} />
              Open
            </button>
            <button
              type="button"
              disabled={!live || !s.step}
              aria-pressed={flagging}
              onClick={() => setMode(s.step)}
            >
              <Flag size={17} fill="currentColor" />
              Flag
            </button>
            <button
              type="button"
              disabled={!live || !s.step || s.hint}
              onClick={() => send({ ...base, action: 'hint' })}
            >
              <Lightbulb size={17} fill="#ffdc61" />
              {s.hint ? 'Used' : 'Hint'}
            </button>
          </div>
          <p className="swGuide">{guide}</p>
        </>
      )}
    </div>
  );
}

export function SweepGame(ctx: Context) {
  return ctx.m.finished ? <Results {...ctx} /> : <Board {...ctx} />;
}
