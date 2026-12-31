'use client';

import { useState } from 'react';
import { Check, Search, Trophy, X } from 'lucide-react';
import { catTraits, hasTrait, splitCount, suspects, traits } from '@/lib/mystery';
import type { Context } from './play';

const coats = ['#ffa548', '#9faabd', '#fff1c4', '#fc95bd'];
const rooms = ['#f7ebd2', '#d4eaf9', '#e5dcff', '#f7dedf'];

function Cat({ id }: { id: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 96 90"
      fill="none"
      stroke="#362344"
      strokeWidth="3.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="48" cy="80" rx="36" ry="5" fill="#45305e" opacity=".12" stroke="none" />
      <path
        d="M13 49 Q8 17 15 17 L32 28 Q48 23 64 28 L81 17 Q88 17 83 49 C98 90 -2 90 13 49Z"
        fill={coats[id % 4]}
      />
      <path d="M17 25L26 32L17 38ZM79 25L70 32L79 38Z" fill="#cb5c67" stroke="none" />
      <path d="M15 57L4 54M14 62L5 65M81 57L92 54M82 62L91 65" strokeWidth="2.6" />
      {hasTrait(id, 4) && <path d="M38 32L40 38M48 31V40M58 32L56 38" strokeWidth="5" />}
      {[-1, 1].map((n) => (
        <g key={n} transform={'translate(48 52) scale(' + n + ' 1)'}>
          <ellipse cx="22" cy="8" rx="6" ry="3" fill="#e26773" opacity=".63" stroke="none" />
          <ellipse cx="16" cy="0" rx="3.4" ry="5" fill="#362344" stroke="none" />
          <circle cx="15" cy="-2" r="1.4" fill="#fff" stroke="none" />
          {hasTrait(id, 5) && <circle cx="16" r="11" fill="#d1effe" fillOpacity=".22" strokeWidth="4" />}
        </g>
      ))}
      {hasTrait(id, 5) && <path d="M43 51Q48 47 53 51" strokeWidth="4" />}
      <path d="M42 63Q45 67 48 62Q51 67 54 63M46 59H50L48 61Z" strokeWidth="2.6" />
      {hasTrait(id, 6) && (
        <g transform="rotate(-8 48 17)">
          <path d="M31 4H65L62 26H34Z" fill="#5932ab" />
          <path d="M34 16H62V24H34Z" fill="#ffcc50" stroke="none" />
          <rect x="24" y="23" width="48" height="6" rx="3" fill="#704acc" />
        </g>
      )}
      {hasTrait(id, 7) && (
        <g fill="#f14358">
          <path d="M46 77Q21 59 28 86Q30 89 46 82ZM50 77Q75 59 68 86Q66 89 50 82Z" />
          <rect x="42" y="74" width="12" height="10" rx="4" fill="#fe8457" />
        </g>
      )}
    </svg>
  );
}

export function MysteryScore({ m }: Context) {
  return (
    <span className="headMini">
      <Trophy size={16} /> {m.points.join(' – ')}
    </span>
  );
}

function Case(ctx: Context) {
  const { m, room, seat, send, busy, local } = ctx;
  const s = m.mystery!;
  const { names, cats, secrets, answered, step, questions, result, ready } = s;
  const [choice, select] = useState(-1);
  const live = m.turn === seat;
  const me = secrets[seat];
  const partner = room.players[1 - seat].name;
  const options = suspects(s, seat);
  const theirCount = suspects(s, 1 - seat).length;
  const last = questions.at(-1);
  const canPlay = live && !answered && !busy;
  const locked = options.length === 1;
  const base = { type: 'mystery' as const, step };
  const asking = (q: number) =>
    q < 4
      ? 'Is it ' + traits[q].toLowerCase() + '?'
      : 'Does it have ' + (q === 6 || q === 7 ? 'a ' : '') + traits[q].toLowerCase() + '?';
  if (result) {
    const { by, guess, winner } = result;
    return (
      <div className="myReveal h20">
        <div className="h20Pill">
          <Trophy size={16} />
          {m.finished ? 'Case closed' : m.points.join(' – ')}
        </div>
        <h2>
          {room.players[winner].name} wins {m.finished ? 'the match!' : 'this case!'}
        </h2>
        <p>
          {room.players[by].name} guessed {names[guess]}. {by === winner ? 'Spot on!' : 'Wrong cat!'}
        </p>
        <div>
          {room.players.map((p, i) => (
            <div key={i} className="myPoster">
              <b>{p.name}</b>
              <Cat id={cats[secrets[i]]} />
              <h3>{names[secrets[i]]}</h3>
            </div>
          ))}
        </div>
        {!m.finished && (
          <button
            className="btn purple"
            disabled={busy || ready === seat}
            onClick={() => send({ ...base, action: 'next' })}
          >
            {ready === seat ? 'Waiting…' : 'Next case'}
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="myCase h20">
      <header>
        <div className="mySecret" aria-label={'Your cat, ' + names[me] + ', ' + catTraits(cats[me])}>
          <Cat id={cats[me]} />
          <span>
            Your cat<b>{names[me]}</b>
          </span>
        </div>
        <div>
          <strong>
            {options.length} left for {local ? room.players[seat].name : 'you'}
          </strong>
          <p>
            {theirCount} left for {partner}
          </p>
        </div>
      </header>
      <div className="myLineup" role="group" aria-label="Select a cat to guess">
        {cats.map((id, i) => (
          <button
            key={i}
            style={{ background: rooms[id % 4] }}
            disabled={!canPlay || !options.includes(i)}
            className={options.includes(i) ? '' : 'myOut'}
            aria-pressed={choice === i}
            aria-label={names[i] + ', ' + catTraits(id) + (options.includes(i) ? '' : ', ruled out')}
            onClick={() => select(choice === i ? -1 : i)}
          >
            <Cat id={id} />
            {names[i]}
            {!options.includes(i) && <X size={30} />}
          </button>
        ))}
      </div>
      <div className="myPlay">
        {!live || answered ? (
          <>
            {last && (
              <p className="myFact" role="status">
                {last.by === seat ? 'You asked' : partner + ' asked'} “{asking(last.q)}”
                <b>{last.yes ? 'Yes' : 'No'}</b>
              </p>
            )}
            {live ? (
              <button
                className="btn purple wide"
                disabled={busy}
                onClick={() => send({ ...base, action: 'pass' })}
              >
                <Check size={18} /> End turn
              </button>
            ) : (
              <p>{partner} is on the case…</p>
            )}
          </>
        ) : choice >= 0 ? (
          <>
            <h3>Is it {names[choice]}?</h3>
            <p>{catTraits(cats[choice])}</p>
            <p>A wrong guess loses the case.</p>
            <div className="h20Pair">
              <button className="btn pale" onClick={() => select(-1)}>
                Cancel
              </button>
              <button
                className="btn purple"
                disabled={busy}
                onClick={() => send({ ...base, action: 'guess', cat: choice })}
              >
                <Search size={18} /> Guess
              </button>
            </div>
          </>
        ) : locked ? (
          <>
            <h3>One cat left!</h3>
            <button
              className="btn purple wide"
              disabled={busy}
              onClick={() => send({ ...base, action: 'guess', cat: options[0] })}
            >
              Guess {names[options[0]]}
            </button>
          </>
        ) : (
          <>
            <p role="status">
              {last && last.by !== seat
                ? partner + ' asked “' + traits[last.q] + '?” ' + (last.yes ? 'Yes' : 'No') + '. '
                : ''}
              Ask about a trait or tap a cat to guess.
            </p>
            <div className="myAsk" role="group" aria-label="Ask a question">
              {traits.map((trait, q) => {
                const count = splitCount(s, options, q);
                return (
                  <button
                    key={q}
                    disabled={!count || count === options.length || busy}
                    aria-label={asking(q)}
                    onClick={() => send({ ...base, action: 'ask', trait: q })}
                  >
                    {trait}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function MysteryGame(ctx: Context) {
  return <Case key={ctx.m.mystery!.step} {...ctx} />;
}
