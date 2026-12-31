'use client';
import { roundCount } from '@/lib/length';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, Check, Copy, Delete, Heart, NotebookPen, Send, Sparkles, Trophy } from 'lucide-react';
import { info, type Match } from '@/lib/games';
import {
  storyIdeas,
  coordinate,
  gestures,
  hasWord,
  scaleGiveaway,
  scalePoints,
  throws,
  versus,
} from '@/lib/extras';
import { normalise } from '@/lib/common';
import { palette } from '@/lib/extra-decks';
import { dateDeck } from '@/lib/date-deck';
import { Avatar, PixelStars } from './bits';
import type { Context } from './play';

export function ExtraScore({ room, m }: Context) {
  if (versus(m.id))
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
  if (m.id === 'story')
    return (
      <span className="headMini">
        <BookOpen size={18} /> {m.history.length} / {roundCount(m)}
      </span>
    );
  return (
    <span className="headMini">
      <Heart size={16} fill="#fa628d" stroke="#fa628d" />
      {m.score} / {info(m.id).rounds * (m.id === 'scale' ? 3 : m.id === 'emoji' && m.quick ? 2 : 1)}
    </span>
  );
}

export function Turn({ ctx, i = ctx.seat, children }: { ctx: Context; i?: number; children?: ReactNode }) {
  const person = ctx.room.players[i];
  return (
    <div className="miniLead">
      <Avatar index={person.avatar} size={34} />
      {person.name}
      {children && <> · {children}</>}
    </div>
  );
}

export function CopyResult({ text, label }: { text: string; label: string }) {
  const [status, set] = useState('');
  return (
    <div className="copyResult">
      <button
        className="btn pale"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            set('copied');
          } catch {
            set('manual');
          }
        }}
      >
        {status === 'copied' ? <Check size={17} /> : <Copy size={17} />}
        {status === 'copied' ? 'Copied' : label}
      </button>
      {status === 'manual' && (
        <label>
          Copy the text below
          <textarea readOnly onFocus={(e) => e.currentTarget.select()} value={text} />
        </label>
      )}
    </div>
  );
}

const nextLabels: Partial<Record<Match['id'], string>> = {
  world: 'Next destination',
  words: 'Next race',
  domino: 'Next hand',
  sweep: 'Next board',
  balloon: 'Next phrase',
  eights: 'Next hand',
  sprint: 'Next sketch',
  dive: 'Next dive',
  signals: 'Next mission',
  arch: 'Next range',
  bingo: 'Next turn',
  speed: 'Next race',
  manor: 'Next case',
  comic: 'Next panel',
  clash: 'Next turn',
  pet: 'Next day',
  dig: 'Next site',
  trail: 'Next trail',
  auction: 'Next auction',
  putt: 'Next hole',
  cafe: 'Next shift',
  house: 'Next room',
  cup: 'Next event',
  express: 'Next chapter',
  island: 'Next day',
  quiz: 'Next question',
  date: 'Next pick',
};
export function NextStep({
  m,
  room,
  seat,
  send,
  busy,
}: Pick<Context, 'm' | 'room' | 'seat' | 'send' | 'busy'>) {
  const partner = room.players[1 - seat].name;
  if (m.ready === seat)
    return (
      <p className="readyText" role="status">
        Waiting for {partner} to continue…
      </p>
    );
  const end = m.round + 1 === roundCount(m, info(m.id).rounds);
  return (
    <>
      {m.ready === 1 - seat && (
        <p className="readyText" role="status">
          {partner} is ready to continue.
        </p>
      )}
      <button className="btn purple" disabled={busy} onClick={() => send({ type: 'next' })}>
        <Sparkles size={18} />
        {end
          ? m.id === 'date'
            ? 'See our date plan'
            : 'See results'
          : m.id === 'bingo' && m.round === 11
            ? 'Next card'
            : (nextLabels[m.id] ?? 'Next round')}
      </button>
    </>
  );
}
export function Result({ ctx, children, title }: { ctx: Context; children: ReactNode; title: string }) {
  return (
    <div className="roundResult">
      <h2 className="question" role="status">
        {title}
        <PixelStars />
      </h2>
      {children}
      <NextStep {...ctx} />
    </div>
  );
}
export function Scoreboard({ ctx, active = -1 }: { ctx: Context; active?: number }) {
  const { room, m } = ctx;
  return (
    <div className="rivals">
      {room.players.map((p, i) => (
        <div key={i} className={'rival side' + i + (active === i ? ' turn' : '')}>
          <i className="owner-dot" />
          <span>{p.name}</span>
          <b>{m.points[i]}</b>
        </div>
      ))}
    </div>
  );
}
function Finale(ctx: Context) {
  const { m, room } = ctx;
  if (m.id === 'date')
    return (
      <div className="endScene">
        <h2>
          Our date night
          <PixelStars />
        </h2>
        <p>
          You agreed on {m.score} of {dateDeck.length} picks.
        </p>
        <ol className="planList">
          {m.history.map((item, i) => (
            <li key={i}>
              <span aria-hidden="true">{['✨', '🍿', '🎨', '🎲', '🌙'][i]}</span>
              <div>
                <b>{dateDeck[i].title}</b>
                {item}
              </div>
            </li>
          ))}
        </ol>
        <CopyResult
          label="Copy date plan"
          text={['Our date night', ...m.history.map((item, i) => dateDeck[i].title + ' — ' + item)].join(
            '\n',
          )}
        />
      </div>
    );
  const duel = versus(m.id),
    champ = m.points[0] === m.points[1] ? -1 : Number(m.points[1] > m.points[0]);
  const best = m.id === 'scale' ? 18 : m.id === 'emoji' && m.quick ? 12 : 6;
  return (
    <div className="endScene" role="status">
      <Trophy size={48} fill="#ffd75a" color="#da8616" />
      <h2>
        {duel
          ? champ < 0
            ? 'It’s a draw!'
            : room.players[champ].name + ' wins!'
          : m.score === best
            ? 'Perfect match!'
            : 'What a pair!'}
        <PixelStars />
      </h2>
      {duel ? (
        <Scoreboard ctx={ctx} active={champ} />
      ) : (
        <p>
          {m.id === 'scale' || m.quick
            ? 'You scored ' + m.score + ' of ' + best + ' points together.'
            : 'You guessed ' + m.score + ' of 6 phrases together.'}
        </p>
      )}
    </div>
  );
}
export function Locked({ ctx, children }: { ctx: Context; children: ReactNode }) {
  const { room, seat } = ctx;
  return (
    <div className="locked" role="status">
      <Avatar size={58} index={room.players[1 - seat].avatar} />
      <h2>{children}</h2>
      <p>Both screens update automatically.</p>
    </div>
  );
}

export function ExpandedGame(ctx: Context) {
  const { m, seat, room } = ctx;
  if (m.id === 'story') return <Story {...ctx} />;
  if (m.id === 'dots') return <Boxes {...ctx} />;
  if (m.finished) return <Finale {...ctx} />;
  if (!m.revealed) {
    const partner = room.players[1 - seat].name;
    if (m.answers[seat] !== null) return <Locked ctx={ctx}>Locked in! Waiting for {partner}…</Locked>;
    if (['scale', 'truths', 'emoji'].includes(m.id)) {
      const writing = m.turn === seat;
      if (!writing && !m.clue)
        return (
          <Locked ctx={ctx}>
            {partner} {m.id === 'truths' ? 'is writing three statements…' : 'is making a clue…'}
          </Locked>
        );
      if (writing && m.clue) return <Locked ctx={ctx}>{partner} is guessing…</Locked>;
    }
  }
  switch (m.id) {
    case 'date':
      return <DateGame {...ctx} />;
    case 'hunt':
      return <Hunt key={m.hunt?.step} {...ctx} />;
    case 'rps':
      return <Hands {...ctx} />;
    case 'truths':
      return <Truths {...ctx} />;
    case 'scale':
      return <ScaleGame {...ctx} />;
    case 'emoji':
      return <Charades key={m.round} {...ctx} />;
    default:
      return null;
  }
}
function Options({ ctx }: { ctx: Context }) {
  return (
    <div className="choices">
      {ctx.m.options.map((choice) => (
        <button key={choice} disabled={ctx.busy} onClick={() => ctx.send({ type: 'answer', answer: choice })}>
          {choice}
        </button>
      ))}
    </div>
  );
}
function DateGame(ctx: Context) {
  const { room, m } = ctx;
  const vote = room.players[m.turn].name;
  if (m.revealed)
    return (
      <Result ctx={ctx} title={m.correct ? 'You both picked it!' : vote + ' gets this pick'}>
        <p className="stage">{dateDeck[m.round].title}</p>
        <div className="datePick">
          <Heart fill="#fd729d" color="#fd729d" />
          {m.history.at(-1)}
        </div>
        {!m.correct && (
          <p className="otherPick">
            {room.players[1 - m.turn].name} picked “{m.answers[1 - m.turn]}”.
          </p>
        )}
      </Result>
    );
  return (
    <>
      <Turn ctx={ctx}>{dateDeck[m.round].title}</Turn>
      <h2 className="question">{m.prompt}</h2>
      <Options ctx={ctx} />
      <p className="hint">{vote} has the deciding vote if you disagree.</p>
    </>
  );
}
function Hands(ctx: Context) {
  const { m, room, send, busy } = ctx;
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={m.winner < 0 ? 'Same move!' : room.players[m.winner].name + ' wins the throw!'}
      >
        <div className="resultGrid">
          {room.players.map((p, i) => (
            <div key={i}>
              <span>{p.name}</span>
              <i className="bigHand">{gestures[throws.indexOf(m.answers[i]!)]}</i>
              {m.answers[i]}
            </div>
          ))}
        </div>
      </Result>
    );
  return (
    <>
      <Turn ctx={ctx}>Choose in secret</Turn>
      <h2 className="question">Make your move</h2>
      <div className="hands">
        {m.options.map((label, i) => (
          <button key={label} disabled={busy} onClick={() => send({ type: 'answer', answer: label })}>
            <i className="bigHand">{gestures[i]}</i>
            {label}
          </button>
        ))}
      </div>
      <p className="hint">Rock beats scissors, scissors beat paper, paper beats rock.</p>
    </>
  );
}

function Truths(ctx: Context) {
  const { room, m, seat, send, busy } = ctx;
  const [lines, update] = useState(['', '', '']);
  const valid = lines.map(normalise);
  const complete = valid.every(Boolean) && new Set(valid).size === 3;
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={room.players[m.winner].name + (m.correct ? ' spotted the lie!' : ' got away with it!')}
      >
        <div className="truthReveal">
          {m.options.map((a) => (
            <div key={a} className={a === m.target ? 'fib' : ''}>
              <b>{a === m.target ? 'Lie' : 'Truth'}</b>
              <div>
                {a}
                {a === m.answers[1 - m.turn] && <small>{room.players[1 - m.turn].name}’s guess</small>}
              </div>
            </div>
          ))}
        </div>
      </Result>
    );
  if (m.turn !== seat)
    return (
      <>
        <Turn ctx={ctx}>Time to guess</Turn>
        <h2 className="question">Which one is a lie?</h2>
        <Options ctx={ctx} />
      </>
    );
  return (
    <>
      <Turn ctx={ctx}>Your turn to bluff</Turn>
      <h2 className="question">Can you fool {room.players[1 - seat].name}?</h2>
      {m.prompt && <p className="hint">Need a topic? Try {m.prompt} or pick your own.</p>}
      <form
        className="truthForm"
        onSubmit={(e) => {
          e.preventDefault();
          if (complete) send({ type: 'clue', items: lines });
        }}
      >
        {['First truth', 'Second truth', 'Your lie'].map((name, i) => (
          <label key={i}>
            {name}
            <input
              autoComplete="off"
              maxLength={95}
              required
              placeholder={['A little-known fact…', 'Something unexpected…', 'Make it believable…'][i]}
              value={lines[i]}
              onChange={(e) => update(lines.map((s, j) => (i === j ? e.target.value : s)))}
            />
          </label>
        ))}
        <p className="hint">
          {!complete && lines.every((s) => s.trim())
            ? 'Write three different statements.'
            : 'We’ll shuffle the statements before your partner sees them.'}
        </p>
        <button className="btn purple" disabled={busy || !complete}>
          <Send size={17} />
          Shuffle & send
        </button>
      </form>
    </>
  );
}

function Charades(ctx: Context) {
  const { m, busy, send, seat } = ctx;
  const [items, select] = useState<string[]>([]);
  const [guess, change] = useState('');
  const firstTry = m.quick && !m.tries?.length;
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={
          m.correct
            ? firstTry
              ? 'No hints needed! +2'
              : m.quick
                ? 'You got it! +1'
                : 'You got it!'
            : 'So close!'
        }
      >
        <div className="emojiPhrase">{m.clue}</div>
        <h3>{m.target}</h3>
        <p className="otherPick">
          {ctx.room.players[1 - m.turn].name} guessed {m.tries?.[0] && <>“{m.tries[0]}”, then </>}“
          {m.answers[1 - m.turn]}”.
        </p>
      </Result>
    );
  if (m.turn !== seat)
    return (
      <>
        <Turn ctx={ctx}>Decode the clue</Turn>
        <div className="emojiPhrase">{m.clue}</div>
        {firstTry ? (
          <form
            className="emojiFree"
            onSubmit={(e) => {
              e.preventDefault();
              if (guess.trim() && !busy) send({ type: 'guess', word: guess.trim() });
            }}
          >
            <label>
              What’s the phrase?
              <input
                maxLength={80}
                value={guess}
                placeholder="Take a guess"
                autoComplete="off"
                onChange={(e) => change(e.target.value)}
              />
            </label>
            <p className="hint">Score 2 points now or 1 with a hint. A miss unlocks the hint.</p>
            <button className="btn purple" disabled={busy || !guess.trim()}>
              Guess for 2 points
            </button>
            <button
              className="textButton centerLink"
              type="button"
              disabled={busy}
              onClick={() => send({ type: 'giveUp' })}
            >
              Show four choices
            </button>
          </form>
        ) : (
          <>
            {m.quick && (
              <p className="emojiTry" role="status">
                {m.tries?.[0] ? '“' + m.tries[0] + '” wasn’t it. ' : ''}Pick one for 1 point.
              </p>
            )}
            <Options ctx={ctx} />
          </>
        )}
      </>
    );
  return (
    <>
      <Turn ctx={ctx}>Use up to five emoji</Turn>
      <h2 className="question">{m.target}</h2>
      <div className="composition">
        <span aria-live="polite">
          {items.length ? items.join(' ') : <span className="placeholder">Choose your clue</span>}
        </span>
        <button
          disabled={!items.length}
          aria-label="Remove last emoji"
          onClick={() => select(items.slice(0, -1))}
        >
          <Delete size={22} />
        </button>
      </div>
      <div className="emojiGrid">
        {palette.map((symbol) => (
          <button
            key={symbol}
            type="button"
            disabled={items.length === 5}
            onClick={() => select([...items, symbol])}
          >
            {symbol}
          </button>
        ))}
      </div>
      <button
        className="btn purple"
        disabled={!items.length || busy}
        onClick={() => send({ type: 'clue', items })}
      >
        <Send size={17} />
        Send clue
      </button>
    </>
  );
}
function ScaleMarks({ m, guess, set }: { m: Match; guess?: string; set?: (n: string) => void }) {
  return (
    <div className="scaleTrack">
      <div className="poles">
        <b>{m.options[0]}</b>
        <b>{m.options[1]}</b>
      </div>
      <div className="numbers">
        {Array.from({ length: 10 }, (_, i) => {
          const n = String(i + 1);
          return (
            <button
              key={n}
              className={(n === m.target ? 'target ' : '') + (guess === n ? 'guess' : '')}
              disabled={!set}
              aria-pressed={set ? guess === n : undefined}
              onClick={() => set?.(n)}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function ScaleGame(ctx: Context) {
  const { m, send, seat, busy, room } = ctx;
  const [draft, write] = useState('');
  const [pick, choose] = useState('');
  const digit = /\p{N}/u.test(draft);
  const giveaway = scaleGiveaway(draft, m.target);
  const canSend = !!draft.trim() && !digit && !giveaway && !busy;
  const points = m.revealed ? scalePoints(m) : 0;
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={points === 3 ? 'Right on target!' : points ? 'Pretty close!' : 'Different wavelengths!'}
      >
        <h3>“{m.clue}”</h3>
        <ScaleMarks m={m} guess={m.answers[1 - m.turn]!} />
        <p className="otherPick">
          The target was <b>{m.target}</b>. {room.players[1 - m.turn].name} guessed{' '}
          <b>{m.answers[1 - m.turn]}</b>.{' '}
          <strong>
            +{points} {points === 1 ? 'point' : 'points'}
          </strong>
        </p>
      </Result>
    );
  if (m.turn === seat)
    return (
      <>
        <Turn ctx={ctx}>Give a clue</Turn>
        <h2 className="question">Your secret number is {m.target}</h2>
        <ScaleMarks m={m} />
        <form
          className="scaleForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSend) send({ type: 'clue', items: [draft.trim()] });
          }}
        >
          <label>
            What belongs at {m.target} on this scale?
            <input
              value={draft}
              maxLength={80}
              autoComplete="off"
              onChange={(e) => write(e.target.value)}
              placeholder="Give an example without the number…"
            />
          </label>
          {digit && <p>Keep numbers out of your clue.</p>}
          {!digit && giveaway && <p role="status">That gives away your number. Try an example instead.</p>}
          <button className="btn purple" disabled={!canSend}>
            <Send size={17} />
            Send clue
          </button>
        </form>
      </>
    );
  return (
    <>
      <Turn ctx={ctx}>Where does this fit?</Turn>
      <h2 className="question">“{m.clue}”</h2>
      <ScaleMarks m={m} guess={pick} set={choose} />
      <button
        className="btn purple"
        disabled={busy || !pick}
        onClick={() => send({ type: 'answer', answer: pick })}
      >
        <Check size={18} />
        {pick ? 'Guess ' + pick : 'Pick a number'}
      </button>
    </>
  );
}
function Story(ctx: Context) {
  const { m, send, seat, busy, room } = ctx;
  const [draft, write] = useState('');
  const story = useRef<HTMLDivElement>(null);
  const [ideasOpen, showIdeas] = useState(false);
  const has = hasWord(draft, m.target);
  const last = m.round + 1 === roundCount(m);
  const twist = m.quick && !last && (ctx.local || seat !== m.turn);
  const partner = room.players[1 - m.turn].name;
  useEffect(() => {
    if (story.current && !m.finished) story.current.scrollTop = story.current.scrollHeight;
  }, [m.history.length, m.finished]);
  return (
    <>
      {m.finished ? (
        <h2>
          Our story
          <PixelStars />
        </h2>
      ) : (
        <Turn ctx={ctx} i={m.turn}>
          {m.turn === seat ? 'Add a line' : 'Writing the next line…'}
        </Turn>
      )}
      <div className={'storyBook ' + (m.finished ? 'complete' : '')} ref={story}>
        <p>{m.prompt}</p>
        {m.history.map((line, i) => {
          const author = (m.starter + i) % 2;
          return (
            <div className="storyLine" key={i}>
              <Avatar index={room.players[author].avatar} size={27} />
              <p>
                <span className="storyBy">{room.players[author].name}</span>
                {line}
              </p>
            </div>
          );
        })}
      </div>
      {!m.finished && twist && (
        <div className="nextTwist">
          {m.clue ? (
            <p role="status">
              Next word locked in · <strong>{m.clue}</strong>
            </p>
          ) : (
            <>
              <strong>{ctx.local ? partner + ', pick the next twist' : 'Pick the next twist'}</strong>
              <div>
                {m.options.map((word) => (
                  <button
                    type="button"
                    key={word}
                    disabled={busy}
                    onClick={() => send({ type: 'twist', word })}
                  >
                    {word}
                  </button>
                ))}
              </div>
              <small>Pick before this line lands or get a random word.</small>
            </>
          )}
        </div>
      )}
      {m.finished ? (
        <CopyResult label="Copy story" text={[m.prompt, ...m.history].join('\n')} />
      ) : seat === m.turn ? (
        <form
          className="storyForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (has) send({ type: 'write', line: draft });
          }}
        >
          <label htmlFor="storyLine">
            Include the word{' '}
            <b className={has ? 'included' : ''}>
              {m.target}
              {has && <Check size={14} />}
            </b>
          </label>
          <textarea
            id="storyLine"
            placeholder={last ? 'Give your story an ending…' : 'What happens next?'}
            maxLength={170}
            value={draft}
            onChange={(e) => write(e.target.value)}
          />
          {m.quick && (
            <div className="storyIdeas">
              <strong>
                <Sparkles size={16} /> {last ? 'Try an ending' : 'Need an idea?'}
              </strong>
              <button
                type="button"
                className="storyToggle"
                aria-expanded={ideasOpen}
                onClick={() => showIdeas(!ideasOpen)}
              >
                <Sparkles size={17} /> {ideasOpen ? 'Hide ideas' : last ? 'Try an ending' : 'Need an idea?'}
              </button>
              {storyIdeas(m).map((idea) => (
                <button
                  type="button"
                  key={idea}
                  onClick={() => {
                    write(idea);
                    showIdeas(false);
                  }}
                  disabled={busy}
                >
                  {idea}
                </button>
              ))}
            </div>
          )}
          <button className="btn purple" disabled={!has || busy}>
            <NotebookPen size={18} />
            {last ? 'Finish story' : 'Add line'}
          </button>
        </form>
      ) : (
        <p className="hint">
          {last
            ? 'Your partner is writing the ending…'
            : twist
              ? 'You’ll write the next line.'
              : 'Your turn is next. Watch the story unfold here.'}
        </p>
      )}
    </>
  );
}

function Boxes(ctx: Context) {
  const { m, room, send, seat, local, busy } = ctx;
  const side = m.quick ? 3 : 4;
  const size = 100 / side;
  const split = side * (side + 1);
  const canPlay = !busy && !m.finished && (local || seat === m.turn);
  const title = m.finished
    ? m.winner < 0
      ? 'It’s a draw!'
      : room.players[m.winner].name + ' wins!'
    : !local && m.turn === seat
      ? 'Your turn'
      : room.players[m.turn].name + '’s turn';
  return (
    <div className="classicStage">
      <h2 className="boardLabel" aria-live="polite">
        {title}
        {m.finished && <PixelStars />}
      </h2>
      <Scoreboard ctx={ctx} active={m.finished ? m.winner : m.turn} />
      <div className={m.quick ? 'boxGame shortBoxes' : 'boxGame'}>
        {m.boxes.map((owner, i) => (
          <div
            key={'b' + i}
            className={'square edge' + owner}
            style={{ left: (i % side) * size + '%', top: Math.floor(i / side) * size + '%' }}
          >
            {owner >= 0 && <Avatar index={room.players[owner].avatar} size={32} />}
          </div>
        ))}
        {m.board.map((owner, i) => {
          const down = i >= split,
            k = down ? i - split : i,
            w = down ? side + 1 : side,
            x = k % w,
            y = Math.floor(k / w);
          return (
            <button
              key={'e' + i}
              className={'edge ' + (down ? 'vertical' : 'horizontal') + ' edge' + owner}
              disabled={owner !== -1 || !canPlay}
              style={{ left: x * size + '%', top: y * size + '%' }}
              aria-label={
                (down ? 'Down' : 'Across') +
                ' from ' +
                coordinate(y * 5 + x) +
                (owner === 2 ? ', starting line' : owner >= 0 ? ', ' + room.players[owner].name : '')
              }
              onClick={() => send({ type: 'play', cell: i })}
            />
          );
        })}
        {Array.from({ length: (side + 1) ** 2 }, (_, i) => (
          <i
            key={'p' + i}
            style={{ left: (i % (side + 1)) * size + '%', top: Math.floor(i / (side + 1)) * size + '%' }}
          />
        ))}
      </div>
      {!m.finished && (
        <p className="hint">
          {m.quick ? 'Gold lines are already drawn. ' : 'Tap a line. '}Close a box to score and play again.
        </p>
      )}
    </div>
  );
}

function Hunt(ctx: Context) {
  const { m, room, seat, busy, send } = ctx;
  const { step, hiding, trails } = m.hunt!;
  const [pick, choose] = useState<number | null>(null);
  const trail = trails[seat],
    last = trail.at(-1);
  const hide = step === 0;
  if (m.revealed)
    return (
      <Result
        ctx={ctx}
        title={m.winner === -1 ? 'You both found it!' : room.players[m.winner].name + ' found the heart!'}
      >
        <p>
          Found in {step} {step === 1 ? 'guess' : 'guesses'}
        </p>
        <div className="resultGrid">
          {room.players.map((p, i) => (
            <div key={i}>
              <span>
                <Avatar index={p.avatar} size={28} />
                {p.name}
              </span>
              Hid at {coordinate(hiding[i])}
              <div className="miniMap">
                {Array.from({ length: 25 }, (_, j) => {
                  const found = trails[1 - i].some((g) => g.cell === j);
                  return (
                    <i className={found ? 'tried' : ''} key={j}>
                      {hiding[i] === j ? <Heart size={19} fill="#ff568b" color="#cb225b" /> : null}
                    </i>
                  );
                })}
              </div>
              <small>
                {room.players[1 - i].name} guessed {coordinate(trails[1 - i].at(-1)!.cell)}
              </small>
            </div>
          ))}
        </div>
      </Result>
    );
  const hint = last
    ? coordinate(last.cell) +
      ' was ' +
      last.distance +
      ' ' +
      (last.distance === 1 ? 'step' : 'steps') +
      ' away.'
    : 'Count steps across and down, never diagonally.';
  return (
    <div className="huntTurn">
      <Turn ctx={ctx}>{hide ? 'Your map' : 'Guess ' + step}</Turn>
      <h2 className="question">
        {hide ? 'Hide your heart' : 'Find ' + room.players[1 - seat].name + '’s heart'}
      </h2>
      <p>{hide ? 'Choose one secret square. Your partner has a separate map.' : hint}</p>
      <div className="treasureMap" role="group" aria-label={hide ? 'Your hiding place' : 'Search map'}>
        {Array.from({ length: 25 }, (_, i) => {
          const past = trail.find((g) => g.cell === i);
          return (
            <button
              key={i}
              className={past ? 'past ' + (past.distance <= 2 ? 'near' : 'far') : pick === i ? 'marked' : ''}
              aria-pressed={pick === i}
              aria-label={coordinate(i) + (past ? ', ' + past.distance + ' steps away' : '')}
              disabled={!!past || busy}
              onClick={() => choose(i)}
            >
              {past ? past.distance : pick === i ? <Heart size={25} fill="currentColor" /> : coordinate(i)}
            </button>
          );
        })}
      </div>
      {last && <p className="mapHint">Numbers show steps from each guess to the heart.</p>}
      <button
        className="btn purple"
        disabled={busy || pick === null}
        onClick={() => {
          if (pick !== null) send({ type: 'answer', answer: String(pick), step });
        }}
      >
        <Check size={18} />
        {pick === null ? 'Choose a square' : (hide ? 'Hide at ' : 'Guess ') + coordinate(pick)}
      </button>
    </div>
  );
}
