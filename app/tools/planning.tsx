'use client';
import { useState, useEffect, useRef } from 'react';
import { Check, Clipboard, Printer, RotateCcw, Shuffle, Heart, Plus, X } from 'lucide-react';
import {
  plans,
  settings,
  moods,
  fits,
  shuffled,
  spinTarget,
  wheels,
  squares,
  bingoCard,
  wins,
} from '@/lib/date-planner';
import { brandName } from '@/lib/brand';

function Copy({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<'copied' | 'manual' | null>(null);
  useEffect(() => {
    setStatus(null);
  }, [text]);
  return (
    <div className="plCopy">
      <button
        type="button"
        className="plSoft"
        aria-label={label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setStatus('copied');
          } catch {
            setStatus('manual');
          }
        }}
      >
        <Clipboard size={16} />
        <span role="status">{status === 'copied' ? 'Copied' : label}</span>
      </button>
      {status === 'manual' && (
        <label>
          Select and copy
          <textarea readOnly value={text} onFocus={(e) => e.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}

const initial = { place: '', mood: '', time: 90, budget: 30 };
export function DateIdeas() {
  const [filters, set] = useState(initial);
  const [chosen, choose] = useState([plans[2], plans[27], plans[40]]);
  const { place, mood, time, budget } = filters;
  const pool = plans.filter((p) => fits(p, place, mood, time, budget));
  function draw(next: typeof initial) {
    const options = shuffled(plans.filter((p) => fits(p, next.place, next.mood, next.time, next.budget)));
    let result = [
      ...options.filter((p) => !chosen.includes(p)),
      ...options.filter((p) => chosen.includes(p)),
    ].slice(0, 3);
    if (result[0] === chosen[0]) result.push(result.shift()!);
    set(next);
    choose(result);
  }
  return (
    <div className="plTool">
      <div className="plFilters">
        <label>
          Where
          <select value={place} onChange={(e) => draw({ ...filters, place: e.target.value })}>
            <option value="">Anywhere</option>
            {settings.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Mood
          <select value={mood} onChange={(e) => draw({ ...filters, mood: e.target.value })}>
            <option value="">Any mood</option>
            {moods.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Time available
          <select value={time} onChange={(e) => draw({ ...filters, time: +e.target.value })}>
            {[15, 30, 60, 90].map((t) => (
              <option key={t} value={t}>
                {t} minutes
              </option>
            ))}
          </select>
        </label>
        <label>
          Budget for two
          <select value={budget} onChange={(e) => draw({ ...filters, budget: +e.target.value })}>
            {[0, 10, 30].map((t) => (
              <option key={t} value={t}>
                {t ? 'Up to £' + t : 'Free'}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="plRow">
        <button className="plAction" onClick={() => draw(filters)}>
          <Shuffle size={18} />
          {pool.length > 3 ? 'Shuffle dates' : 'Shuffle order'}
        </button>
        <span role="status">{pool.length} ideas fit</span>
        <button className="plBare" onClick={() => draw(initial)}>
          Reset filters
        </button>
      </div>
      <div className="plResults" aria-live="polite">
        {chosen.map((p) => (
          <section key={p.title}>
            <small>
              {p.place} · {p.min} min · {p.cost ? '£' + p.cost : 'Free'}
            </small>
            <h2>{p.title}</h2>
            <p>{p.how}</p>
            <Copy label="Copy plan" text={p.title + ' · ' + p.place + ' · ' + p.min + ' min\n' + p.how} />
          </section>
        ))}
      </div>
    </div>
  );
}

const colours = ['#5930bd', '#ac285c', '#146962', '#6940c5', '#953868', '#245885', '#953876', '#146962'];
function Disc({ list, angle, spinning }: { list: string[]; angle: number; spinning: boolean }) {
  const n = list.length,
    step = 360 / Math.max(n, 1);
  const pos = (degrees: number) =>
    [180 + 172 * Math.sin((Math.PI * degrees) / 180), 180 - 172 * Math.cos((Math.PI * degrees) / 180)]
      .map((x) => x.toFixed(3))
      .join(' ');
  return (
    <div className="plDisc">
      <svg
        viewBox="0 0 360 360"
        aria-hidden="true"
        className={spinning ? 'turning' : ''}
        style={{ transform: 'rotate(' + angle + 'deg)' }}
      >
        {list.map((label, i) => {
          const degrees = (i + 0.5) * step - 90,
            flip = degrees > 90 && degrees < 270;
          const lines =
            label.length <= 13 ? [label] : [label.slice(0, 13).replace(/\s+\S*$/, '') || label.slice(0, 13)];
          if (lines[0] !== label) lines.push(label.slice(lines[0].length).trim());
          return (
            <g key={i}>
              {n === 1 ? (
                <circle cx="180" cy="180" r="172" fill={colours[0]} />
              ) : (
                <path
                  d={'M180 180L' + pos(i * step) + ' A172 172 0 0 1 ' + pos((i + 1) * step) + 'Z'}
                  fill={colours[i]}
                  stroke="white"
                  strokeWidth={2}
                />
              )}
              <g
                transform={
                  'rotate(' + degrees + ' 180 180) translate(286 180) rotate(' + (flip ? 180 : 0) + ')'
                }
              >
                {lines.map((line, k) => (
                  <text
                    key={k}
                    x="0"
                    y={5 + (lines.length === 1 ? 0 : k ? 9 : -9)}
                    textAnchor="middle"
                    fill="#fff"
                    fontWeight="850"
                    fontSize={line.length > 12 ? 12 : 14}
                    textLength={line.length > 12 ? 106 : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {line}
                  </text>
                ))}
              </g>
            </g>
          );
        })}
      </svg>
      <div className="plHub">
        <Heart fill="#ff6890" size={24} color="#63224e" />
      </div>
    </div>
  );
}
export function DateWheel() {
  const [preset, select] = useState<string>('Stay in');
  const [list, setList] = useState(wheels['Stay in']);
  const [entry, edit] = useState('');
  const [history, record] = useState<string[]>([]);
  const [angle, rotate] = useState(0);
  const [spinning, setSpin] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function update(next: string[], name = 'Custom') {
    setList(next);
    select(name);
    record([]);
    rotate(0);
    edit('');
  }
  const duplicate = list.some((x) => x.toLowerCase() === entry.trim().toLowerCase());
  function spin() {
    if (spinning || list.length < 2) return;
    const fresh = list.filter((x) => !history.includes(x));
    const pool = fresh.length ? fresh : list.filter((x) => x !== history[0]);
    const result = shuffled(pool)[0];
    setSpin(true);
    rotate(spinTarget(angle, list.indexOf(result), list.length));
    timer.current = setTimeout(
      () => {
        record((old) => [result, ...(fresh.length ? old : [])]);
        setSpin(false);
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2710,
    );
  }
  return (
    <div className="plTool plWheel">
      <div className="plSpin">
        <Disc list={list} angle={angle} spinning={spinning} />
        <div aria-live="polite" className="plResult">
          {spinning
            ? 'Spinning…'
            : history.length
              ? history[0]
              : list.length < 2
                ? 'Add at least two options'
                : 'Ready when you are'}
        </div>
        <div className="plRow">
          <button onClick={spin} disabled={spinning || list.length < 2} className="plAction">
            <RotateCcw size={18} />
            {history.length ? 'Spin again' : 'Spin the wheel'}
          </button>
          {!!history.length && !spinning && <Copy text={history[0]} label="Copy pick" />}
        </div>
        {history.length > 1 && <p>Earlier picks · {history.slice(1).join(' · ')}</p>}
      </div>
      <div className="plChoices">
        <h2>On the wheel</h2>
        <div className="plRow">
          {Object.entries(wheels).map(([name, values]) => (
            <button
              key={name}
              className="plSoft"
              aria-pressed={preset === name}
              disabled={spinning}
              onClick={() => update(values, name)}
            >
              {name}
            </button>
          ))}
          <button className="plBare" disabled={spinning} onClick={() => update([])}>
            Start empty
          </button>
        </div>
        <ul>
          {list.map((value, i) => (
            <li key={value}>
              <span style={{ background: colours[i] }} />
              {value}
              <button
                aria-label={'Remove ' + value}
                disabled={spinning}
                onClick={() => update(list.filter((x) => x !== value))}
              >
                <X size={18} />
              </button>
            </li>
          ))}
        </ul>
        {list.length < 8 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (entry.trim() && !duplicate && !spinning) update([...list, entry.trim()]);
            }}
          >
            <div className="plAdd">
              <input
                aria-label="Your date idea"
                maxLength={24}
                disabled={spinning}
                value={entry}
                placeholder="Your date idea"
                onChange={(e) => edit(e.target.value)}
              />
              <button className="plSoft" type="submit" disabled={!entry.trim() || spinning || duplicate}>
                <Plus size={17} />
                Add
              </button>
            </div>
            {duplicate && <p role="status">Already on the wheel.</p>}
          </form>
        ) : (
          <p>Remove an option to add your own. The wheel fits eight.</p>
        )}
        <p className="plHint">
          Every idea gets a turn before the wheel repeats. Editing starts a fresh round.
        </p>
      </div>
    </div>
  );
}

type Theme = keyof typeof squares;
type Board = { theme: Theme; card: string[]; marked: number[] };
export function DateBingo() {
  const [board, change] = useState<Board>(() => ({
    theme: 'At home',
    card: bingoCard(squares['At home'], false),
    marked: [],
  }));
  const [undo, save] = useState<Board | null>(null);
  const { theme, card, marked } = board;
  const scored = wins(marked);
  function replace(t: Theme, shuffle: boolean) {
    save(board);
    change({ theme: t, card: shuffle ? bingoCard(squares[t]) : card, marked: [] });
  }
  return (
    <div className="plTool plBingo">
      <div className="plRow plBingoHeader">
        <label>
          Theme
          <select value={theme} onChange={(e) => replace(e.target.value as Theme, true)}>
            {Object.keys(squares).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <button className="plSoft" onClick={() => replace(theme, true)}>
          <Shuffle size={18} />
          New card
        </button>
        <button className="plAction" onClick={() => window.print()}>
          <Printer size={18} />
          Print card
        </button>
      </div>
      <div className="plPrintName">
        <b>{brandName}</b> · {theme} · Five in a row, column or diagonal
      </div>
      <div className="plScore" role="status">
        {scored.length
          ? 'Bingo! ' + scored.length + (scored.length === 1 ? ' line' : ' lines')
          : 'Mark five in a row'}{' '}
        · {marked.length} of 24
      </div>
      <div className="plGrid">
        {card.map((label, i) => {
          const on = marked.includes(i);
          return (
            <button
              key={i}
              disabled={i === 12}
              aria-label={label}
              aria-pressed={on || i === 12}
              className={scored.some((group) => group.includes(i)) ? 'complete' : ''}
              onClick={() => {
                save(board);
                change({ ...board, marked: on ? marked.filter((v) => v !== i) : [...marked, i] });
              }}
            >
              {i === 12 ? (
                <Heart size={24} fill="currentColor" />
              ) : (
                <>
                  {on && <Check size={16} />}
                  {label}
                </>
              )}
            </button>
          );
        })}
      </div>
      <div className="plRow">
        <button
          className="plBare"
          disabled={!undo}
          onClick={() => {
            if (undo) change(undo);
            save(null);
          }}
        >
          Undo last change
        </button>
        <button className="plBare" disabled={!marked.length} onClick={() => replace(theme, false)}>
          Clear marks
        </button>
      </div>
    </div>
  );
}
