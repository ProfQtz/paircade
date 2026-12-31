'use client';
import { roundCount } from '@/lib/length';
import { useState } from 'react';
import {
  Check,
  Clapperboard,
  Coins,
  Flag,
  Heart,
  LockKeyhole,
  MessageCircle,
  Send,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { flagNames, readPair, blockedClue, bidCards } from '@/lib/arcade';
import { info } from '@/lib/games';
import { Avatar, PixelStars } from './bits';
import { NextStep, Turn, Scoreboard, Locked, CopyResult, Result } from './expanded';
import type { Context } from './play';
import { ColourCrush } from './paint';
import { Curling } from './rink';
import { Sundae } from './scoop';

export function ArcadeScore({ m, room }: Context) {
  const n = roundCount(m, info(m.id).rounds);
  if (m.id === 'curl' || m.id === 'tides')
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
  if (m.tower)
    return (
      <span className="headMini lifeBar" aria-label={m.tower.lives + ' lives left'}>
        {[0, 1, 2].map((x) => (
          <Heart
            size={17}
            key={x}
            fill={x < m.tower!.lives ? '#ff6898' : 'none'}
            color={x < m.tower!.lives ? '#e5477e' : '#c4bdda'}
          />
        ))}
      </span>
    );
  const count = m.history.length / 3;
  if (m.id === 'colour')
    return (
      <span className="headMini">
        <Heart size={16} fill="#ff6898" stroke="#ff6898" />
        {count ? Math.round(m.score / count) + '%' : '–'}
      </span>
    );
  return (
    <span className="headMini">
      {m.id === 'movie' ? (
        <Clapperboard size={17} />
      ) : m.id === 'show' ? (
        <MessageCircle size={17} />
      ) : (
        <Heart size={16} fill="#ff6898" stroke="#ff6898" />
      )}
      {m.id === 'movie' || m.id === 'show' ? count : m.score} / {m.id === 'forbidden' ? n * 3 : n}
    </span>
  );
}

export function ArcadeGame(ctx: Context) {
  const { m, room, seat } = ctx;
  if (m.id === 'curl') return <Curling {...ctx} />;
  if (m.id === 'scoop') return <Sundae {...ctx} />;
  if (m.id === 'colour') return <ColourCrush {...ctx} />;
  if (m.id === 'forbidden') return <Forbidden key={m.tries?.length} {...ctx} />;
  if (m.id === 'tides') return <Treasure {...ctx} />;
  if (m.finished) return <Recap {...ctx} />;
  if (!m.revealed && m.answers[seat] !== null)
    return <Locked ctx={ctx}>Locked in! Waiting for {room.players[1 - seat].name}…</Locked>;
  if (m.id === 'movie') return <Movie {...ctx} />;
  return <Conversations {...ctx} />;
}

function FlagMark({ value }: { value: string }) {
  return (
    <span className={'flagMark flag' + flagNames.indexOf(value)}>
      <Flag size={19} fill="currentColor" />
      {value}
    </span>
  );
}
function Conversations(ctx: Context) {
  const { m, seat, send, busy, room } = ctx,
    voting = m.id === 'flags';
  const [a, pick] = useState(''),
    [b, note] = useState('');
  const onCall = m.quick && m.id === 'show';
  const [typing, setTyping] = useState(false);
  const [hint, setHint] = useState('');
  const reveals =
    onCall && m.revealed
      ? m.answers.map((raw) => readPair(raw!)).filter(([item]) => item === 'Show on call')
      : [];
  const hasHints = reveals.some(([, tag]) => tag);
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={
          voting
            ? m.correct
              ? 'Same verdict!'
              : 'Let’s hear both sides'
            : hasHints
              ? 'Guess before you show!'
              : reveals.length
                ? 'Show each other!'
                : 'Here’s what we found'
        }
      >
        <p className="stage">{m.prompt}</p>
        <div className="sharedTakes">
          {room.players.map((p, i) => {
            const [value, caption] = readPair(m.answers[i]!);
            return (
              <article key={i}>
                <Turn ctx={ctx} i={i} />
                {onCall && value === 'Show on call' ? (
                  <h3>{caption || 'Ready to show'}</h3>
                ) : (
                  <>
                    {voting ? <FlagMark value={value} /> : <h3>{value}</h3>}
                    {caption && <p>{caption}</p>}
                  </>
                )}
              </article>
            );
          })}
        </div>
        {hasHints && <p className="showGuess">Take a guess out loud, then show your objects.</p>}
        {!voting && <p className="showQuestion">{m.clue}</p>}
      </Result>
    );
  return (
    <form
      className="arcEditor"
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && a.trim()) send({ type: 'answer', answer: JSON.stringify([a, b]) });
      }}
    >
      <Turn ctx={ctx}>{voting ? 'Your verdict' : 'Find something'}</Turn>
      <h2 className="question">{m.prompt}</h2>
      {voting ? (
        <div className="flagChoices" role="group" aria-label="Your verdict">
          {flagNames.map((label, i) => (
            <button
              key={label}
              className={'flag' + i}
              type="button"
              disabled={busy}
              aria-pressed={label === a}
              onClick={() => pick(label)}
            >
              <Flag size={34} fill="currentColor" />
              <strong>{label}</strong>
              <span>{['Deal-breaker', 'Just a quirk', 'A keeper'][i]}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          {onCall ? (
            <div className="showChoice">
              <p>Find something nearby. Keep it out of sight until you’re both ready.</p>
              {!typing && (
                <>
                  <div className="objectHints" role="group" aria-label="Give a hint">
                    <strong>Can they guess it? Add a hint</strong>
                    <div>
                      {['Tiny', 'Soft', 'Shiny', 'Practical', 'Sentimental', 'Ridiculous'].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          aria-pressed={tag === hint}
                          disabled={busy}
                          onClick={() => setHint(tag === hint ? '' : tag)}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    className="btn purple wide"
                    type="button"
                    disabled={busy}
                    onClick={() => send({ type: 'answer', answer: JSON.stringify(['Show on call', hint]) })}
                  >
                    <Check size={18} /> I’m ready to show it
                  </button>
                </>
              )}
              <button className="textButton" type="button" disabled={busy} onClick={() => setTyping(!typing)}>
                {typing ? 'Show it on our call' : 'Write it instead'}
              </button>
            </div>
          ) : (
            <p>
              Pick something nearby or tell a story from memory. Show it on your call when both picks open.
            </p>
          )}
          {(!onCall || typing) && (
            <label>
              What did you find?
              <input
                autoComplete="off"
                maxLength={64}
                value={a}
                onChange={(e) => pick(e.target.value)}
                placeholder="My pick…"
                disabled={busy}
              />
            </label>
          )}
        </>
      )}
      {(!onCall || typing) && (
        <>
          <label>
            {voting ? 'Why this flag?' : 'What’s the story?'} <span>(optional)</span>
            <input
              value={b}
              autoComplete="off"
              disabled={busy}
              maxLength={voting ? 120 : 160}
              placeholder={voting ? 'Make your case…' : 'Add a little detail…'}
              onChange={(e) => note(e.target.value)}
            />
          </label>
          <button className="btn purple" disabled={busy || !a.trim()}>
            <LockKeyhole size={17} />
            {voting ? 'Lock in vote' : 'Lock in my find'}
          </button>
        </>
      )}
    </form>
  );
}
function MovieCard({ film }: { film: string[] }) {
  return (
    <article className="filmTicket">
      <div>
        <Clapperboard size={19} />
        {film[1]}
      </div>
      <h3>{film[0]}</h3>
      <p>{film[2]}</p>
    </article>
  );
}
function Movie(ctx: Context) {
  const { m, seat, send, busy } = ctx;
  const [answers, edit] = useState(['', '']);
  const ready = answers.every((x) => x.trim());
  if (m.revealed)
    return (
      <div className="filmReveal">
        <MovieCard film={m.history.slice(-3)} />
        <p>Read the trailer in your best cinema voice.</p>
        <NextStep {...ctx} />
      </div>
    );
  const start = seat === m.turn ? 0 : 2;
  return (
    <form
      className="arcEditor"
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && ready) send({ type: 'answer', answer: JSON.stringify(answers) });
      }}
    >
      <Turn ctx={ctx}>Your two details</Turn>
      <div className="genre">
        <Clapperboard size={32} />
        <h2>{m.prompt}</h2>
      </div>
      <p>Your partner has two different prompts. Keep yours a surprise until the trailer plays out.</p>
      {m.options.slice(start, start + 2).map((cue, i) => (
        <label key={i}>
          {cue}
          <input
            autoComplete="off"
            value={answers[i]}
            disabled={busy}
            placeholder="A short phrase…"
            maxLength={60}
            onChange={(e) => edit(answers.map((s, j) => (i === j ? e.target.value : s)))}
          />
        </label>
      ))}
      <button className="btn purple" disabled={busy || !ready}>
        <Sparkles size={17} />
        Lock in details
      </button>
    </form>
  );
}
function Recap({ m, room }: Context) {
  const cards = Array.from({ length: m.history.length / 3 }, (_, i) => m.history.slice(i * 3, i * 3 + 3));
  if (m.id === 'movie')
    return (
      <div className="endScene">
        <h2>
          Our trilogy
          <PixelStars />
        </h2>
        <CopyResult
          text={cards.map(([title, genre, plot]) => title + ' (' + genre + ')\n' + plot).join('\n\n')}
          label="Copy our trailers"
        />
        {cards.map((film, i) => (
          <MovieCard key={i} film={film} />
        ))}
      </div>
    );
  const vote = m.id === 'flags',
    mixed = cards.filter(([, a, b]) => a !== b);
  return (
    <div className="endScene">
      <h2>
        {vote
          ? m.score === 8
            ? 'A clean sweep!'
            : m.score + ' of 8 votes matched'
          : 'Our little collection'}
        <PixelStars />
      </h2>
      {vote && (
        <p>
          {mixed.length ? 'Your split decisions, ready to debate.' : 'You voted the same way on every habit.'}
        </p>
      )}
      <div className="takeRecap">
        {cards.map(([title, a, b], i) =>
          vote && mixed.length && a === b ? null : (
            <article key={i}>
              <h3>{title}</h3>
              <div>
                {[a, b].map((choice, j) => (
                  <div key={j}>
                    <b>{room.players[j].name}</b>
                    {vote ? <FlagMark value={choice} /> : <strong>{choice}</strong>}
                    {m.captions?.[i]?.[j] && <p>{m.captions[i][j]}</p>}
                  </div>
                ))}
              </div>
            </article>
          ),
        )}
      </div>
    </div>
  );
}

function Forbidden(ctx: Context) {
  const { m, seat, room, busy, send } = ctx;
  const [text, edit] = useState('');
  const tries = m.tries!,
    describing = seat === m.turn,
    other = room.players[1 - seat].name;
  const blocked = describing && blockedClue(text, m.target, m.options);
  if (m.finished) {
    const rows = Array.from({ length: m.history.length / 3 }, (_, i) => m.history.slice(i * 3, i * 3 + 3));
    return (
      <div className="endScene">
        <h2>
          You found {rows.filter((a) => a[2] !== '0').length} of 6 words
          <PixelStars />
        </h2>
        <p>Together you scored {m.score} of 18 points.</p>
        <ul className="wordRecap">
          {rows.map(([word, clue, points], i) => (
            <li key={i}>
              <div>
                <b>{word}</b>
                <p>{clue}</p>
              </div>
              <strong>+{points}</strong>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={
          m.correct ? ['', 'First try!', 'Two guesses!', 'Just in time!'][tries.length] : 'The word was…'
        }
      >
        <div className="wordAnswer">
          <h3>{m.target}</h3>
          <b>{m.correct ? '+' + (4 - tries.length) + ' together' : 'No points this time'}</b>
        </div>
        <p>“{m.clue}”</p>
        <p className="guessTrail">{tries.length ? tries.join(' · ') : 'Passed'}</p>
      </Result>
    );
  if (!m.clue) {
    if (!describing) return <Locked ctx={ctx}>{other} is writing a clue…</Locked>;
    return (
      <form
        className="arcEditor"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy && text.trim() && !blocked) send({ type: 'clue', items: [text] });
        }}
      >
        <Turn ctx={ctx}>Describe this secret word</Turn>
        <h2 className="secretWord">{m.target}</h2>
        <p>Avoid the answer, its other names and these words.</p>
        <div className="banList">
          {m.options.map((word) => (
            <span key={word}>
              <X size={16} />
              {word}
            </span>
          ))}
        </div>
        <label>
          My clue
          <input
            autoComplete="off"
            value={text}
            maxLength={120}
            disabled={busy}
            onChange={(e) => edit(e.target.value)}
            placeholder="It’s something you…"
          />
        </label>
        {blocked && (
          <p className="banWarning" role="alert">
            Find another way to say “{blocked}”.
          </p>
        )}
        <button className="btn purple" disabled={busy || !text.trim() || !!blocked}>
          <Send size={17} />
          Send clue
        </button>
      </form>
    );
  }
  if (describing)
    return (
      <Locked ctx={ctx}>
        {tries.length
          ? other + ' tried “' + tries.at(-1) + '”. ' + (3 - tries.length) + ' left!'
          : other + ' is guessing…'}
      </Locked>
    );
  return (
    <form
      key={tries.length}
      className="arcEditor"
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && text.trim()) send({ type: 'guess', word: text });
      }}
    >
      <Turn ctx={ctx}>Guess {other}’s word</Turn>
      <h2 className="question">“{m.clue}”</h2>
      {tries.length > 0 && (
        <>
          <p
            className="wordHint"
            aria-label={
              'Hint, ' + m.prompt.length + ' letters, starts with ' + m.prompt.slice(0, tries.length)
            }
          >
            {m.prompt}
          </p>
          <p role="status">Already tried {tries.join(', ')}</p>
        </>
      )}
      <label>
        {3 - tries.length} {tries.length === 2 ? 'guess' : 'guesses'} left
        <input
          autoComplete="off"
          key={tries.length}
          maxLength={40}
          placeholder="Your guess…"
          value={text}
          disabled={busy}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <div className="partyActions">
        <button type="button" className="btn pale" disabled={busy} onClick={() => send({ type: 'giveUp' })}>
          Pass
        </button>
        <button className="btn purple" disabled={busy || !text.trim() || tries.includes(text.trim())}>
          <Check size={18} />
          Guess
        </button>
      </div>
    </form>
  );
}

function Coin({ amount }: { amount: number }) {
  return (
    <div className="treasureCoin" aria-label={amount + ' coins'}>
      <span>{amount}</span>
    </div>
  );
}
function Treasure(ctx: Context) {
  const { m, seat, busy, send, room } = ctx,
    b = m.bids!;
  const [choice, select] = useState(0);
  const other = room.players[1 - seat].name;
  const a = Number(m.answers[0]),
    c = Number(m.answers[1]);
  if (m.finished) {
    const winner = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
    return (
      <div className="endScene">
        <Trophy size={50} color="#ad6916" fill="#ffd954" />
        <h2>{winner === -1 ? 'The treasure is shared!' : room.players[winner].name + ' wins!'}</h2>
        <Scoreboard ctx={ctx} active={winner} />
        <p>You sailed seven islands and collected 56 coins between you.</p>
      </div>
    );
  }
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={
          a === c
            ? b.carry
              ? 'A tie! The pot rolls over'
              : 'A tie! Split the pot'
            : room.players[a > c ? 0 : 1].name + ' takes ' + b.pot + ' coins!'
        }
      >
        <div className="bidReveal">
          {room.players.map((p, i) => (
            <div key={i}>
              <Turn ctx={ctx} i={i} />
              <b className={'crewCard ' + (a === c || [a, c][i] === Math.max(a, c) ? 'win' : '')}>
                {m.answers[i]}
              </b>
            </div>
          ))}
        </div>
        <p className="bidSummary">
          {a === c
            ? b.carry
              ? b.pot + ' coins carry to the next island.'
              : b.pot / 2 + ' coins each.'
            : 'Both crew cards are now out of play.'}
        </p>
      </Result>
    );
  const played = b.cards[seat],
    theirs = b.cards[1 - seat];
  if (m.answers[seat] !== null) return <Locked ctx={ctx}>Card played! Waiting for {other}…</Locked>;
  return (
    <>
      <Turn ctx={ctx}>Choose your crew</Turn>
      <section className="tideIsland">
        <Coin amount={b.pot} />
        <div>
          <h2>{m.prompt}</h2>
          <strong>
            <Coins size={19} />
            {b.pot} coins {b.carry > 0 && 'including ' + b.carry + ' carried'}
          </strong>
        </div>
      </section>
      <p>Highest card wins. Each card can only be used once.</p>
      <div className="crewHand" role="group" aria-label="Your available cards">
        {bidCards.map((x) => (
          <button
            key={x}
            className="crewCard"
            disabled={busy || played.includes(x)}
            aria-label={'Crew card ' + x}
            aria-pressed={x === choice}
            onClick={() => select(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <p className="crewRival">
        {other} has {bidCards.filter((x) => !theirs.includes(x)).join(' · ')} left
      </p>
      <button
        className="btn purple"
        disabled={busy || !choice}
        onClick={() => send({ type: 'answer', answer: String(choice) })}
      >
        <LockKeyhole size={17} />
        {choice ? 'Play card ' + choice : 'Play a card'}
      </button>
    </>
  );
}
