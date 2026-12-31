'use client';
import { roundCount } from '@/lib/length';
import { useState } from 'react';
import { Check, Lightbulb, PawPrint, RotateCcw, Star, Undo2, Hourglass } from 'lucide-react';
import { trails, trailMap, trailTargets, trailHint, openGate, type TrailMove } from '@/lib/trail';
import { NextStep } from './expanded';
import type { Context } from './play';

const colours = ['Pink', 'Blue'];
const fur = ['#ff97bb', '#84c9ff'],
  edge = ['#992a59', '#284a99'];
const signs = ['diamond', 'moon'];
export function TrailScore({ m }: Context) {
  return (
    <span className="headMini" aria-label={m.score + ' of ' + roundCount(m) * 3 + ' stars'}>
      <Star size={17} fill="#ffd550" color="#b36715" />
      {m.score} / {roundCount(m) * 3}
    </span>
  );
}

function Kitten({ seat, happy = false }: { seat: number; happy?: boolean }) {
  return (
    <svg
      viewBox="0 0 56 56"
      aria-hidden="true"
      className="trKitten"
      stroke="#432642"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="28" cy="48" rx="20" ry="4" stroke="none" fill="#4e3a613b" />
      <path
        d="M8 21Q5 14 9 6q2-3 14 6 5-1 10 0Q44 3 47 6q3 6 1 15C58 42 42 47 28 47S-2 42 8 21Z"
        fill={fur[seat]}
      />
      <path d="m12 17 1-7 6 4m18 0 6-4 1 7" fill="#fff3ed" stroke="none" />
      {seat === 0 ? (
        <path fill="#e04b7b" stroke="none" d="M28 24q-10-8-4-9 2-1 4 2 2-3 4-2 6 1-4 9" />
      ) : (
        <path d="M25 14v5m6-5v5" stroke="#4d7ac3" strokeWidth="3.8" />
      )}
      <path d="M22 30q6-8 12 0c17 4 10 14-6 14S5 34 22 30" fill="#fffcf4" stroke="none" />
      {happy ? (
        <path d="M13 29q3-6 7 0m16 0q3-6 7 0" fill="none" />
      ) : (
        <path d="M17 26v3m22-3v3" strokeWidth="3.7" />
      )}
      <path d="M24 33q1 3 4 0 3 3 4 0" fill="none" strokeWidth="1.8" />
      <path d="M14 34h3m22 0h3" stroke="#fb6790" strokeWidth="3" />
      <path
        d="M11 45a5 5 0 1 1 10 1q-6 4-10-1zm34 0a5 5 0 1 0-10 1q6 4 10-1z"
        fill="#fffcf4"
        strokeWidth="2"
      />
    </svg>
  );
}
function Cottage({ seat }: { seat: number }) {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" stroke={edge[seat]} strokeWidth="2.3" strokeLinejoin="round">
      <path fill="#fff7da" d="M10 24l18-14 18 14v23H10Z" />
      <path fill={fur[seat]} d="M4 24 26 5h4l22 19-4 5L28 13 8 29Z" />
      <path fill={fur[seat]} d="M20 47V35a8 8 0 1 1 16 0v12" />
      {seat === 0 ? (
        <path fill="#fff" stroke="none" d="M28 41q-7-7-3-8 1-1 3 1 2-2 3-1 4 1-3 8" />
      ) : (
        <path d="M25 34v6m6-6v6" stroke="white" strokeWidth="2.9" />
      )}
      <path d="M7 48h42" strokeLinecap="round" strokeWidth="3.2" />
    </svg>
  );
}
function Bush({ variant }: { variant: number }) {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true">
      <ellipse cx="29" cy="44" rx="25" ry="8" fill="#23505546" />
      <path
        fill="var(--trLeaf)"
        stroke="var(--trShade)"
        strokeWidth="2.5"
        d="M14 43C1 42 2 26 10 23 7 12 21 4 27 10 35 3 47 13 45 22 57 25 51 45 40 43 35 50 20 49 14 43Z"
      />
      <path
        d="M15 22q-1-9 10-8m8 0 3 2"
        stroke="#f9ffdd"
        strokeWidth="4"
        opacity=".65"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M11 34q7 4 12-1 7 6 14 0"
        stroke="var(--trShade)"
        strokeWidth="2.5"
        opacity=".5"
        fill="none"
        strokeLinecap="round"
      />
      {variant % 3 !== 0 && (
        <g fill={variant % 2 ? '#ffbedf' : '#ffea91'}>
          <circle cx="22" cy="25" r="3.4" />
          <circle cx="38" cy="36" r="3.4" />
          <circle cx="35" cy="24" r="2.5" />
        </g>
      )}
    </svg>
  );
}

function Lock({ kind, pad, open }: { kind: number; pad: boolean; open: boolean }) {
  const ink = kind ? '#5c358e' : '#954915',
    paint = kind ? '#c8a3ff' : '#ffd25b';
  return (
    <svg
      viewBox="0 0 56 56"
      aria-hidden="true"
      stroke={ink}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {pad ? (
        <>
          <ellipse cx="28" cy="32" rx="21" ry="15" fill={ink} />
          <ellipse cx="28" cy="28" rx="21" ry="15" fill={paint} />
        </>
      ) : (
        <>
          <path d="M8 45V25a20 20 0 0 1 40 0v20" strokeWidth="9" stroke={ink} fill="none" />
          <path d="M8 45V25a20 20 0 0 1 40 0v20" strokeWidth="5" stroke={paint} fill="none" />
          {!open && (
            <>
              <path d="M18 10v37m10-39v39m10-37v37" strokeWidth="4" />
              <rect x="8" y="17" width="40" height="24" rx="8" fill={paint} />
            </>
          )}
        </>
      )}
      {open && !pad ? (
        <path d="m20 31 5 5 11-13" fill="none" strokeWidth="4" stroke="#21694d" />
      ) : kind ? (
        <path d="M30 19a10 10 0 1 0 8 13q-12 2-8-13Z" fill="white" />
      ) : (
        <path d="m28 19 9 10-9 9-9-9Z" fill="white" />
      )}
    </svg>
  );
}

function Pool() {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true">
      <ellipse cx="28" cy="29" rx="23" ry="18" fill="#29c8de" stroke="#126191" strokeWidth="2.6" />
      <path
        d="M29 30C30 23 19 24 20 30S39 40 42 28 20 11 12 26q-4 8 2 12"
        stroke="#e4ffff"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
function Stars({ n }: { n: number }) {
  return (
    <span className="trStars" aria-label={n + ' stars'}>
      {[0, 1, 2].map((i) => (
        <Star key={i} size={21} color={n > i ? '#b5661c' : '#bbb4ca'} fill={n > i ? '#ffdb63' : 'none'} />
      ))}
    </span>
  );
}

function direction(diff: number) {
  return diff === -1 ? 'left' : diff === 1 ? 'right' : diff < 0 ? 'up' : 'down';
}

export function TrailGame(ctx: Context) {
  const { m } = ctx,
    s = m.trail!,
    level = trails[m.stage ?? m.round];
  if (m.finished)
    return (
      <div className="trWrap trEnd" role="status">
        <img alt="" src="/art/trail.webp" width="232" height="115" />
        <h2>{m.score === roundCount(m) * 3 ? 'Every star in the sky!' : 'Two happy cats!'}</h2>
        <strong>
          {roundCount(m)} trails together · {m.score} of {roundCount(m) * 3} stars
        </strong>
        <div className="trLog">
          {s.log.map(({ title, stars, moves }) => (
            <div key={title}>
              <span>{title}</span>
              <small>{moves} turns</small>
              <Stars n={stars} />
            </div>
          ))}
        </div>
      </div>
    );
  if (m.revealed)
    return (
      <div className="trWrap trEnd">
        <div className="trDuo">
          <Kitten seat={0} happy />
          <Kitten seat={1} happy />
        </div>
        <h2 role="status">Both home!</h2>
        <strong>
          {level.title} · {s.moves} turns
        </strong>
        <Stars n={s.log[m.round].stars} />
        <p>{level.prompt}</p>
        <NextStep {...ctx} />
      </div>
    );
  return <TrailBoard {...ctx} key={m.key + '-' + s.step} />;
}
function TrailBoard({ m, room, seat, send, busy, local }: Context) {
  const [hint, setHint] = useState<ReturnType<typeof trailHint> | null>(null);
  const [retry, setRetry] = useState(false);
  const s = m.trail!,
    level = trails[m.stage ?? m.round],
    board = trailMap(m.stage ?? m.round, s.flip),
    targets = trailTargets(m);
  const { cols, cells } = board;
  const canPlay = (local || m.turn === seat) && !busy;
  const move = (action: TrailMove['action'], cell?: number) =>
    send({ type: 'trail', step: s.step, action, cell });
  const active = s.cats[m.turn],
    name = colours[m.turn];
  const gateLabels = board.pads
    .map((pad, i) => (s.cats.includes(pad) ? signs[i] + ' open' : ''))
    .filter(Boolean);
  const hintText =
    hint?.move.action === 'walk'
      ? name + ' cat, move ' + direction(hint.move.cell! - active) + '.'
      : hint?.move.action === 'wait'
        ? name + ' cat, wait here.'
        : 'No route home from here. Undo or restart this trail.';
  const usedStars = (s.picked & 1) + (s.picked >> 1);
  return (
    <div className={'trWrap trLand' + Math.floor((m.stage ?? m.round) / 3)}>
      <div className="trTitle">
        <h3>{level.title}</h3>
        <b>
          <Star size={15} fill="#ffd550" color="#b36715" />
          {usedStars} / 2 bonus
        </b>
      </div>
      <div className="trTeam" role="status">
        {room.players.map((player, i) => (
          <span key={i} className={m.turn === i ? 'trTurn' : ''}>
            <Kitten seat={i} happy={s.cats[i] === board.homes[i]} />
            <span>
              {!local && seat === i ? 'You' : player.name}
              <small>
                {colours[i]}
                {i === m.turn ? ' · Turn' : s.cats[i] === board.homes[i] ? ' · Home' : ''}
              </small>
            </span>
          </span>
        ))}
      </div>
      <div
        className="trBoard"
        role="group"
        aria-label={level.title + ' map. ' + name + ' cat moves.'}
        style={{ gridTemplateColumns: 'repeat(' + cols + ',1fr)' }}
      >
        {cells.split('').map((tile, cell) => {
          const cat = s.cats.indexOf(cell),
            lit = targets.includes(cell),
            spot = cat === m.turn;
          const pad = 'dm'.indexOf(tile),
            gate = 'DM'.indexOf(tile),
            cottage = 'pb'.indexOf(tile);
          const star = tile === '*' && !(s.picked & (1 << board.stars.indexOf(cell)));
          const open = openGate(board, s.cats, cell);
          const destination =
            cottage >= 0
              ? colours[cottage] + ' home'
              : star
                ? 'Bonus star'
                : pad >= 0
                  ? signs[pad] + ' pad'
                  : gate >= 0
                    ? signs[gate] + ' gate ' + (open ? 'open' : 'closed')
                    : tile === '@'
                      ? 'Swirl'
                      : tile === '#'
                        ? 'Bush'
                        : 'Path';
          const onHome = cat !== -1 && cat === cottage;
          const label = [
            lit ? 'Move ' + direction(cell - active) : '',
            cat >= 0 ? colours[cat] + ' cat' : '',
            destination,
            'row ' + (Math.floor(cell / cols) + 1),
            'column ' + ((cell % cols) + 1),
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <button
              key={cell}
              type="button"
              aria-label={label}
              title={label}
              disabled={!canPlay || !lit || retry}
              onClick={() => move('walk', cell)}
              className={[
                'trTile',
                tile === '#' ? 'trHedge' : (cell + Math.floor(cell / cols)) % 2 ? 'trAlt' : '',
                spot ? 'trCurrent' : '',
                lit ? 'trLit' : '',
                cell === hint?.move.cell ? 'trSuggest' : '',
              ].join(' ')}
            >
              {tile === '#' ? (
                <Bush variant={cell + m.round} />
              ) : cat >= 0 ? (
                <>
                  <Kitten seat={cat} happy={onHome} />
                  {onHome ? (
                    <b className="trBadge">
                      <Check size={13} />
                    </b>
                  ) : pad >= 0 || gate >= 0 ? (
                    <b className="trBadge">
                      <Lock kind={Math.max(pad, gate)} pad={pad >= 0} open={open} />
                    </b>
                  ) : cottage >= 0 ? (
                    <b className="trBadge">
                      <Cottage seat={cottage} />
                    </b>
                  ) : tile === '@' ? (
                    <b className="trBadge">
                      <Pool />
                    </b>
                  ) : null}
                </>
              ) : cottage >= 0 ? (
                <Cottage seat={cottage} />
              ) : star ? (
                <Star className="trBonus" fill="#ffda49" color="#a65c0f" />
              ) : pad >= 0 || gate >= 0 ? (
                <Lock kind={Math.max(gate, pad)} pad={pad >= 0} open={open} />
              ) : tile === '@' ? (
                <Pool />
              ) : lit ? (
                <i />
              ) : null}
            </button>
          );
        })}
      </div>
      {retry ? (
        <div className="trRetry">
          <p>Restart {level.title}? You keep all earlier trails.</p>
          <button onClick={() => setRetry(false)}>Keep playing</button>
          <button disabled={!canPlay} onClick={() => move('restart')}>
            Restart trail
          </button>
        </div>
      ) : (
        <>
          <div className="trControls">
            <button
              disabled={!canPlay}
              onClick={() => move('wait')}
              className={hint?.move.action === 'wait' ? 'trSuggest' : ''}
            >
              <Hourglass size={17} />
              Wait
            </button>
            <button disabled={!canPlay || !s.undo.length} onClick={() => move('undo')}>
              <Undo2 size={17} />
              Undo
            </button>
            <button aria-pressed={!!hint} onClick={() => setHint(hint ? null : trailHint(m))}>
              <Lightbulb size={17} />
              Hint
            </button>
            <button disabled={!canPlay || !s.moves} onClick={() => setRetry(true)}>
              <RotateCcw size={17} />
              Restart
            </button>
          </div>
          <p className={'trMessage' + (hint ? ' trHint' : '')} role="status">
            {hint
              ? hintText + (hint.stars > 0 && hint.stars < 3 ? ' Restart for all three stars.' : '')
              : !targets.length
                ? 'No open square. Wait for your partner.'
                : m.round === 0 && !local && m.turn !== seat
                  ? 'Plan the path while your partner moves. Pick up both stars on your way home.'
                  : level.tip}
          </p>
          <div className="trStats">
            <PawPrint size={15} />
            Turn {s.moves + 1}
            {gateLabels.length ? ' · ' + gateLabels.join(' · ') : ''}
          </div>
        </>
      )}
    </div>
  );
}
