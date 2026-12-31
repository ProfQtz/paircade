'use client';

import { useEffect, useState } from 'react';
import { bankRun } from '@/lib/party';
import { Dices, Lightbulb, PiggyBank, Star, Trophy } from 'lucide-react';
import { directions, litTiles, tileOwner } from '@/lib/stars';
import { NextStep, Scoreboard, Turn, Locked } from './expanded';
import { PixelStars } from './bits';
import type { Context } from './play';

const pips = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

function Die({ face }: { face: number }) {
  return (
    <svg
      viewBox="0 0 100 104"
      role="img"
      className={'dd-die' + (face ? ' rolled' : '')}
      aria-label={face ? 'Rolled ' + face : 'Ready to roll'}
    >
      <rect x="3" y="8" width="94" height="94" rx="22" fill="#b7a0e9" />
      <rect x="3" y="2" width="94" height="94" rx="22" fill="white" stroke="#d4bffe" strokeWidth="3" />
      {face === 0 ? (
        <text x="50" y="70" fontSize="63" fontWeight="900" textAnchor="middle" fill="#8963e9">
          ?
        </text>
      ) : (
        pips[face].map((i) => (
          <circle
            key={i}
            cx={26 + (i % 3) * 24}
            cy={25 + Math.floor(i / 3) * 24}
            r={face === 1 ? 13 : 8.5}
            fill={face === 1 ? '#ed4778' : '#483078'}
          />
        ))
      )}
    </svg>
  );
}

function RunReveal(ctx: Context) {
  const { m, room } = ctx;
  const { faces, gains } = m.diceRun!;
  const [count, show] = useState(0);
  const done = count >= faces.length;
  useEffect(() => {
    if (done) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(faces.length);
      return;
    }
    const timer = window.setTimeout(() => show(count + 1), 370);
    return () => window.clearTimeout(timer);
  }, [count, done, faces.length]);
  const bust = count > 0 && faces[count - 1] === 1;
  const equal = gains[0] === gains[1];
  return (
    <div className="dd-wrap">
      <h2 className="boardLabel" role="status">
        {!done
          ? 'Here come the rolls…'
          : bust
            ? equal
              ? 'Double bust!'
              : 'Just in time!'
            : equal
              ? 'Same wavelength!'
              : 'The risk paid off!'}
      </h2>
      <div className="dd-stage dd-run">
        {Array.from({ length: Math.max(...m.answers.map(Number)) }, (_, i) => (
          <Die key={i} face={i < count ? faces[i] : 0} />
        ))}
      </div>
      <div className="dd-banks">
        {room.players.map((_, i) => {
          const limit = Number(m.answers[i]);
          const saved = count >= limit && (!bust || count > limit);
          const preview = bankRun(faces.slice(0, count), limit);
          return (
            <section key={i}>
              <Turn ctx={ctx} i={i} />
              <span>
                Chose {limit} {limit === 1 ? 'roll' : 'rolls'}
              </span>
              <strong>{saved ? 'Banked +' + preview : bust ? 'Busted' : preview + ' at risk'}</strong>
            </section>
          );
        })}
      </div>
      {done && <Scoreboard ctx={ctx} />}
      {!done ? (
        <button className="textButton centerLink" onClick={() => show(faces.length)}>
          Reveal now
        </button>
      ) : (
        <NextStep {...ctx} />
      )}
    </div>
  );
}

function RiskRun(ctx: Context) {
  const { m, room, seat, busy, send } = ctx;
  const [limit, pick] = useState(0);
  const [first, second] = m.diceRun!.risked;
  if (m.finished)
    return (
      <div className="endScene" role="status">
        <Trophy size={52} stroke="#da8616" fill="#ffd75a" />
        <h2>
          {m.winner < 0 ? 'It’s a draw!' : room.players[m.winner].name + ' wins!'}
          <PixelStars />
        </h2>
        <Scoreboard ctx={ctx} active={m.winner} />
        <p>
          {first === second
            ? 'A perfect risk match! You each went for ' + first + ' rolls in total.'
            : room.players[Number(second > first)].name +
              ' took the bigger risk, choosing ' +
              Math.max(first, second) +
              ' rolls against ' +
              Math.min(first, second) +
              '.'}
        </p>
      </div>
    );
  if (m.revealed) return <RunReveal {...ctx} />;
  if (m.answers[seat] !== null)
    return <Locked ctx={ctx}>Locked in! Waiting for {room.players[1 - seat].name}…</Locked>;
  return (
    <div className="dd-wrap">
      <Turn ctx={ctx}>Choose in secret</Turn>
      <h2 className="question">How many rolls will you risk?</h2>
      <p>You share the same dice. Add up your chosen rolls. A 1 in those rolls scores zero for this round.</p>
      <div className="dd-limits" role="group" aria-label="Number of rolls">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button
            key={n}
            onClick={() => pick(n)}
            disabled={busy}
            aria-pressed={limit === n}
            aria-label={n + (n === 1 ? ' roll' : ' rolls')}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="dd-message" role="status">
        {limit
          ? Math.round(100 * (1 - (5 / 6) ** limit)) + '% chance of busting'
          : 'More rolls, more points, more risk.'}
      </p>
      <button
        className="btn purple"
        disabled={!limit || busy}
        onClick={() => send({ type: 'answer', answer: String(limit) })}
      >
        <Dices size={19} />{' '}
        {limit ? 'Lock in ' + limit + (limit === 1 ? ' roll' : ' rolls') : 'Lock in rolls'}
      </button>
    </div>
  );
}

export function DiceDash(ctx: Context) {
  if (ctx.m.diceRun) return <RiskRun {...ctx} />;
  const { m, room, busy, send, local, seat } = ctx;
  const { pot, face, message, rolls } = m.dice!;
  const mine = local || m.turn === seat;
  const active = room.players[m.turn].name;
  const canWin = m.points[m.turn] + pot >= 30;
  if (m.finished)
    return (
      <div className="endScene" role="status">
        <Trophy size={52} stroke="#da8616" fill="#ffd75a" />
        <h2>
          {room.players[m.winner].name} wins!
          <PixelStars />
        </h2>
        <Scoreboard ctx={ctx} active={m.winner} />
        <p>{message || 'First to bank 30 points!'}</p>
      </div>
    );
  return (
    <div className="dd-wrap">
      <h2 className="boardLabel">{!local && mine ? 'Your turn' : active + '’s turn'}</h2>
      <Scoreboard ctx={ctx} active={m.turn} />
      <div className="dd-stage">
        <Die key={rolls + '-' + face} face={face} />
        <div className="dd-pot">
          <span>At stake</span>
          <strong>{pot}</strong>
          <span>{canWin ? 'Enough to win!' : 30 - m.points[m.turn] - pot + ' more to win'}</span>
        </div>
      </div>
      <p role="status" className="dd-message">
        {message || 'First to bank 30 points wins.'}
      </p>
      <div className="dd-controls">
        <button
          type="button"
          className="btn purple"
          disabled={busy || !mine}
          onClick={() => send({ type: 'roll' })}
        >
          <Dices size={19} />
          {pot ? 'Roll again' : 'Roll dice'}
        </button>
        <button
          type="button"
          className={'btn ' + (canWin ? 'pink' : 'pale')}
          disabled={busy || !mine || !pot}
          onClick={() => send({ type: 'bank' })}
        >
          <PiggyBank size={19} />
          {canWin ? 'Bank to win' : pot ? 'Bank ' + pot : 'Bank'}
        </button>
      </div>
      <p className="hint">
        {mine
          ? 'Bank to keep your points and pass the die. Roll a 1 and lose this turn’s points.'
          : 'Waiting for ' + active + ' to play…'}
      </p>
    </div>
  );
}

const ends = ['50 0', '100 50', '50 100', '0 50'];
const compass = ['up', 'right', 'down', 'left'];
const colours = ['pink', 'purple'];
function tilePath(bits: number[]) {
  const [start, end] = bits;
  if (end === undefined) return 'M50 50 L' + ends[start];
  if (end - start === 2) return 'M' + ends[start] + ' L' + ends[end];
  return 'M' + ends[start] + ' Q50 50 ' + ends[end];
}

export function StarConnect(ctx: Context) {
  const { m, room, local, busy, seat, send } = ctx;
  if (m.finished)
    return (
      <div className="endScene" role="status">
        <Star size={55} fill="#ffd964" color="#d58919" strokeWidth={1.6} />
        <h2>
          All three skies lit!
          <PixelStars />
        </h2>
        <p>
          You connected the stars in <b>{m.score} moves</b> with{' '}
          <b>
            {m.points[0]} {m.points[0] === 1 ? 'hint' : 'hints'}
          </b>
          .
        </p>
      </div>
    );
  const sky = m.sky!;
  const { n, tiles, turns, hints } = sky;
  const connected = litTiles(sky);
  const spin = (cell: number, hint: boolean) => send({ type: 'spin', cell, from: tiles[cell], hint });
  return (
    <div className="sc-wrap">
      <h2 className="boardLabel" aria-live="polite">
        {m.revealed ? 'Stars connected!' : 'Link the two stars'}
        {m.revealed && <PixelStars />}
      </h2>
      {m.revealed ? (
        <p className="sc-intro">
          {turns} {turns === 1 ? 'move' : 'moves'} · {hints} {hints === 1 ? 'hint' : 'hints'}
        </p>
      ) : (
        <>
          <p className="sc-intro">
            {local
              ? 'Take a colour each and tap your tiles to turn them.'
              : 'Tap your ' + colours[seat] + ' tiles to turn them. You can both play at once.'}
          </p>
          <div className="sc-legend">
            {room.players.map((p, i) => (
              <span key={i} className={'sc-owner sc-team' + i}>
                <i aria-hidden="true" />
                <b>{local || i !== seat ? p.name : 'You'}</b> · {colours[i]}
              </span>
            ))}
          </div>
        </>
      )}
      <div
        className="sc-map"
        role="group"
        aria-label={n + ' by ' + n + ' star puzzle'}
        style={{
          gridTemplateColumns: 'repeat(' + n + ',minmax(0,1fr))',
          maxWidth: `var(--star-size, ${Math.min(365, 80 * n + 46)}px)`,
        }}
      >
        {tiles.map((value, i) => {
          const owner = tileOwner(n, i);
          const fixed = i === 0 || i === tiles.length - 1;
          const lit = connected.has(i);
          const bits = directions.map((bit, d) => (value & bit ? d : -1)).filter((d) => d >= 0);
          const path = tilePath(bits);
          const label =
            (fixed ? (i === 0 ? 'Start star' : 'End star') : colours[owner] + ' tile') +
            ', row ' +
            (Math.floor(i / n) + 1) +
            ', column ' +
            ((i % n) + 1) +
            ', ' +
            bits.map((d) => compass[d]).join(' and ') +
            (lit ? ', lit' : '');
          return (
            <button
              key={i}
              type="button"
              className={'sc-tile ' + (fixed ? 'sc-fixed' : 'sc-team' + owner) + (lit ? ' sc-lit' : '')}
              aria-label={label}
              disabled={fixed || busy || m.revealed || (!local && owner !== seat)}
              onClick={() => spin(i, false)}
            >
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path d={path} stroke="#190e3c" strokeWidth={24} fill="none" />
                <path d={path} stroke={lit ? '#ffc641' : '#d4c9ed'} strokeWidth={15} fill="none" />
                {lit && <path d={path} stroke="#fff7ba" strokeWidth={6} fill="none" />}
                {fixed ? (
                  <path
                    d="M50 14 61 37 87 40 68 58 73 84 50 72 27 84 32 58 13 40 39 37Z"
                    stroke={lit ? '#ffb739' : '#df9d4a'}
                    fill={lit ? '#ffed80' : '#f8c454'}
                    strokeLinejoin="round"
                    strokeWidth={5}
                  />
                ) : owner === 0 ? (
                  <circle cx={14} cy={14} r={5} fill="currentColor" />
                ) : (
                  <path d="M14 7 21 14 14 21 7 14Z" fill="currentColor" />
                )}
              </svg>
            </button>
          );
        })}
      </div>
      {m.revealed ? (
        <NextStep {...ctx} />
      ) : (
        <>
          <div className="sc-hints">
            {(local ? [0, 1] : [seat]).map((i) => {
              const index = tiles.findIndex((_, j) => j > 0 && j < tiles.length - 1 && tileOwner(n, j) === i);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={busy || index < 0}
                  className={'sc-hint sc-team' + i}
                  onClick={() => spin(index, true)}
                >
                  <Lightbulb size={17} />
                  {local ? (i === 0 ? 'Pink hint' : 'Purple hint') : 'Use a hint'}
                </button>
              );
            })}
          </div>
          <p className="sc-caption">A hint lines up one tile on the path.</p>
        </>
      )}
    </div>
  );
}
