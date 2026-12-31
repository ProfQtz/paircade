'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Clock3, LockKeyhole, Star, Trophy, Zap, Undo2, EyeOff } from 'lucide-react';
import { rushResult, rushSeconds, wordStatus, type Sheet } from '@/lib/rush';
import { NextStep } from './expanded';
import { Avatar } from './bits';
import type { Context } from './play';

export function RushScore({ m, room }: Context) {
  return (
    <span className="headMini" aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}>
      <Zap size={16} fill="#ffcf36" color="#91550d" />
      {m.points[0]} – {m.points[1]}
    </span>
  );
}
function GetReady({ m, room, busy, local, send, seat }: Context) {
  const s = m.rush!,
    [me, partner] = [room.players[seat], room.players[1 - seat]];
  return (
    <div className="crReady">
      <div className="crStack" aria-hidden>
        <i>?</i>
        <i>?</i>
        <i>
          <Zap fill="#ffd858" color="#412047" size={32} />
        </i>
      </div>
      <h2>One letter. Five answers.</h2>
      <p>Fill the list before time runs out. Think of words {partner.name} won’t pick.</p>
      <div className="crExample">
        <strong>For example, if the letter is B</strong>
        <div>
          <span>An animal</span>
          <b>Bear</b>
          <b>Bird</b>
          <i>+1 each</i>
        </div>
        <div>
          <span>A fruit</span>
          <b>Banana</b>
          <b>Banana</b>
          <i>0 each</i>
        </div>
      </div>
      <p className="crBonus">
        <Star size={18} fill="#ffcf36" color="#985d15" /> Star one answer to double its points.
      </p>
      {local ? (
        <p className="crMini">
          <EyeOff size={16} /> {me.name} goes now. Keep the screen private.
        </p>
      ) : (
        <div className="crDuo">
          {room.players.map((p, i) => (
            <span key={i}>
              <Avatar index={p.avatar} size={26} />
              <b>{p.name}</b>
              {s.ready[i] ? (
                <Check size={18} color="#077351" aria-label="Ready" />
              ) : (
                <Clock3 size={16} aria-label="Waiting" />
              )}
            </span>
          ))}
        </div>
      )}
      {s.ready[seat] ? (
        <p role="status">Ready! Waiting for {partner.name}…</p>
      ) : (
        <button
          className="btn purple"
          disabled={busy}
          onClick={() => send({ type: 'rush', action: 'ready', round: m.round })}
        >
          {local ? 'Start my 60 seconds' : 'Ready to play'}
          <ChevronRight size={18} />
        </button>
      )}
      {!local && <small>Both players start together when ready.</small>}
    </div>
  );
}
function Entry(ctx: Context) {
  const { m, room, local, seat, send, busy } = ctx,
    s = m.rush!,
    partner = room.players[1 - seat];
  const [sheet, change] = useState<Sheet>(s.sheets[seat]);
  const [blank, confirm] = useState(false);
  const ready = useRef({ send, busy, sheet, ack: s.sheets[seat].seq });
  const [now, tick] = useState(() => Date.now());
  const end = useMemo(() => (local ? s.end : Date.now() + s.end - s.server), [local, s]);
  const left = Math.min(rushSeconds, Math.max(0, Math.ceil((end - now) / 1000)));
  const locked = s.locked[seat];
  const enabled = left > 0 && !locked;
  const fields = useRef<Array<HTMLInputElement | null>>([]);
  const submit = useRef<HTMLButtonElement>(null);
  const timer = useRef(false);
  useEffect(() => {
    ready.current = { send, busy, sheet, ack: s.sheets[seat].seq };
  }, [send, busy, seat, s, sheet]);
  // Edits and locks use independent increasing sequence numbers for each player.
  // Flush even during continuous typing. The room holds the latest draft at timeout.
  useEffect(() => {
    let pending = false,
      closed = false;
    const clock = setInterval(() => tick(Date.now()), 200);
    async function sync() {
      const v = ready.current;
      if (closed || pending || v.sheet.seq <= v.ack || v.busy || !enabled) return;
      pending = true;
      try {
        await v.send({ type: 'rush', action: 'draft', round: m.round, sheet: v.sheet });
      } finally {
        pending = false;
      }
    }
    const pump = setInterval(sync, local ? 125 : 290);
    return () => {
      closed = true;
      clearInterval(clock);
      clearInterval(pump);
    };
  }, [m.round, enabled, local]);
  useEffect(() => {
    if (local && left === 0 && !timer.current) {
      timer.current = true;
      send({ type: 'rush', action: 'timeout', round: m.round });
    }
  }, [m.round, send, local, left]);
  const count = sheet.words.filter((_, i) => !wordStatus(sheet, i, s.letter)).length;
  function amend(patch: Partial<Sheet>) {
    confirm(false);
    change((old) => ({ ...old, ...patch, seq: old.seq + 1 }));
  }
  function lock() {
    if (!enabled || busy) return;
    if (count === 0 && !blank) {
      confirm(true);
      return;
    }
    send({ type: 'rush', action: 'lock', round: m.round, sheet: { ...sheet, seq: sheet.seq + 1 } });
  }
  return (
    <div className="crEntry">
      <div className="crClock">
        <b className="crTile">{s.letter}</b>
        <div>
          <strong>{locked ? 'Answers locked' : 'Start with ' + s.letter}</strong>
          <small>
            {count} of 5 filled{!local && s.locked[1 - seat] ? ' · ' + partner.name + ' finished' : ''}
          </small>
        </div>
        <b role="timer" className={left <= 10 ? 'crLate' : ''}>
          <Clock3 size={17} />
          {left}s
        </b>
      </div>
      <div className="crBar">
        <i style={{ width: (left / rushSeconds) * 100 + '%' }} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lock();
        }}
        autoComplete="off"
      >
        {s.rows.map((prompt, i) => {
          const error = wordStatus(sheet, i, s.letter);
          const warn = sheet.words[i].trim().length > 0 && !!error;
          return (
            <div key={i} className={'crRow' + (warn ? ' crBad' : '')}>
              <label htmlFor={'rush' + i}>
                {prompt}
                {warn && <small>{error}</small>}
              </label>
              <div>
                <input
                  id={'rush' + i}
                  aria-label={prompt}
                  ref={(el) => {
                    fields.current[i] = el;
                  }}
                  value={sheet.words[i]}
                  maxLength={36}
                  autoCapitalize="words"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete="off"
                  enterKeyHint="next"
                  placeholder={s.letter + '…'}
                  readOnly={!enabled}
                  onChange={(e) => {
                    const words = sheet.words.slice();
                    words[i] = e.target.value;
                    amend({ words });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      (fields.current[i + 1] || submit.current)?.focus();
                    }
                  }}
                />
                <button
                  type="button"
                  title="Double the points"
                  aria-label={'Double ' + prompt}
                  aria-pressed={sheet.star === i}
                  disabled={!enabled}
                  onClick={() => amend({ star: sheet.star === i ? -1 : i })}
                >
                  <Star size={22} fill={sheet.star === i ? '#ffca19' : 'none'} />
                </button>
              </div>
            </div>
          );
        })}
        {enabled ? (
          <button className="btn purple" type="submit" ref={submit} disabled={busy}>
            <LockKeyhole size={17} />
            {blank ? 'Confirm empty list' : 'Lock answers'}
          </button>
        ) : (
          <p role="status">{locked && left > 0 ? 'Waiting for ' + partner.name + '…' : 'Time’s up!'}</p>
        )}
      </form>
      {enabled && (
        <small className="crMini">
          {sheet.seq > s.sheets[seat].seq ? 'Saving…' : 'Answers save as you type. The timer locks them in.'}
        </small>
      )}
    </div>
  );
}
function Reveal(ctx: Context) {
  const { room, m, seat, local, send, busy } = ctx,
    s = m.rush!;
  return (
    <div className="crReveal">
      <h2>
        Round {m.round + 1} · {s.letter}
      </h2>
      <div className="crDuo">
        {room.players.map((p, i) => (
          <span key={i}>
            <Avatar index={p.avatar} size={26} />
            <b>{p.name}</b>
            <strong>+{s.points[i]}</strong>
          </span>
        ))}
      </div>
      <p>
        {local ? 'Tap an answer' : 'Tap your answer'} to cross it out if it doesn’t fit. Tap again to restore
        it.
      </p>
      {s.rows.map((row, i) => (
        <div key={row} className="crReview">
          <strong>{row}</strong>
          <div>
            {[0, 1].map((player) => {
              const { value, label } = rushResult(s, player, i);
              const word = s.sheets[player].words[i];
              const can = (local || seat === player) && !wordStatus(s.sheets[player], i, s.letter);
              const removed = s.removed[player][i];
              return (
                <button
                  type="button"
                  key={player}
                  className={value ? 'crScored' : removed ? 'crRemoved' : ''}
                  disabled={busy || !can}
                  title={can ? (removed ? 'Restore answer' : 'Cross out answer') : undefined}
                  aria-label={
                    room.players[player].name +
                    ', ' +
                    (word || 'blank') +
                    ', ' +
                    label +
                    (can ? (removed ? ', restore' : ', cross out') : '')
                  }
                  onClick={() =>
                    send({
                      type: 'rush',
                      action: 'correct',
                      row: i,
                      player,
                      remove: !removed,
                      round: m.round,
                    })
                  }
                >
                  <b>{word.trim() || '—'}</b>
                  <small>
                    {removed ? (
                      <Undo2 size={14} />
                    ) : s.sheets[player].star === i ? (
                      <Star size={14} fill="#ffc437" />
                    ) : null}
                    {label}
                  </small>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <NextStep {...ctx} />
    </div>
  );
}
function Results({ room, m }: Context) {
  const s = m.rush!;
  return (
    <div className="crEnd">
      <Trophy color="#9b5f0d" fill="#ffd349" size={42} />
      <h2>{m.winner < 0 ? 'It’s a tie!' : room.players[m.winner].name + ' wins!'}</h2>
      <p>
        {room.players[0].name} {m.points[0]} – {m.points[1]} {room.players[1].name}
      </p>
      {s.log.map((round) => (
        <details key={round.letter}>
          <summary>
            Letter {round.letter} · {round.points.join(' – ')}
          </summary>
          {round.rows.map((row, i) => (
            <div key={i}>
              <strong>{row}</strong>
              {round.sheets.map((a, p) => (
                <span key={p}>
                  {a.words[i] || '—'} <b>{rushResult(round, p, i).label}</b>
                </span>
              ))}
            </div>
          ))}
        </details>
      ))}
    </div>
  );
}
export function RushGame(ctx: Context) {
  const { m } = ctx;
  if (m.finished) return <Results {...ctx} />;
  if (m.revealed) return <Reveal {...ctx} />;
  return m.rush!.end ? <Entry {...ctx} /> : <GetReady {...ctx} />;
}
