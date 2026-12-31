'use client';
import {
  Check,
  Lamp,
  Lightbulb,
  Search,
  Star,
  DoorOpen,
  Sparkles,
  Package,
  Cat,
  BookOpen,
  CheckCheck,
} from 'lucide-react';
import { manorGuests, type ManorMove } from '@/lib/manor';
import { NextStep } from './expanded';
import type { Context } from './play';

const gold = '#ffd868';
export function ManorScore({ m }: Context) {
  return (
    <span className="headMini">
      <Star size={16} color="#ac6b10" fill={gold} />
      {m.score} / 24
    </span>
  );
}
const coats = ['#ffaa77', '#aea1ff', '#f9a3ba', '#ffe48a', '#82dac8', '#b2d8ff', '#f1d0aa', '#bfc1d9'];
function Portrait({ name }: { name: string }) {
  const i = manorGuests.indexOf(name),
    ink = '#312247';
  return (
    <svg
      viewBox="0 0 36 36"
      width="29"
      height="29"
      fill={coats[i]}
      stroke={ink}
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 14 4 4 14 10Q18 9 22 10L32 4 31 14Q34 19 33 24C31 36 5 36 3 24Q2 19 5 14Z" />
      <path
        d="M5 23 0 22m6 4-5 2m30-5 5-1m-6 4 5 2M14 25q2 3 4 0 2 3 4 0"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="11" cy="20" rx="1.25" ry="2" fill={ink} />
      <ellipse cx="25" cy="20" rx="1.25" ry="2" fill={ink} />
      <path d="M16 22h4l-2 2z" fill={ink} />
      {i % 3 === 0 ? (
        <path d="m11 9-1-7 5 3 3-4 3 4 5-3-1 7q-7 3-14 0" fill={gold} />
      ) : i % 3 === 1 ? (
        <path d="M10 11v-2h4V2h10v7h4v2z" fill="#805acd" />
      ) : (
        <path d="M8 8c-9-8 6-9 6-3C23-6 23 10 16 8Q9 16 8 8" fill="#fe739c" />
      )}
      {i % 2 !== 0 && <circle cx="25" cy="20" r="5.5" fill="none" strokeWidth="1.25" />}
    </svg>
  );
}
const leads = ['Desk', 'Landing', 'Loft'];
function Mansion({
  ctx,
  act,
  disabled,
}: {
  ctx: Context;
  act: (action: ManorMove['action'], index?: number) => void;
  disabled: boolean;
}) {
  const s = ctx.m.manor!;
  return (
    <div className="mmArt">
      <svg viewBox="0 0 360 148" aria-hidden="true">
        <defs>
          <linearGradient id="mmTwilight" x2="0" y2="1">
            <stop stopColor="#26214e" />
            <stop offset=".8" stopColor="#8b65bb" />
            <stop offset="1" stopColor="#efb2c1" />
          </linearGradient>
          <radialGradient id="mmLight">
            <stop stopColor="#ffe799" stopOpacity=".7" />
            <stop offset="1" stopColor="#ffcf99" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="148" fill="url(#mmTwilight)" />
        <circle cx="296" cy="39" r="51" fill="url(#mmLight)" />
        <circle cx="296" cy="39" r="25" fill="#fff0af" />
        <path d="m8 98 55-40 43 30 42-22 117 30 73-49 22 29v72H0z" fill="#583b85" />
        {[0, 1].map((side) => (
          <g key={side} transform={side ? 'translate(360) scale(-1 1)' : undefined}>
            <path d="M2 148 0 84 7 88 20 45 36 91 29 90 48 121 25 120 40 148" fill="#392c65" />
            <path d="m15 148-7-23h8l-10-23h6l-12-43-7 70v19" fill="#29224b" />
            <g stroke="#33234c" strokeWidth="3" strokeLinejoin="round">
              <rect x="42" y="66" width="128" height="83" fill="#64569a" />
              <rect x="49" y="56" width="52" height="92" fill="#7568a9" />
              <path d="M41 62 74 17 109 62Z" fill="#453778" />
              <path d="M74 18V5h18L74 13" fill="#ff90ab" />
              <path d="M107 75 121 47h48v28Z" fill="#493677" />
              <path d="M120 86h10v16h-10zm0 29h10v16h-10z" fill={gold} />
            </g>
          </g>
        ))}
        <g stroke="#33234c" strokeWidth="3" strokeLinejoin="round">
          <path d="M140 151V54h80v97" fill="#7969ad" />
          <path d="M127 55 180 11l53 44Z" fill="#56428e" />
          <circle cx="180" cy="38" r="10" fill="#fff0b7" />
          <path d="M180 31v7l6 3" fill="none" strokeWidth="2" />
          <path d="M164 148v-17a16 16 0 0 1 32 0v17" fill="#3f2c63" />
        </g>
        <path d="M0 148q10-8 20-6 14-17 28 0 9-4 23 6m289 0q-10-8-20-6-14-17-28 0-9-4-23 6" fill="#2e214d" />
        {[
          [36, 29],
          [119, 16],
          [146, 33],
          [213, 12],
          [261, 23],
          [245, 38],
          [337, 13],
          [21, 12],
          [110, 34],
          [51, 9],
        ].map(([x, y]) => (
          <path key={x} d={'M' + x + ' ' + y + 'l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z'} fill="#fff4ba" />
        ))}
      </svg>
      {leads.map((name, i) => {
        const seen = s.opened.includes(i);
        return (
          <button
            key={i}
            style={{ left: [20.8, 50, 79.2][i] + '%' }}
            aria-label={(seen ? 'Searched ' : 'Search ') + name}
            disabled={disabled || seen}
            className={seen ? 'mmSeen' : ''}
            onClick={() => act('search', i)}
          >
            {seen ? <Check size={19} /> : <Search size={19} />}
            <span>{name}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ManorGame(ctx: Context) {
  const { m, room, seat, busy, local, send } = ctx,
    s = m.manor!,
    active = local || m.turn === seat;
  const act = (action: ManorMove['action'], index?: number) =>
    send({ type: 'manor', action, index, step: s.step });
  const disabled = busy || !active,
    searching = s.opened.length < 3,
    award = s.log[m.round],
    remaining = Math.max(1, 3 - s.hints.length - s.misses);
  const evidence = s.opened.flatMap((i) => s.windows[i]);
  if (m.finished)
    return (
      <div className="mmStage mmEnd" role="status">
        <img src="/art/manor.webp" width="205" height="101" alt="" />
        <h2>Midnight for two</h2>
        <p>
          You cracked {s.log.filter((e) => e.stars).length} of 8 cases together. The butler pours the cocoa
          and quietly puts the biscuits back.
        </p>
        <div className="mmLog">
          {s.log.map((entry, i) => (
            <div key={i}>
              <Portrait name={entry.who} />
              <div>
                <strong>{entry.title}</strong>
                <span>
                  {entry.who} · {entry.where} · {entry.what}
                </span>
              </div>
              <b>
                <Star size={15} fill={gold} color="#ac6b10" />
                {entry.stars}
              </b>
            </div>
          ))}
        </div>
      </div>
    );
  if (m.revealed)
    return (
      <div className="mmStage">
        <div className="mmSolved" role="status">
          <div>
            {m.correct ? 'Case closed' : 'Butler’s report'} · {award.stars}{' '}
            {award.stars === 1 ? 'star' : 'stars'}
          </div>
          <h2>{s.title}</h2>
          <strong>
            <Portrait name={award.who} />
            {award.who} · {award.where} · {award.what}
          </strong>
        </div>
        <p>{s.why}</p>
        <aside className="mmNote">
          <BookOpen size={19} />
          {s.twist}
        </aside>
        <strong className="mmAsk">{s.ask}</strong>
        <NextStep {...ctx} />
      </div>
    );
  return (
    <div className="mmStage">
      <div className="mmBrief">
        <h2>{s.title}</h2>
        <p>{s.scene}</p>
      </div>
      {searching && <Mansion ctx={ctx} act={act} disabled={disabled} />}
      <div className="mmTurn" role="status">
        <Lamp size={18} />
        <b>{!local && active ? 'Your turn' : room.players[m.turn].name + '’s turn'}</b>
        <span>
          {searching
            ? s.opened.length + ' / 3 searched'
            : remaining + (remaining === 1 ? ' star' : ' stars') + ' left'}
        </span>
      </div>
      {searching && (
        <p>{active ? 'Tap a glowing window to find two clues.' : 'Your partner is choosing a window.'}</p>
      )}
      {!!evidence.length && (
        <ol className="mmClues" aria-label="Case notes">
          {evidence.map(({ text }, i) => (
            <li
              key={i}
              className={
                s.conflict === i ? 'mmConflict' : searching && i >= evidence.length - 2 ? 'mmFound' : ''
              }
            >
              <b>{i + 1}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      )}
      {!searching && (
        <>
          {s.conflict >= 0 && (
            <p className="mmError" role="alert">
              That contradicts clue {s.conflict + 1}. Change a choice to try again.
            </p>
          )}
          {s.hints.map((text, i) => (
            <aside className="mmNote" key={i}>
              <Lightbulb size={17} />
              {text}
            </aside>
          ))}
          <p className="mmGuide">
            {s.picks.every((x) => x >= 0)
              ? 'Agree on your theory, then check it.'
              : 'Pick one in each column. Take turns after each tap.'}
          </p>
          <div className="mmGrid">
            {s.labels.map((row, j) => {
              const Icon = [Cat, DoorOpen, Package][j],
                label = ['Guest', 'Room', 'Object'][j];
              return (
                <div role="group" aria-label={label} key={j}>
                  <strong>
                    <Icon size={15} />
                    {label}
                  </strong>
                  {row.map((value, i) => (
                    <button
                      key={i}
                      aria-pressed={s.picks[j] === i}
                      disabled={disabled}
                      onClick={() => act('pick', j * 4 + i)}
                    >
                      {j === 0 && <Portrait name={value} />} {value}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="mmActions">
            {s.hints.length < 2 ? (
              <button className="textButton" disabled={disabled} onClick={() => act('hint')}>
                <Lightbulb size={17} />
                Hint{remaining > 1 ? ' (−1)' : ''}
              </button>
            ) : (
              <button className="textButton" disabled={disabled} onClick={() => act('solve')}>
                <Sparkles size={16} />
                Solve for 0
              </button>
            )}
            <button
              className="btn purple"
              disabled={disabled || s.picks.includes(-1) || s.conflict >= 0}
              onClick={() => act('check')}
            >
              <CheckCheck size={17} />
              Check case
            </button>
          </div>
        </>
      )}
    </div>
  );
}
