'use client';
import { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Heart,
  LockKeyhole,
  PenLine,
  RotateCcw,
  Shuffle,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  beginRun,
  drawPrompt,
  letterPrompts,
  notePrompts,
  messageForCopy,
  questions,
  stages,
  moods,
  results,
  scenarios,
  themes,
} from '@/lib/connection-tools';

function CopyButton({
  value,
  label,
  disabled = false,
}: {
  value: string;
  label: string;
  disabled?: boolean;
}) {
  const [status, setStatus] = useState<{ value: string; copied: boolean }>();
  const same = status?.value === value;
  const copied = same && status?.copied;
  const manual = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus({ value, copied: true });
    } catch {
      setStatus({ value, copied: false });
      requestAnimationFrame(() => manual.current?.select());
    }
  }
  return (
    <>
      <button type="button" disabled={disabled} className="cnButton cnCopy" aria-label={label} onClick={copy}>
        {copied ? <Check size={18} /> : <Copy size={18} />}
        <span role="status">{copied ? 'Copied' : label}</span>
      </button>
      {same && !copied && (
        <label className="cnManual">
          Select and copy this text
          <textarea readOnly ref={manual} rows={4} onFocus={(e) => e.currentTarget.select()} value={value} />
        </label>
      )}
    </>
  );
}

function Filter({
  label,
  all,
  options,
  active,
  onChange,
}: {
  label: string;
  all: string;
  options: string[];
  active: string;
  onChange: (name: string) => void;
}) {
  return (
    <label className="cnFilter">
      {label}
      <span>
        <select value={active} onChange={(e) => onChange(e.currentTarget.value)}>
          <option value="">{all}</option>
          {options.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <ChevronDown size={18} aria-hidden="true" />
      </span>
    </label>
  );
}

function useDraw() {
  const [draw, setDraw] = useState(() => beginRun(0));
  const index = draw.history[draw.history.length - 1];
  function choose(id: number) {
    setDraw(beginRun(id));
  }
  function shuffle(pool: number[], newFilter = false) {
    const random = Math.random();
    setDraw((s) => drawPrompt(s, pool, random, newFilter));
  }
  function back() {
    setDraw((s) => (s.history.length < 2 ? s : { ...s, history: s.history.slice(0, -1) }));
  }
  return { index, choose, shuffle, back, canGoBack: draw.history.length > 1 };
}

function Browse({
  title,
  intro,
  topics,
  labels,
  pool,
  open,
}: {
  title: string;
  intro: string;
  topics: string[];
  labels: string[];
  pool: (topic: string) => number[];
  open: (id: number) => void;
}) {
  return (
    <div className="cnBrowse">
      <h2>{title}</h2>
      <p>{intro}</p>
      {topics.map((t) => {
        const indices = pool(t);
        return (
          <details key={t}>
            <summary>
              {t}
              <span>{indices.length}</span>
            </summary>
            {indices.map((i) => (
              <button key={i} onClick={() => open(i)}>
                {labels[i]}
              </button>
            ))}
          </details>
        );
      })}
    </div>
  );
}

function Writer({ letter }: { letter: boolean }) {
  const prompts = letter ? letterPrompts : notePrompts;
  const topics = Array.from(new Set(prompts.map((p) => p.topic)));
  const [topic, setTopic] = useState('');
  const { index, choose, shuffle, back, canGoBack } = useDraw();
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const saved = Object.keys(drafts)
    .map(Number)
    .filter((i) => drafts[i].trim() && drafts[i].trim() !== prompts[i].start.trim());
  const prompt = prompts[index];
  const draft = drafts[index] ?? prompt.start;
  const panel = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const pool = (name: string) => prompts.flatMap((p, i) => (!name || name === p.topic ? [i] : []));
  const available = pool(topic);
  const canCopy = !!draft.trim() && draft.trim() !== prompt.start.trim();
  function write(text: string) {
    setDrafts((old) => ({ ...old, [index]: text }));
  }
  function open(i: number) {
    choose(i);
    if (topic && prompts[i].topic !== topic) setTopic('');
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: 'start' });
  }
  return (
    <div className="cnWrap">
      <div className="cnBox" tabIndex={-1} ref={panel}>
        <div className="cnBar">
          <Filter
            label={letter ? 'Occasion' : 'Note style'}
            all={letter ? 'All occasions' : 'All styles'}
            options={topics}
            active={topic}
            onChange={(name) => {
              setTopic(name);
              shuffle(pool(name), true);
            }}
          />
          <div className="cnButtons">
            <button
              className="cnButton cnSquare"
              disabled={!canGoBack}
              onClick={back}
              aria-label="Previous idea"
            >
              <Undo2 size={19} />
            </button>
            <button className="cnButton" onClick={() => shuffle(available)}>
              <Shuffle size={18} />
              Shuffle ideas
            </button>
          </div>
        </div>
        <div className="cnWriting">
          <div className="cnPaper" aria-live="polite" aria-atomic="true">
            <div className="cnCaption">
              <Heart size={16} fill="currentColor" /> {prompt.topic}
            </div>
            <h2>{prompt.title}</h2>
            <h3>{letter ? 'Example letter' : 'Example note'}</h3>
            <p>{prompt.example}</p>
          </div>
          <div className="cnEditor">
            <label>
              <span className="cnCaption">
                <PenLine size={17} />
                {letter ? 'Your letter' : 'Your note'}
              </span>
              <textarea
                autoComplete="off"
                ref={editor}
                rows={6}
                value={draft}
                placeholder={
                  letter ? 'Tell them what you’d do if you were there…' : 'Write a note in your own words…'
                }
                onChange={(e) => write(e.currentTarget.value)}
              />
            </label>
            <div className="cnButtons">
              {!canCopy && (
                <button
                  className="cnButton cnSoft"
                  onClick={() => {
                    write(prompt.example);
                    editor.current?.focus();
                  }}
                >
                  Use example
                </button>
              )}
              <CopyButton
                key={index}
                disabled={!canCopy}
                value={messageForCopy(prompt, draft, letter)}
                label={letter ? 'Copy letter' : 'Copy note'}
              />
            </div>
            <small>
              {letter ? 'The copy includes the “Open when” heading. ' : ''}Drafts stay here while you browse
              ideas. Copy them before you leave or refresh.
            </small>
          </div>
        </div>
      </div>
      {saved.length > 0 && (
        <div className="cnBrowse cnDrafts">
          <details>
            <summary>Your drafts ({saved.length})</summary>
            {saved.map((i) => (
              <button key={i} onClick={() => open(i)}>
                {prompts[i].title}
              </button>
            ))}
          </details>
        </div>
      )}
      <Browse
        title={letter ? 'Browse all 72 letter ideas' : 'Browse all 100 love note starters'}
        intro="Choose a line to open it in the editor."
        topics={topics}
        labels={prompts.map((p) => p.title)}
        pool={pool}
        open={open}
      />
    </div>
  );
}
export function Letters() {
  return <Writer letter />;
}
export function Notes() {
  return <Writer letter={false} />;
}

export function QuestionsPicker() {
  const [stage, setStage] = useState('');
  const [mood, setMood] = useState('');
  const { index, choose, shuffle, back, canGoBack } = useDraw();
  const panel = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(false);
  const card = questions[index];
  const pool = (s: string, m: string) =>
    questions.flatMap((q, i) => ((!s || s === q.stage) && (!m || m === q.mood) ? [i] : []));
  const available = pool(stage, mood);
  function change(s: string, m: string) {
    setStage(s);
    setMood(m);
    setFollow(false);
    shuffle(pool(s, m), true);
  }
  return (
    <div className="cnWrap">
      <div className="cnBox" tabIndex={-1} ref={panel}>
        <div className="cnBar">
          <Filter
            label="Relationship stage"
            all="All stages"
            active={stage}
            options={stages}
            onChange={(s) => change(s, mood)}
          />
          <Filter
            label="Mood"
            all="Any mood"
            active={mood}
            options={moods}
            onChange={(m) => change(stage, m)}
          />
        </div>
        <div className="cnPaper cnQuestion">
          <div className="cnCaption">
            <Heart fill="currentColor" size={16} />
            {card.stage} · {card.mood}
          </div>
          <h2 aria-live="polite">{card.text}</h2>
          <button className="cnButton cnSoft" aria-expanded={follow} onClick={() => setFollow(!follow)}>
            <Sparkles size={18} />
            {follow ? 'Hide follow-up' : 'Ask a follow-up'}
          </button>
          {follow && <p>{card.follow}</p>}
        </div>
        <div className="cnButtons cnQuestionActions">
          <button
            className="cnButton cnSquare"
            disabled={!canGoBack}
            onClick={() => {
              back();
              setFollow(false);
            }}
            aria-label="Previous question"
          >
            <Undo2 size={19} />
          </button>
          <button
            className="cnButton"
            onClick={() => {
              shuffle(available);
              setFollow(false);
            }}
          >
            <Shuffle size={18} />
            Next question
          </button>
          <CopyButton
            key={index}
            label="Copy question"
            value={card.text + (follow ? '\n' + card.follow : '')}
          />
        </div>
        <small className="cnPool">
          {available.length} questions in this mix. Shuffle through them all before a repeat.
        </small>
      </div>
      <Browse
        title="Browse all 75 questions"
        intro="Pick one to see a follow-up and shuffle more from the same stage."
        topics={stages}
        labels={questions.map((q) => q.text)}
        pool={(s) => pool(s, '')}
        open={(i) => {
          setStage(questions[i].stage);
          setMood('');
          setFollow(false);
          choose(i);
          panel.current?.focus({ preventScroll: true });
          panel.current?.scrollIntoView({ block: 'start' });
        }}
      />
    </div>
  );
}

type Phase = 'first' | 'handover' | 'second' | 'ready' | 'reveal';
export function Compatibility() {
  const [phase, setPhase] = useState<Phase>('first');
  const [a, setA] = useState<number[]>([]);
  const [b, setB] = useState<number[]>([]);
  const [number, setNumber] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const first = phase === 'first';
  const picks = first ? a : b;
  const prompt = scenarios[number];
  const last = number === scenarios.length - 1;
  function refocus() {
    requestAnimationFrame(() => {
      const panel = box.current;
      if (!panel) return;
      panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
      if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: 'start' });
    });
  }
  function move(to: Phase) {
    setPhase(to);
    setNumber(0);
    setConfirm(false);
    refocus();
  }
  function next() {
    if (last) move(first ? 'handover' : 'ready');
    else {
      setNumber(number + 1);
      refocus();
    }
  }
  function restart() {
    setA([]);
    setB([]);
    move('first');
  }
  function pick(i: number) {
    const nextPicks = picks.slice();
    nextPicks[number] = i;
    if (first) setA(nextPicks);
    else setB(nextPicks);
  }
  return (
    <div className="cnWrap">
      <div className="cnBox cnQuiz" ref={box}>
        {confirm ? (
          <div className="cnHandover">
            <h2 tabIndex={-1}>Clear both sets of answers?</h2>
            <div className="cnButtons">
              <button
                className="cnButton cnSoft"
                onClick={() => {
                  setConfirm(false);
                  refocus();
                }}
              >
                Keep playing
              </button>
              <button className="cnButton" onClick={restart}>
                Clear and restart
              </button>
            </div>
          </div>
        ) : (
          <>
            {phase === 'handover' || phase === 'ready' ? (
              <div className="cnHandover">
                <LockKeyhole size={32} />
                <h2 tabIndex={-1}>
                  {phase === 'handover' ? 'Pass the device to Player 2' : 'Ready to compare?'}
                </h2>
                <p>
                  {phase === 'handover'
                    ? 'Player 1’s answers are hidden. Player 2, choose what you’d actually like, even if you suspect your partner picked something different.'
                    : 'Both turns are complete. Get together before revealing your choices and date idea.'}
                </p>
                <button className="cnButton" onClick={() => move(phase === 'handover' ? 'second' : 'reveal')}>
                  {phase === 'handover' ? 'Start Player 2’s turn' : 'Reveal our results'}
                </button>
              </div>
            ) : phase === 'reveal' ? (
              <QuizResults a={a} b={b} />
            ) : (
              <>
                <div className="cnQuizTop">
                  <span>
                    Player {first ? 1 : 2} · {themes[Math.floor(number / 3)]}
                  </span>
                  <span>
                    {number + 1} of {scenarios.length}
                  </span>
                </div>
                <div aria-hidden="true" className="cnProgress">
                  <div style={{ width: ((number + 1) * 100) / scenarios.length + '%' }} />
                </div>
                <h2 tabIndex={-1}>{prompt.text}</h2>
                <div key={phase + number} className="cnAnswers">
                  {prompt.answers.map((answer, i) => (
                    <button key={i} aria-pressed={picks[number] === i} onClick={() => pick(i)}>
                      <span aria-hidden="true">{picks[number] === i ? <Check size={19} /> : 'ABC'[i]}</span>
                      {answer}
                    </button>
                  ))}
                </div>
                <div className="cnButtons">
                  <button
                    className="cnButton cnSoft"
                    disabled={!number}
                    onClick={() => {
                      setNumber(number - 1);
                      refocus();
                    }}
                  >
                    Back
                  </button>
                  <button className="cnButton" disabled={picks[number] === undefined} onClick={next}>
                    {last ? 'Finish my turn' : 'Next question'}
                  </button>
                </div>
                <small>
                  {first
                    ? 'Answer privately, then pass the device after question 12.'
                    : 'After question 12, you can reveal your answers together.'}{' '}
                  Answers only last until you restart, refresh or leave this page.
                </small>
              </>
            )}
            {(a.length > 0 || phase !== 'first') && (
              <button
                className="cnReset"
                onClick={() => {
                  if (phase === 'reveal') restart();
                  else {
                    setConfirm(true);
                    refocus();
                  }
                }}
              >
                <RotateCcw size={16} /> {phase === 'reveal' ? 'Start again' : 'Restart quiz'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
function QuizResults({ a, b }: { a: number[]; b: number[] }) {
  const { count, breakdown, plan, firstDifference } = results(a, b);
  return (
    <>
      <div className="cnPaper">
        <div className="cnCaption">
          <Heart size={16} fill="currentColor" />
          Your shared picks
        </div>
        <h2 tabIndex={-1}>
          You matched on {count} of {scenarios.length}
        </h2>
        <p>
          {firstDifference < 0
            ? 'Every pick matched. Compare what drew each of you to the same answers.'
            : 'Different picks give you something to explore together. There’s no target score.'}
        </p>
        <h3>A date to try together</h3>
        <p>{plan}</p>
      </div>
      <div className="cnBreakdown">
        {breakdown.map(({ theme, score }) => (
          <div key={theme}>
            {theme}
            <b>{score} of 3</b>
          </div>
        ))}
      </div>
      <h3>Compare your answers</h3>
      {scenarios.map((q, i) => (
        <details className="cnReview" key={i} open={i === (firstDifference < 0 ? 0 : firstDifference)}>
          <summary>
            {i + 1}. {q.text}
          </summary>
          <p>
            <b>Player 1</b> · {q.answers[a[i]]}
          </p>
          <p>
            <b>Player 2</b> · {q.answers[b[i]]}
          </p>
          <p className="cnPrompt">
            <b>Talk about it</b> · {q.follow}
          </p>
        </details>
      ))}
    </>
  );
}
