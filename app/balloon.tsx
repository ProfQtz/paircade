'use client';
import { useState } from 'react';
import { Heart, Lightbulb, PencilLine, Trophy, Check } from 'lucide-react';
import { balloonClue, validPhrase } from '@/lib/balloon';
import { NextStep } from './expanded';
import type { Context } from './play';

const balloons = [
  [78, 42, '#ff799d'],
  [122, 28, '#ffdd43'],
  [171, 24, '#af83ff'],
  [211, 41, '#32dbbf'],
  [110, 59, '#ff9648'],
  [160, 54, '#ff6294'],
] as const;
function Sky({ left }: { left: number }) {
  return (
    <div className="bhSky">
      <svg viewBox="0 0 320 148" aria-hidden="true" fill="none">
        <g fill="white">
          <path d="M-15 48Q-10 33 3 38C7 10 40 15 38 35Q58 30 58 48Z M235 113Q235 96 252 100Q265 67 284 95Q306 89 312 113Z" />
          <path opacity=".65" d="M-7 126Q12 99 32 114Q33 103 50 104Q64 104 68 116Q83 112 94 126Z" />
        </g>
        <g fill="#fff6b1">
          <path d="m235 65 3 7 6 2-6 3-3 8-3-8-7-3 7-2Z M62 78l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z M210 114l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
        </g>
        <g
          stroke="#332252"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="bhBundle"
          style={{ transform: 'translateY(' + (left ? 6 - left : 17) + 'px)' }}
        >
          {balloons.map(([x, y], i) =>
            i < left ? <path key={i} d={'M151 98 Q' + x + ' 81 ' + x + ' ' + y} strokeWidth="1.7" /> : null,
          )}
          {balloons.map(([x, y, colour], i) => (
            <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + (x - 151) / 4 + ')'}>
              {i < left ? (
                <g fill={colour}>
                  <path d="M0 17l-4 7h8Z" />
                  <ellipse rx="18.5" ry="20" />
                  <path d="M-11 -4Q-10 -9 -6 -11" stroke="#fff" strokeWidth="4" />
                </g>
              ) : (
                <g className="bhBurst" stroke="white" strokeWidth="4">
                  <path d="M0 -16v6M9 -6l5 -3M9 6l5 3M0 10v6M-9 6l-5 3M-9 -6l-5 -3" />
                </g>
              )}
            </g>
          ))}
          <g transform="translate(155 104)">
            <path d="M14 12C40 16 29 -11 39 -2C53 14 30 28 16 23Z" fill="white" />
            <path d="M-16 4Q-25 21 -11 26Q-7 36 -1 26H7Q15 35 17 23Q22 16 13 5" fill="white" />
            <path d="M-17 -8L-17 -22L-6 -15Q0 -17 7 -15L17 -22L17 -8C36 18 -34 18 -17 -8Z" fill="#fffaf4" />
            <path d="M-14 -17l1 6 5-3M14 -17l-1 6-5-3" stroke="none" fill="#ffacb6" />
            <path d="M-12 2h-2M12 2h2" stroke="#ff9cb4" strokeWidth="4" />
            <path
              d={left ? 'M-10 -3q2 -4 5 0M5 -3q2 -4 5 0M-3 1q3 5 6 0' : 'M-10 -4v2M10 -4v2M-3 3q3 -4 6 0'}
            />
            <path d="M-16 9Q-18 2 -11 5Q-5 10 -11 13Q-16 14 -16 9M13 7q7 -8 8 0q-2 9-9 6Z" fill="white" />
            <path d="M-6 14Q-6 10 0 13Q6 9 6 15L0 21Z" fill="#ff7399" strokeWidth="1.4" />
          </g>
        </g>
      </svg>
      <b aria-label={left + ' balloons left'}>{left} / 6</b>
    </div>
  );
}
export function BalloonScore({ m }: Context) {
  return (
    <span className="headMini">
      <Heart size={16} color="#ad2c65" fill="#ff8fb5" />
      {m.score} / 48
    </span>
  );
}
function Pick({ m, seat, room, busy, send }: Context) {
  const [custom, setCustom] = useState(false);
  const [word, setWord] = useState(''),
    [clue, setClue] = useState('');
  const base = { type: 'balloon' as const, step: 0, round: m.round };
  if (seat !== m.turn)
    return (
      <>
        <Sky left={6} />
        <h2>{room.players[m.turn].name} is picking a phrase…</h2>
        <p>Guess it together before the six balloons pop.</p>
      </>
    );
  return (
    <>
      <Sky left={6} />
      <h2>Pick a secret phrase</h2>
      <p>{room.players[1 - seat].name} gets the clue below it.</p>
      {custom ? (
        <form
          className="bhForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (validPhrase(word) && clue.trim() && !busy) send({ ...base, action: 'custom', word, clue });
          }}
        >
          <label>
            Your phrase
            <input
              placeholder="e.g. Matching pyjamas"
              maxLength={26}
              value={word}
              onChange={(e) => setWord(e.target.value)}
              autoComplete="off"
              spellCheck="false"
            />
          </label>
          <small>3–26 letters and spaces, up to 14 letters per word.</small>
          <label>
            Their clue
            <input
              placeholder="e.g. Our Christmas tradition"
              value={clue}
              maxLength={48}
              onChange={(e) => setClue(e.target.value)}
              autoComplete="off"
            />
          </label>
          <button className="btn purple wide" disabled={busy || !validPhrase(word) || !clue.trim()}>
            <Check size={17} /> Set phrase
          </button>
        </form>
      ) : (
        <div className="bhChoices">
          {m.options.map((opt, index) => (
            <button key={opt} disabled={busy} onClick={() => send({ ...base, action: 'pick', index })}>
              <b>{opt.toLowerCase()}</b>
              <span>{balloonClue(opt)}</span>
            </button>
          ))}
        </div>
      )}
      <button className="bhAction" onClick={() => setCustom(!custom)} disabled={busy}>
        <PencilLine size={17} />
        {custom ? 'Use a suggestion' : 'Write your own'}
      </button>
    </>
  );
}
function Guess({ m, seat, room, local, busy, send }: Context) {
  const s = m.balloon!,
    [solve, setSolve] = useState(false),
    [answer, setAnswer] = useState('');
  const active = m.turn === seat,
    base = { type: 'balloon' as const, round: m.round, step: s.step };
  const longest = Math.max(...s.mask.split(' ').map((w) => w.length));
  const person = room.players[m.turn].name;
  return (
    <>
      <Sky left={s.left} />
      <h2>{m.clue}</h2>
      <div
        className="bhPuzzle"
        style={{ fontSize: 'min(1.65rem,' + 94 / longest + 'cqw)' }}
        aria-label={s.mask
          .split('')
          .map((l) => (l === '_' ? 'blank' : l === ' ' ? 'space' : l))
          .join(' ')}
      >
        {s.mask.split(' ').map((w, i) => (
          <span key={i} aria-hidden="true">
            {[...w].map((l, j) => (
              <b key={j} className={l === '_' ? '' : s.hint === l ? 'bhGold' : 'bhGreen'}>
                {l === '_' ? '' : l}
              </b>
            ))}
          </span>
        ))}
      </div>
      <p role="status">
        {s.message ||
          (active ? (local ? person + ', pick a letter' : 'Pick a letter') : person + ' is guessing…')}
      </p>
      {!active && (
        <div className="bhSecret">
          <small>Your phrase</small>
          <strong>{m.target}</strong>
          <p>
            {person} has {s.left === 1 ? 'one try' : s.left + ' tries'} left.
          </p>
        </div>
      )}
      {active && solve ? (
        <form
          className="bhForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (!validPhrase(answer) || busy) return;
            send({ ...base, action: 'solve', word: answer });
            setAnswer('');
            setSolve(false);
          }}
        >
          <label>
            Guess the whole phrase
            <input
              maxLength={26}
              autoComplete="off"
              value={answer}
              placeholder="Your guess"
              onChange={(e) => setAnswer(e.target.value)}
            />
          </label>
          <small>A miss costs one balloon.</small>
          <button className="btn purple wide" disabled={busy || !validPhrase(answer)}>
            Submit guess
          </button>
        </form>
      ) : (
        <div className="bhKeys" role="group" aria-label="Letters">
          {[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => {
            const used = s.letters.includes(letter),
              hit = s.mask.includes(letter);
            return (
              <button
                key={letter}
                className={used ? (hit ? 'bhRight' : 'bhWrong') : ''}
                onClick={() => send({ ...base, action: 'guess', letter })}
                disabled={!active || busy || used}
                aria-label={letter + (used ? (hit ? ', matched' : ', missed') : '')}
              >
                {letter}
              </button>
            );
          })}
        </div>
      )}
      {active && (
        <div className="bhActions">
          <button className="bhAction" disabled={busy} onClick={() => setSolve(!solve)}>
            <PencilLine size={17} />
            {solve ? 'Back to letters' : 'Solve it'}
          </button>
          {!solve && (
            <button
              className="bhAction"
              disabled={busy || !!s.hint || s.left < 2}
              onClick={() => send({ ...base, action: 'hint' })}
            >
              <Lightbulb size={17} />
              {s.hint ? 'Hint used' : 'Hint (−1)'}
            </button>
          )}
        </div>
      )}
    </>
  );
}
export function BalloonGame(ctx: Context) {
  const { m, room } = ctx,
    s = m.balloon!;
  return (
    <div className="bhGame">
      {m.finished ? (
        <>
          <Trophy color="#935519" fill="#ffcc55" size={40} />
          <h2>{s.log.filter((r) => r.left).length} of 8 solved together</h2>
          <p>{m.score} balloons saved</p>
          <div className="bhLog">
            {s.log.map((l, i) => (
              <div key={i}>
                <span>
                  {l.word.toLowerCase()}
                  <small>{room.players[1 - l.setter].name} · Guesser</small>
                </span>
                <b>{l.left}/6</b>
              </div>
            ))}
          </div>
        </>
      ) : m.revealed ? (
        <>
          <Sky left={s.left} />
          <h2>{s.left ? 'You got it!' : 'Out of balloons'}</h2>
          <div className="bhSecret">
            <small>{m.clue}</small>
            <strong>{m.target}</strong>
          </div>
          <p>
            {s.left
              ? s.left + (s.left === 1 ? ' balloon' : ' balloons') + ' saved together'
              : 'The cat landed on a cloud.'}
          </p>
          <NextStep {...ctx} />
        </>
      ) : s.step === 0 ? (
        <Pick {...ctx} />
      ) : (
        <Guess {...ctx} />
      )}
    </div>
  );
}
