'use client';
import { useState } from 'react';
import {
  Check,
  Dices,
  Heart,
  Mail,
  MailOpen,
  MessageCircle,
  RotateCcw,
  ShoppingBasket,
  Sparkles,
  Trophy,
  Undo2,
  Zap,
} from 'lucide-react';
import { picnicFoods } from '@/lib/party';
import { info } from '@/lib/games';
import type { Context } from './play';
import { Avatar, PixelStars } from './bits';
import { Turn, NextStep, Result, Locked, CopyResult, Scoreboard } from './expanded';
import { PixelPals } from './pixels';
import { DiceDash, StarConnect } from './duo';

export function PartyScore({ m, room }: Context) {
  const { rounds } = info(m.id);
  if (m.dice)
    return (
      <span className="headMini" aria-label={m.dice.rolls + ' rolls'}>
        <Dices size={18} />
        {m.dice.rolls}
      </span>
    );
  if (m.diceRun && m.revealed && !m.finished)
    return (
      <span className="headMini">
        <Dices size={18} />
        Shared roll
      </span>
    );
  if (m.id === 'bluff' || m.diceRun)
    return (
      <span
        className="headMini headDuel"
        aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
      >
        <Avatar size={24} index={room.players[0].avatar} />
        <b>
          {m.points[0]} – {m.points[1]}
        </b>
        <Avatar size={24} index={room.players[1].avatar} />
      </span>
    );
  if (m.picnic)
    return (
      <span className="headMini lifeBar" aria-label={m.picnic.lives + ' hearts left'}>
        {[0, 1, 2].map((i) => (
          <Heart
            key={i}
            size={17}
            color={i < m.picnic!.lives ? '#e74c82' : '#c9c5d9'}
            fill={i < m.picnic!.lives ? '#ff709b' : 'none'}
          />
        ))}
      </span>
    );
  if (m.sky)
    return (
      <span className="headMini">
        <RotateCcw size={16} />
        {m.sky.turns}
      </span>
    );
  const count = m.id === 'notes' ? m.history.length / 3 : m.id === 'pixel' ? m.history.length : m.score;
  return (
    <span className="headMini">
      {m.id === 'notes' ? <Mail size={17} /> : <Heart size={16} fill="#fa628d" stroke="#fa628d" />}
      {count} / {rounds * (m.id === 'rank' ? 4 : 1)}
    </span>
  );
}

export function PartyGame(ctx: Context) {
  switch (ctx.m.id) {
    case 'dice':
      return <DiceDash key={ctx.m.key + '-' + ctx.m.round + '-' + ctx.seat} {...ctx} />;
    case 'stars':
      return <StarConnect {...ctx} />;
    case 'pixel':
      return <PixelPals {...ctx} />;
    case 'rank':
      return <Faves {...ctx} />;
    case 'dare':
      return <Dare {...ctx} />;
    case 'picnic':
      return <Picnic {...ctx} />;
    case 'bluff':
      return <Bluff {...ctx} />;
    case 'notes':
      return <Notes {...ctx} />;
  }
}

function Faves(ctx: Context) {
  const { room, seat, m, busy, send } = ctx;
  const [order, set] = useState('');
  const person = room.players[m.turn].name;
  if (m.finished)
    return (
      <div className="endScene">
        <Trophy size={48} color="#bc7623" fill="#ffd459" />
        <h2>
          {m.score === 24
            ? 'You read each other perfectly!'
            : m.score >= 12
              ? 'You know each other well!'
              : 'A few surprises!'}
        </h2>
        <p>
          You got <b>{m.score} of 24</b> positions right together.
        </p>
      </div>
    );
  if (m.revealed) {
    const matches = m.answers[0]!.split('').map((x, i) => x === m.answers[1]![i]);
    const count = matches.filter(Boolean).length;
    return (
      <Result ctx={ctx} title={count === 4 ? 'A perfect four!' : count + ' of 4 in the right spot'}>
        <p className="stage">{m.prompt}</p>
        <div className="rankCompare">
          {[m.turn, 1 - m.turn].map((i) => (
            <section key={i}>
              <b>
                {room.players[i].name} · {i === m.turn ? 'Picks' : 'Guesses'}
              </b>
              <ol>
                {m.answers[i]!.split('').map((v, k) => (
                  <li key={v} className={matches[k] ? 'aligned' : ''}>
                    <span>{k + 1}</span>
                    {m.options[+v]}
                    {matches[k] && <Check size={16} aria-label="Matched" />}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </Result>
    );
  }
  if (m.answers[seat] !== null)
    return <Locked ctx={ctx}>List locked! Waiting for {room.players[1 - seat].name}…</Locked>;
  return (
    <>
      <Turn ctx={ctx}>{seat === m.turn ? 'Your ranking' : 'Guess ' + person + '’s ranking'}</Turn>
      <h2 className="question">{m.prompt}</h2>
      <p>Tap from {seat === m.turn ? 'your' : person + '’s'} favourite to least favourite.</p>
      <div className="rankList">
        {m.options.map((label, i) => {
          const v = String(i),
            k = order.indexOf(v);
          return (
            <button
              key={label}
              disabled={busy}
              aria-pressed={k >= 0}
              onClick={() => set(k < 0 ? order + v : order.replace(v, ''))}
            >
              <span>{k < 0 ? '–' : k + 1}</span>
              {label}
              {k >= 0 && <Check size={19} />}
            </button>
          );
        })}
      </div>
      <div className="partyActions">
        <button className="btn pale" disabled={busy || !order} onClick={() => set(order.slice(0, -1))}>
          <Undo2 size={17} />
          Undo
        </button>
        <button
          className="btn purple"
          disabled={busy || order.length !== 4}
          onClick={() => send({ type: 'answer', answer: order })}
        >
          Lock in {order.length}/4
        </button>
      </div>
    </>
  );
}
function Dare(ctx: Context) {
  const { room, seat, m, busy, send } = ctx,
    d = m.dare!,
    name = room.players[m.turn].name;
  const [reply, type] = useState('');
  if (m.finished)
    return (
      <div className="endScene">
        <Sparkles size={48} color="#8042d5" />
        <h2>
          That’s a wrap!
          <PixelStars />
        </h2>
        <p>You took on {m.score} of 6 prompts together.</p>
      </div>
    );
  const tag = d.kind === 'dare' ? 'Dare' : 'Truth';
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={d.passed ? 'Round skipped' : name + (d.kind === 'dare' ? ' did the dare!' : ' answered!')}
      >
        {!d.passed && (
          <div className="darePrompt">
            <b>{tag}</b>
            <p>{m.prompt}</p>
            {d.reply && <blockquote>{d.reply}</blockquote>}
          </div>
        )}
      </Result>
    );
  const actor = seat === m.turn;
  if (!actor && !d.kind) return <Locked ctx={ctx}>{name} is picking truth or dare…</Locked>;
  const pass = (
    <button className="textButton skipDare" disabled={busy} onClick={() => send({ type: 'pass' })}>
      Pass this turn
    </button>
  );
  const choose = (kind: 'truth' | 'dare') => {
    type('');
    send({ type: 'choose', kind });
  };
  if (!d.kind)
    return (
      <>
        <Turn ctx={ctx} i={m.turn}>
          Your turn
        </Turn>
        <h2 className="question">What’s it going to be?</h2>
        <div className="darePick">
          <button disabled={busy} onClick={() => choose('truth')}>
            <MessageCircle fill="#b1e7ff" size={45} />
            Truth
          </button>
          <button disabled={busy} onClick={() => choose('dare')}>
            <Zap size={45} fill="#ffcc58" />
            Dare
          </button>
        </div>
        {pass}
      </>
    );
  return (
    <>
      <Turn ctx={ctx} i={m.turn}>
        {tag}
      </Turn>
      <h2 className="question">{m.prompt}</h2>
      {!actor ? (
        <p role="status">{name} is taking their turn. Cheer them on!</p>
      ) : (
        <>
          <p>{d.kind === 'truth' ? 'Answer out loud or write it here.' : 'Do your dare, then tap Done.'}</p>
          {d.kind === 'truth' && (
            <textarea
              aria-label="Your answer"
              placeholder="Type an answer if you like…"
              maxLength={240}
              value={reply}
              disabled={busy}
              onChange={(e) => type(e.target.value)}
            />
          )}
          <div className="partyActions">
            <button className="btn pale" disabled={busy} onClick={() => choose(d.kind || 'truth')}>
              <RotateCcw size={17} />
              Swap prompt
            </button>
            <button className="btn purple" disabled={busy} onClick={() => send({ type: 'done', reply })}>
              <Check size={18} />
              {reply.trim() ? 'Reveal' : 'Done'}
            </button>
          </div>
          <div className="partyActions minor">
            <button
              className="textButton"
              disabled={busy}
              onClick={() => choose(d.kind === 'dare' ? 'truth' : 'dare')}
            >
              Switch to {d.kind === 'dare' ? 'truth' : 'dare'}
            </button>
            {pass}
          </div>
        </>
      )}
    </>
  );
}

function Notes(ctx: Context) {
  const { room, seat, m, busy, send } = ctx;
  const [note, edit] = useState('');
  const pages = Array.from({ length: m.history.length / 3 }, (_, i) => m.history.slice(i * 3, i * 3 + 3));
  const page = (parts: string[]) => (
    <article className="notePage" key={parts[0]}>
      <h3>{parts[0]}</h3>
      {room.players.map((p, i) => (
        <div key={i}>
          <Avatar index={p.avatar} size={34} />
          <p>
            <b>{p.name}</b>
            {parts[i + 1]}
          </p>
        </div>
      ))}
    </article>
  );
  if (m.finished) {
    const all = pages
      .map((parts) => [parts[0], ...room.players.map((p, i) => p.name + ' — ' + parts[i + 1])].join('\n'))
      .join('\n\n');
    return (
      <div className="endScene">
        <MailOpen size={41} color="#e4457e" fill="#ffe4f0" />
        <h2>
          Our love notes
          <PixelStars />
        </h2>
        <CopyResult text={all} label="Copy all notes" />
        <div className="notebook">{pages.map(page)}</div>
        <p>Save the collection to revisit it after your date.</p>
      </div>
    );
  }
  if (m.revealed)
    return (
      <div className="noteReveal">
        <MailOpen size={37} color="#de3b74" fill="#ffe4ef" />
        {page(pages.at(-1)!)}
        <NextStep {...ctx} />
      </div>
    );
  if (m.answers[seat] !== null)
    return <Locked ctx={ctx}>Note sealed! Waiting for {room.players[1 - seat].name}…</Locked>;
  return (
    <>
      <Turn ctx={ctx}>Finish the sentence</Turn>
      <h2 className="question">{m.prompt}</h2>
      <textarea
        aria-label="Your love note"
        autoComplete="off"
        placeholder={'A little note for ' + room.players[1 - seat].name + '…'}
        maxLength={240}
        value={note}
        onChange={(e) => edit(e.target.value)}
        disabled={busy}
      />
      <button
        className="btn purple"
        disabled={busy || !note.trim()}
        onClick={() => send({ type: 'answer', answer: note })}
      >
        <Mail size={18} />
        Seal my note
      </button>
      <p className="hint">Both notes open together.</p>
    </>
  );
}

function Gift({ i, open, heart }: { i: number; open: boolean; heart: boolean }) {
  const dark = i ? '#6542bd' : '#bc3266',
    light = i ? '#ba9bff' : '#ff9eb9',
    base = i ? '#9570e6' : '#f36a99';
  return (
    <svg viewBox="0 0 80 72" width="100" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#33235318" d="M7 60h66v6H7z" />
      <g stroke="#392752" strokeWidth="3" strokeLinejoin="round">
        <path fill={base} d="M12 31h56v32H12z" />
        <path fill={light} stroke="none" d="M14 33h39v25H14z" />
        <path fill={dark} stroke="none" d="M14 33h52v5H14z" />
        <path fill="#ffe183" d="M33 34h14v29H33z" />
        {!open && (
          <>
            <path fill="#ffd567" d="M39 24L24 21l-6-7 5-6h8l9 11 9-11h8l5 6-6 7-15 3z" />
            <path fill={light} d="M8 22h64v12H8z" />
            <path fill="#ffe183" d="M32 22h16v12H32z" />
          </>
        )}
        {open && (
          <>
            <path fill={dark} d="M12 32l10-9h36l10 9z" />
            {heart ? (
              <path fill="#ff457e" d="M40 34L23 18V9h4V5h9v4h8V5h9v4h4v9z" />
            ) : (
              <path fill="#ddd2ff" d="M35 22h10v4H35z" />
            )}
          </>
        )}
      </g>
    </svg>
  );
}
function Bluff(ctx: Context) {
  const { room, m, seat, busy, send } = ctx;
  const [claim, pick] = useState(''),
    [message, write] = useState('');
  const hiding = m.turn === seat,
    hider = room.players[m.turn].name,
    guessing = room.players[1 - m.turn].name;
  const box = (v: string) => (v === '0' ? 'pink' : 'purple');
  const choices = ['Pink', 'Purple'].map((label, i) => {
    const value = String(i),
      open = m.revealed || hiding,
      prize = m.target === value;
    const gift = (
      <>
        <Gift i={i} open={open} heart={prize} />
        <strong>{label}</strong>
        {open && <small>{prize ? 'Heart' : 'Empty'}</small>}
      </>
    );
    if (m.revealed)
      return (
        <div key={i} className={m.answers[1 - m.turn] === value ? 'chosen' : ''}>
          {gift}
        </div>
      );
    return (
      <button
        key={i}
        aria-label={(hiding ? 'Claim ' : 'Open ') + label + ' box'}
        aria-pressed={hiding ? claim === value : undefined}
        disabled={busy}
        onClick={() => (hiding ? pick(value) : send({ type: 'answer', answer: value }))}
      >
        {gift}
      </button>
    );
  });
  if (m.finished)
    return (
      <div className="endScene">
        <Trophy size={47} color="#b6780b" fill="#ffd459" />
        <h2>
          {m.points[0] === m.points[1]
            ? 'An even match!'
            : room.players[Number(m.points[1] > m.points[0])].name + ' wins!'}
        </h2>
        <Scoreboard ctx={ctx} />
      </div>
    );
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={m.correct ? guessing + ' found the heart!' : hider + ' fooled ' + guessing + '!'}
      >
        <p>
          {hider} {m.clue === m.target ? 'told the truth' : 'bluffed'}. {guessing} picked{' '}
          {box(m.answers[1 - m.turn]!)}.
        </p>
        <div className="giftPair">{choices}</div>
      </Result>
    );
  if (hiding && m.clue) return <Locked ctx={ctx}>Waiting for {guessing} to pick a box…</Locked>;
  if (!hiding && !m.clue) return <Locked ctx={ctx}>{hider} is preparing a clue…</Locked>;
  return (
    <>
      <Turn ctx={ctx}>{hiding ? 'Tell the truth or bluff' : 'Find the heart'}</Turn>
      <h2 className="question">
        {hiding ? 'Which box will you tell them to pick?' : hider + ' says “Pick ' + box(m.clue) + '!”'}
      </h2>
      {!hiding && m.prompt && <blockquote>{m.prompt}</blockquote>}
      <div className="giftPair">{choices}</div>
      {hiding ? (
        <>
          <p className="claimLabel" role="status">
            {claim
              ? 'You’ll ' +
                (claim === m.target ? 'tell the truth' : 'bluff') +
                ' and say “Pick ' +
                box(claim) +
                '!”'
              : 'Only you can see the heart. Choose your claim.'}
          </p>
          <textarea
            rows={1}
            aria-label="Your pitch"
            maxLength={120}
            value={message}
            onChange={(e) => write(e.target.value)}
            placeholder="Add a pitch (optional)…"
          />
          <button
            disabled={busy || !claim}
            className="btn purple"
            onClick={() => send({ type: 'clue', items: [claim, message] })}
          >
            Send my claim
          </button>
        </>
      ) : (
        <p>Trust them or call their bluff. Tap a box to open it.</p>
      )}
    </>
  );
}

function Snacks({ items, total, errors }: { items: number[]; total: number; errors?: number[] }) {
  return (
    <ol className="snacks">
      {Array.from({ length: total }, (_, i) => {
        const food = picnicFoods[items[i]];
        return (
          <li
            key={i}
            aria-label={food?.[1] || 'Empty slot ' + (i + 1)}
            className={errors && errors[i] !== items[i] ? 'miss' : food ? 'packed' : ''}
          >
            {food?.[0] ?? i + 1}
          </li>
        );
      })}
    </ol>
  );
}
function Picnic(ctx: Context) {
  const { m, seat, room, busy, send } = ctx,
    p = m.picnic!;
  const [draft, set] = useState<number[]>([]);
  const total = 3 + m.round,
    phase = p.phase;
  if (m.finished)
    return (
      <div className="endScene">
        <ShoppingBasket size={48} stroke="#9c622e" fill="#ffde94" />
        <h2>{m.correct ? 'Picnic complete!' : 'Out of hearts!'}</h2>
        <p>You packed {m.score} of 8 snacks in order together.</p>
        <b>The final basket</b>
        <Snacks items={p.items} total={total} />
        {!m.correct && (
          <>
            <b>Your last try</b>
            <Snacks items={p.guess} total={total} errors={p.items} />
          </>
        )}
      </div>
    );
  if (m.turn !== seat)
    return (
      <Locked ctx={ctx}>
        {room.players[m.turn].name} is {phase === 'add' ? 'adding a snack' : 'packing the basket'}…
      </Locked>
    );
  const repeating = phase === 'repeat',
    adding = phase === 'add';
  return (
    <>
      <Turn ctx={ctx}>{adding ? 'Perfect order!' : 'Your turn'}</Turn>
      <h2 className="question">
        {adding
          ? 'Add a snack for ' + room.players[1 - seat].name
          : repeating
            ? 'Pack them in order'
            : phase === 'review'
              ? 'So close! Try again'
              : 'Remember these snacks'}
      </h2>
      {phase === 'review' && (
        <>
          <p>Your picks</p>
          <Snacks items={p.guess} total={total} errors={p.items} />
          <p>The correct order</p>
        </>
      )}
      <Snacks items={repeating ? draft : p.items} total={total} />
      {phase === 'study' || phase === 'review' ? (
        <>
          <p>Read from left to right. You’ll need the exact order.</p>
          <button
            className="btn purple hideSnacks"
            disabled={busy}
            onClick={() => {
              set([]);
              send({ type: 'hide' });
            }}
          >
            Hide the snacks
          </button>
        </>
      ) : (
        <>
          <div className="pantry">
            {picnicFoods.map(([food, name], i) => (
              <button
                key={i}
                aria-label={name}
                title={name}
                disabled={busy || (!adding && draft.length === total)}
                onClick={() => (adding ? send({ type: 'add', item: i }) : set([...draft, i]))}
              >
                {food}
              </button>
            ))}
          </div>
          {adding ? (
            <p>Tap any snack to pass the basket. Repeats are allowed.</p>
          ) : (
            <div className="partyActions">
              <button
                className="btn pale"
                disabled={busy || !draft.length}
                onClick={() => set(draft.slice(0, -1))}
              >
                <Undo2 size={16} />
                Undo
              </button>
              <button
                className="btn purple"
                disabled={busy || draft.length !== total}
                onClick={() => send({ type: 'pack', items: draft })}
              >
                Check basket
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
