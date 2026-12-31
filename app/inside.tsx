'use client';

import { useState } from 'react';
import { BookHeart, Check, Heart, Send, X } from 'lucide-react';
import { clueIssue, linkCount, stickers } from '@/lib/inside';
import type { Context } from './play';

export function InsideScore({ m }: Context) {
  return (
    <span className="headMini">
      <Heart size={16} fill="#ff6294" stroke="#ff6294" /> {m.score} / {m.quick ? 14 : 28}
    </span>
  );
}

function Album({ m, room }: Context) {
  const { book } = m.inside!;
  const perfect = book.filter((p) => p.gain > p.targets.length).length;
  const last = book.at(-1)!;
  return (
    <div className="ijAlbum h20">
      <BookHeart size={37} color="#d13571" />
      <h2>Our inside jokes</h2>
      <p>
        {perfect} perfect {perfect === 1 ? 'page' : 'pages'} · {m.score} {m.score === 1 ? 'heart' : 'hearts'}{' '}
        together
      </p>
      <p role="status">
        Last clue “{last.clue}” · {last.guesses.filter((i) => last.targets.includes(i)).length} of{' '}
        {last.targets.length} found
        <br />
        {room.players[1 - last.by].name} picked {last.guesses.map((id) => stickers[id].name).join(', ')}.
      </p>
      <ol>
        {book.map(({ clue, targets, guesses, gain, by }, i) => (
          <li key={i}>
            <header>
              <small>{room.players[by].name}</small>
              <b>
                +{gain}
                <Heart size={14} fill="currentColor" />
              </b>
            </header>
            <h3>“{clue}”</h3>
            <div>
              {targets.map((id) => (
                <span
                  key={id}
                  role="img"
                  className={guesses.includes(id) ? 'ijHit' : 'ijMiss'}
                  aria-label={stickers[id].name + (guesses.includes(id) ? ' found' : ' missed')}
                >
                  {stickers[id].symbol}
                  {guesses.includes(id) ? <Check size={14} /> : <X size={14} />}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Page(ctx: Context) {
  const { m, room, seat, busy, send } = ctx;
  const { cards, result, clue, targets, step, ready, book } = m.inside!;
  const [picks, select] = useState<number[]>([]);
  const [word, type] = useState('');
  const active = m.turn === seat;
  const count = linkCount(m.round);
  const error = !clue && word.trim() ? clueIssue(m.inside!, word) : '';
  const partner = room.players[1 - seat].name;
  const page = book.at(-1);
  const matches = result ? page!.guesses.filter((i) => targets.includes(i)).length : 0;
  const writer = clue ? 1 - m.turn : m.turn;
  const complete = picks.length === count;
  const canSend = active && !busy && !result && complete && (clue || (word.trim() && !error));
  function toggle(id: number) {
    if (picks.includes(id)) select(picks.filter((i) => i !== id));
    else if (!complete) select([...picks, id]);
  }
  return (
    <div className="ijPage h20">
      <header role="status">
        <div className="h20Pill">
          <BookHeart size={16} />
          {result
            ? '+' + page!.gain + (page!.gain === 1 ? ' heart' : ' hearts') + ' together'
            : room.players[writer].name + '’s clue'}
        </div>
        <h2>
          {clue
            ? '“' + clue + '”'
            : active
              ? 'Link ' + count + ' pictures'
              : partner + ' is picking pictures…'}
        </h2>
        <p>
          {result
            ? matches === count
              ? 'Perfect page! One bonus heart.'
              : matches + ' of ' + count + ' matched. The hearts show the original picks.'
            : !active
              ? clue
                ? partner + ' is guessing your link…'
                : 'Which ones remind you of each other?'
              : clue
                ? 'Which ' + count + ' did ' + partner + ' pick?'
                : 'Tap pictures that share a memory or a theme.'}
        </p>
      </header>
      <div className="ijGrid" role="group" aria-label="This page’s pictures">
        {cards.map((id) => {
          const item = stickers[id];
          const picked = active && !result ? picks.includes(id) : targets.includes(id);
          const guessed = result && page!.guesses.includes(id);
          const mark = result ? (guessed ? (picked ? 'ijHit' : 'ijMiss') : picked ? 'ijTarget' : '') : '';
          const label =
            mark === 'ijTarget' ? ' missed' : mark === 'ijHit' ? ' correct' : mark ? ' incorrect' : '';
          return (
            <button
              key={id}
              type="button"
              aria-pressed={picked}
              aria-label={item.name + label}
              className={mark}
              disabled={busy || result || !active || (!picked && complete)}
              onClick={() => toggle(id)}
            >
              <span aria-hidden>{item.symbol}</span>
              {item.name}
              {picked && <Heart size={15} fill="currentColor" />}
              {guessed && (picked ? <Check size={17} /> : <X size={17} />)}
            </button>
          );
        })}
      </div>
      {result ? (
        <div className="h20Controls">
          <p>{room.players[m.turn].name} writes the next clue.</p>
          <button
            className="btn purple wide"
            disabled={busy || ready === seat}
            onClick={() => send({ type: 'inside', action: 'next', step })}
          >
            {ready === seat ? 'Waiting for ' + partner + '…' : 'Next page'}
          </button>
        </div>
      ) : active ? (
        <form
          className="h20Controls"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSend)
              send(
                clue
                  ? { type: 'inside', action: 'guess', cards: picks, step }
                  : { type: 'inside', action: 'write', cards: picks, clue: word, step },
              );
          }}
        >
          {!clue && (
            <input
              aria-label="One-word clue"
              value={word}
              maxLength={30}
              autoComplete="off"
              placeholder="One word only, e.g. Paris"
              onChange={(e) => type(e.target.value)}
              aria-invalid={!!error}
            />
          )}
          {error && <p role="alert">{error}</p>}
          <button className="btn purple wide" disabled={!canSend}>
            {clue ? <Check size={18} /> : <Send size={17} />}
            {clue ? 'Lock in guesses' : 'Send clue'} · {picks.length}/{count}
          </button>
        </form>
      ) : null}
    </div>
  );
}

export function InsideGame(ctx: Context) {
  return ctx.m.finished ? <Album {...ctx} /> : <Page key={ctx.m.inside!.step} {...ctx} />;
}
