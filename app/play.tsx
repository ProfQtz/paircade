'use client';
import { variantInfo } from '@/lib/length';
import { useState, useRef, type PointerEvent } from 'react';
import { Brush, Check, CircleHelp, Eraser, Heart, Send, Trash2, Trophy, Undo2, X } from 'lucide-react';
import { info, inks, type Match, type Move, type Room, type Stroke } from '@/lib/games';
import { Avatar, Modal, PixelStars } from './bits';
import { SaveCard } from './memories';
import { gameCard } from '@/lib/keepsake';
import { AfterGame } from './night';
import { hasVisibleInk } from '@/lib/sketch';

import { boardFor, type BoardView } from './game-views';
import { isExtra } from '@/lib/extras';
import { ExpandedGame, ExtraScore, NextStep } from './expanded';
import { openBoards } from '@/lib/catalogue';
import { usInfo } from '@/lib/us-info';
import { UsGame } from './just-us';

export type Context = {
  room: Room;
  m: Match;
  seat: number;
  local: boolean;
  busy: boolean;
  send: (move: Move) => void;
};
const symbols = ['🍓', '🍒', '🍕', '💌', '🌻', '🌙', '🍄', '🌈'];
export function Play(ctx: Context) {
  const board = boardFor(ctx.m.id);
  if (!board) return <Panel ctx={ctx} />;
  return <board.Ready subject="game">{(ui) => <Panel ctx={ctx} ui={ui} />}</board.Ready>;
}

function Panel({ ctx, ui }: { ctx: Context; ui?: BoardView }) {
  const { room, m, local, seat, send, busy } = ctx;
  const [rules, showRules] = useState(false);
  const details = variantInfo(info(m.id), m.quick),
    board = m.board.length > 0;
  const us = usInfo(m.id);
  const isOver = m.finished;
  const name = (i: number) => room.players[i].name;
  return (
    <section className={'play panel ' + m.id + (us ? ' usPlay' : '')}>
      <div className="matchTop">
        <button className="textButton" aria-label="Rules" onClick={() => showRules(true)}>
          <CircleHelp size={18} />
          <span>Rules</span>
        </button>
        <span>
          {us
            ? m.finished
              ? 'Together'
              : us.rounds === 1
                ? us.unit
                : us.unit + ' ' + (m.round + 1) + ' of ' + us.rounds
            : ui?.label
              ? details.rounds === 1
                ? ui.label
                : ui.label + ' ' + (m.round + 1) + ' of ' + details.rounds
              : m.id === 'scoop'
                ? 'Stack of 8'
                : m.id === 'dice'
                  ? m.quick
                    ? 'Round ' + (m.round + 1) + ' of 3'
                    : 'Race to 30'
                  : m.id === 'picnic'
                    ? 'Basket of ' + (m.round + 3)
                    : board
                      ? 'Head to head'
                      : (m.id === 'story' ? 'Line ' : m.id === 'stars' ? 'Level ' : 'Round ') +
                        (m.round + 1) +
                        ' of ' +
                        details.rounds}
        </span>
        {us ? (
          <span className="headMini usBadge">
            <Heart size={16} fill="currentColor" />
            Just Us
          </span>
        ) : ui ? (
          <ui.Score {...ctx} />
        ) : isExtra(m.id) && !board ? (
          <ExtraScore {...ctx} />
        ) : board ? (
          <span className="headMini">
            <Trophy size={16} /> Game {m.gameNumber}
          </span>
        ) : (
          <span className="headMini">
            <Heart size={16} fill="#fa628d" stroke="#fa628d" />
            {m.score} / {details.rounds}
          </span>
        )}
      </div>
      {!board && details.rounds > 1 && (
        <div className="progress">
          {Array.from({ length: details.rounds }, (_, i) => (
            <i key={i} className={m.round >= i ? 'active' : ''} />
          ))}
        </div>
      )}
      <div className="matchBody">
        {us ? (
          <UsGame {...ctx} />
        ) : ui ? (
          <ui.Game {...ctx} />
        ) : isExtra(m.id) ? (
          <ExpandedGame {...ctx} />
        ) : board ? (
          <Board {...ctx} />
        ) : isOver ? (
          <div className="endScene" role="status">
            <Trophy size={52} stroke="#ec9913" fill="#ffd75a" />
            <h2>
              {m.score === details.rounds
                ? 'Perfect match!'
                : m.score > details.rounds / 2
                  ? 'What a pair!'
                  : 'That’s a wrap!'}
              <PixelStars />
            </h2>
            <p>
              You {m.id === 'draw' ? 'guessed' : 'matched on'}{' '}
              <b>
                {m.score} of {details.rounds}
              </b>{' '}
              {m.id === 'draw' ? 'drawings' : 'rounds'}.
            </p>
          </div>
        ) : m.revealed ? (
          <Reveal {...ctx} />
        ) : m.id === 'draw' ? (
          <Drawing {...ctx} />
        ) : (
          <Question {...ctx} />
        )}
        {(isOver || m.revealed) && (
          <SaveCard
            card={gameCard(room)}
            label={(m.id === 'draw' || m.id === 'sprint') && !isOver ? 'Save drawing' : undefined}
          />
        )}
        {isOver && <AfterGame {...ctx} />}
      </div>
      {rules && (
        <Modal title="Rules" close={() => showRules(false)}>
          <h2>{details.title}</h2>
          <p>{details.rules}</p>
          {local && (
            <p>
              You're playing on one device.{' '}
              {m.id === 'stars'
                ? 'Tap either colour when you’re playing together.'
                : m.quick && ['house', 'speed', 'dice'].includes(m.id)
                  ? 'Keep your choices secret and pass the device when prompted.'
                  : board ||
                      [
                        ...openBoards,
                        'sweep',
                        'chess',
                        'checkers',
                        'darts',
                        'pool',
                        'dive',
                        'arch',
                        'manor',
                        'speed',
                        'pet',
                        'dig',
                        'trail',
                        'putt',
                        'cafe',
                        'house',
                        'express',
                        'island',
                        'garden',
                        'story',
                        'dice',
                        'dare',
                        'curl',
                        'scoop',
                      ].includes(m.id)
                    ? 'Take turns when your name comes up.'
                    : 'Keep your choices secret and pass the device when prompted.'}
            </p>
          )}
          {!local && <p>You’re playing with {name(1 - seat)}. Both screens update as you play.</p>}
          <button className="btn purple wide" onClick={() => showRules(false)}>
            Got it
          </button>
        </Modal>
      )}
    </section>
  );
}
function Board({ m, seat, send, room, local, busy }: Context) {
  const { board, id, turn, finished } = m;
  const canPlay = !busy && !finished && (local || turn === seat) && !m.until;
  const turnName = room.players[turn].name;
  const label = finished
    ? m.winner === -1
      ? 'It’s a draw!'
      : room.players[m.winner].name + ' wins!'
    : m.until
      ? 'No match this time'
      : !local && turn === seat
        ? 'Your turn'
        : turnName + '’s turn';
  const pick = (cell: number) => send({ type: 'play', cell });
  return (
    <div className="classicStage">
      <h2 className="boardLabel" aria-live="polite">
        {label}
        {finished && <PixelStars />}
      </h2>
      <div className="rivals">
        {room.players.map((player, i) => (
          <div key={i} className={(!finished ? m.turn === i : m.winner === i) ? 'rival turn' : 'rival'}>
            {id === 'memory' ? (
              <Avatar index={player.avatar} size={30} />
            ) : id === 'four' ? (
              <i className={'disc d' + i} />
            ) : i === 0 ? (
              <Heart size={24} fill="#f9588d" color="#f9588d" />
            ) : (
              <X size={26} color="#7851db" />
            )}
            <span>{player.name}</span>
            {id === 'memory' && <b>{m.points[i]}</b>}
          </div>
        ))}
      </div>
      {id === 'four' ? (
        <div className="fourBoard">
          {Array.from({ length: 7 }, (_, x) => (
            <button
              key={x}
              disabled={!canPlay || board[x] !== -1}
              aria-label={'Drop in column ' + (x + 1)}
              onClick={() => pick(x)}
            >
              {Array.from({ length: 6 }, (_, y) => {
                const i = x + y * 7;
                return (
                  <span
                    key={i}
                    className={'disc d' + board[i] + (m.win.includes(i) ? ' winning' : '')}
                    aria-label={board[i] === -1 ? 'Empty' : room.players[board[i]].name}
                  />
                );
              })}
            </button>
          ))}
        </div>
      ) : id === 'tic' ? (
        <div className="ticBoard">
          {board.map((v, i) => (
            <button
              key={i}
              aria-label={'Square ' + (i + 1) + (v === -1 ? '' : v === 0 ? ', heart' : ', cross')}
              disabled={!canPlay || v !== -1}
              className={m.win.includes(i) ? 'winning' : ''}
              onClick={() => pick(i)}
            >
              {v === 0 ? (
                <Heart fill="#f9588d" stroke="#f9588d" />
              ) : v === 1 ? (
                <X color="#7851db" strokeWidth={4} />
              ) : null}
            </button>
          ))}
        </div>
      ) : (
        <div className="memoryBoard">
          {board.map((v, i) => (
            <button
              key={i}
              disabled={!canPlay || v !== -1}
              onClick={() => pick(i)}
              className={v === -1 ? 'back' : v < 0 ? 'found owner' + (-2 - v) : 'front'}
              aria-label={'Card ' + (i + 1) + (v === -1 ? '' : v < 0 ? ' matched' : ' ' + symbols[v])}
            >
              {v === -1 ? '?' : v < 0 ? <Check /> : symbols[v]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Question({ room, m, seat, send, busy, local }: Context) {
  const [word, type] = useState('');
  const pick = (answer: string) => send({ type: 'answer', answer });
  const know = m.id === 'know',
    likely = m.id === 'likely';
  const players = room.players;
  const waiting = m.answers[seat] !== null;
  return (
    <>
      <div className="miniLead">
        <Avatar size={34} index={players[seat].avatar} />
        {local ? players[seat].name + ' · ' : ''}
        {know
          ? m.turn === seat
            ? 'Answer for yourself'
            : 'Guess ' + players[m.turn].name + '’s answer'
          : m.id === 'sync'
            ? 'Think alike'
            : 'Make your pick'}
      </div>
      <h2 className="question">{m.prompt}</h2>
      {waiting ? (
        <div className="waiting">
          <Check />
          Answer locked in. Waiting for {players[1 - seat].name}…
        </div>
      ) : m.id === 'sync' ? (
        <form
          className="wordForm"
          onSubmit={(e) => {
            e.preventDefault();
            pick(word.trim());
          }}
        >
          <input
            autoComplete="off"
            placeholder="Your first thought…"
            aria-label="Your answer"
            maxLength={50}
            value={word}
            onChange={(e) => type(e.target.value)}
          />
          <button className="btn purple" disabled={busy || !word.trim()}>
            <Check size={19} />
            Lock in
          </button>
        </form>
      ) : (
        <div className={'choices ' + (likely ? 'names' : '')}>
          {(likely ? ['0', '1'] : m.options).map((choice, i) => (
            <button disabled={busy} key={choice} onClick={() => pick(choice)}>
              {likely ? (
                <>
                  <Avatar index={players[i].avatar} size={54} />
                  {players[i].name}
                </>
              ) : (
                choice
              )}
            </button>
          ))}
        </div>
      )}
      {!waiting && <p className="hint">Answers stay hidden until you’ve both picked.</p>}
    </>
  );
}
function Reveal({ room, m, send, busy, seat, local }: Context) {
  const drawing = m.id === 'draw';
  return (
    <>
      <h2 className="question" role="status">
        {m.correct ? (drawing ? 'You got it!' : 'It’s a match!') : drawing ? 'Nice try!' : 'Different picks!'}
        {m.correct && <PixelStars />}
      </h2>
      {drawing ? (
        <svg viewBox="0 0 480 300" className="drawing resultDraw">
          <Lines lines={m.sketch} />
        </svg>
      ) : (
        <p className="promptAgain">{m.prompt}</p>
      )}
      <div className="resultGrid">
        {room.players.map((person, i) => (
          <div key={i}>
            <span>
              <Avatar index={person.avatar} size={32} />
              {person.name}
              {drawing ? (i === m.turn ? ' drew' : ' guessed') : ''}
            </span>
            <strong>{m.id === 'likely' ? room.players[Number(m.answers[i])].name : m.answers[i]}</strong>
          </div>
        ))}
      </div>
      {m.id === 'sync' && !m.correct && m.ready === -1 && (
        <button
          className="textButton count"
          disabled={busy || m.suggestMatch === seat}
          onClick={() => send({ type: 'count' })}
        >
          {local
            ? 'Same idea? Count as a match'
            : m.suggestMatch === seat
              ? 'Waiting for agreement…'
              : m.suggestMatch === 1 - seat
                ? 'Agree and count as a match'
                : 'Same idea? Suggest a match'}
        </button>
      )}
      <NextStep m={m} room={room} send={send} busy={busy} seat={seat} />
    </>
  );
}
function Lines({ lines }: { lines: Stroke[] }) {
  return (
    <>
      {lines.map((s, i) => (
        <polyline
          key={i}
          points={s.points.join(' ')}
          fill="none"
          stroke={inks[s.ink]}
          strokeWidth={s.size}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </>
  );
}
function Drawing({ m, seat, busy, send, room }: Context) {
  const [lines, set] = useState<Stroke[]>([]);
  const [ink, colour] = useState(0);
  const [size, width] = useState(5);
  const pointer = useRef<number | null>(null);
  const [cursor, position] = useState({ x: 240, y: 150 });
  const [keyboard, showCursor] = useState(false);
  const [drawing, penDown] = useState(false);
  const total = lines.reduce((n, l) => n + l.points.length, 0);
  const full = lines.length >= 240 || total > 23996;
  const artist = seat === m.turn;
  const editable = !m.sketch.length && artist;
  const visible = editable && hasVisibleInk(lines);
  function mark(x: number, y: number, start: boolean) {
    if (start) {
      set((prev) => [...prev, { ink, size: ink === 7 ? 22 : size, points: [x, y, x, y] }]);
    } else if (total <= 23998) {
      set((prev) => {
        const last = prev[prev.length - 1];
        if (!last || (x === last.points.at(-2) && y === last.points.at(-1))) return prev;
        return [...prev.slice(0, -1), { ...last, points: [...last.points, x, y] }];
      });
    }
  }
  function endKeyboard() {
    showCursor(false);
    penDown(false);
  }
  function line(e: PointerEvent<SVGSVGElement>, start = false) {
    if (!e.isPrimary || busy || !editable) return;
    if (start) {
      if (e.button !== 0 || pointer.current !== null || full || (ink === 7 && !visible)) return;
      endKeyboard();
      e.currentTarget.setPointerCapture(e.pointerId);
      pointer.current = e.pointerId;
    } else if (pointer.current !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(480, Math.round(((e.clientX - box.left) * 480) / box.width)));
    const y = Math.max(0, Math.min(300, Math.round(((e.clientY - box.top) * 300) / box.height)));
    mark(x, y, start);
  }
  function releasePen(e: PointerEvent<SVGSVGElement>) {
    if (pointer.current === e.pointerId) pointer.current = null;
  }
  function key(e: React.KeyboardEvent<SVGSVGElement>) {
    if (!editable || busy || pointer.current !== null || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = e.shiftKey ? 2 : 10;
    const axis = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[e.key];
    if (!axis && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    showCursor(true);
    if (axis) {
      const x = Math.max(0, Math.min(480, cursor.x + axis[0]));
      const y = Math.max(0, Math.min(300, cursor.y + axis[1]));
      position({ x, y });
      if (drawing) mark(x, y, false);
    } else if (!e.repeat) {
      if (!drawing) {
        if (full || (ink === 7 && !visible)) return;
        mark(cursor.x, cursor.y, true);
      }
      penDown(!drawing);
    }
  }
  if (!m.sketch.length && !artist)
    return (
      <div className="waiting tall">
        <Brush />
        {room.players[m.turn].name} is drawing…
      </div>
    );
  return (
    <>
      <div className="miniLead">
        <Avatar index={room.players[m.turn].avatar} size={34} />
        {!m.sketch.length
          ? room.players[m.turn].name + ', draw this'
          : artist
            ? 'Waiting for a guess…'
            : 'What did ' + room.players[m.turn].name + ' draw?'}
      </div>
      {!m.sketch.length && <h2 className="drawTitle">{m.target}</h2>}
      <svg
        className={'drawing ' + (!m.sketch.length ? 'editable' : '')}
        viewBox="0 0 480 300"
        role={editable ? 'application' : 'img'}
        tabIndex={editable ? 0 : undefined}
        aria-label={
          editable ? 'Draw here using a pointer or arrow keys. Space lowers or lifts the pen.' : 'The drawing'
        }
        onFocus={(e) => showCursor(e.currentTarget.matches(':focus-visible'))}
        onBlur={endKeyboard}
        onKeyDown={key}
        onPointerDown={(e) => line(e, true)}
        onPointerMove={(e) => line(e)}
        onLostPointerCapture={releasePen}
        onPointerUp={releasePen}
        onPointerCancel={releasePen}
      >
        <Lines lines={m.sketch.length ? m.sketch : lines} />
        {editable && keyboard && (
          <g pointerEvents="none" aria-hidden="true">
            <circle cx={cursor.x} cy={cursor.y} r={13} stroke="white" strokeWidth={5} fill="none" />
            <circle
              cx={cursor.x}
              cy={cursor.y}
              r={13}
              stroke="#382657"
              strokeWidth={2}
              strokeDasharray={drawing ? undefined : '4 3'}
              fill="none"
            />
          </g>
        )}
      </svg>
      {editable && keyboard && (
        <p className="hint">
          Arrow keys move. Shift makes smaller steps. Space {drawing ? 'lifts' : 'lowers'} the pen.
        </p>
      )}
      {!m.sketch.length ? (
        <>
          <div className="pens">
            {inks.map((c, i) => (
              <button
                key={c}
                className={ink === i ? 'selected' : ''}
                style={{ background: c }}
                onClick={() => colour(i)}
                aria-label={['Black', 'Pink', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Eraser'][i]}
                aria-pressed={ink === i}
              >
                {i === 7 ? <Eraser size={17} /> : null}
              </button>
            ))}
            <button
              className={size === 11 ? 'selected' : ''}
              onClick={() => width(size === 5 ? 11 : 5)}
              aria-label="Toggle thick brush"
              aria-pressed={size === 11}
            >
              <Brush size={17} />
            </button>
            <button disabled={!lines.length} onClick={() => set(lines.slice(0, -1))} aria-label="Undo">
              <Undo2 size={18} />
            </button>
            <button disabled={!lines.length} onClick={() => set([])} aria-label="Clear drawing">
              <Trash2 size={17} />
            </button>
          </div>
          {full ? (
            <p>Canvas full. Undo a stroke to keep drawing.</p>
          ) : !visible && (ink === 7 || !!lines.length) ? (
            <p role="status">Add some colour before sending.</p>
          ) : null}
          <button
            className="btn purple"
            disabled={busy || !visible}
            onClick={() => send({ type: 'draw', lines })}
          >
            <Send size={18} />
            Send drawing
          </button>
        </>
      ) : (
        !artist && (
          <div className="choices">
            {m.options.map((c) => (
              <button key={c} disabled={busy} onClick={() => send({ type: 'answer', answer: c })}>
                {c}
              </button>
            ))}
          </div>
        )
      )}
    </>
  );
}
