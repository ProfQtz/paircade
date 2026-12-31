'use client';
import { editions } from '@/lib/length';
import { Check, ChevronRight, HeartOff } from 'lucide-react';
import { endings, modesFor, type Activity } from '@/lib/catalogue';
import { info, type GameId } from '@/lib/games';

const modeHints: Partial<Record<GameId, string>> = {
  sprint: 'Live play',
  draw: '4 choices',
  quiz: 'Duel',
  know: 'Team up',
};

export function GamePreview({
  id,
  choose,
  quick,
  setQuick,
  busy,
}: {
  id: GameId;
  choose: (id: GameId) => void;
  quick: boolean;
  setQuick: (v: boolean) => void;
  busy: boolean;
}) {
  const modes = modesFor(id);
  const game = info(id);
  const edition = editions[id];
  if (edition)
    return (
      <>
        <div role="group" aria-label="Choose a mode" className="modeChoices">
          {[true, false].map((short) => (
            <button
              type="button"
              key={String(short)}
              aria-pressed={short === quick}
              disabled={busy}
              onClick={() => setQuick(short)}
            >
              <span>{short ? edition.name : edition.classic}</span>
              <small>{short ? edition.min : game.min} min</small>
              {quick === short && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <p className="variantHint" aria-live="polite">
          {quick ? edition.hook : game.rules.split('. ')[0] + '.'}
        </p>
        <details className="modeRules">
          <summary>How to play</summary>
          <p>{quick ? edition.rules : game.rules}</p>
        </details>
      </>
    );
  if (modes.length === 1) return <p>{game.rules}</p>;
  return (
    <>
      <div role="group" aria-label="Choose a mode" className="modeChoices">
        {modes.map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={key === id}
            disabled={busy}
            onClick={() => choose(key)}
          >
            <span>{info(key).title}</span>
            <small>
              {modeHints[key]} · {info(key).min}&nbsp;min
            </small>
            {key === id && <Check size={16} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <details className="modeRules">
        <summary>How to play</summary>
        <p>{game.rules}</p>
      </details>
    </>
  );
}

const descriptions = { notes: 'Swap five secret messages', date: 'Plan your next date together' };
export function DateEndings({
  choose,
  busy = false,
  ids = endings,
  remove,
}: {
  choose: (id: Activity) => void;
  busy?: boolean;
  ids?: readonly Activity[];
  remove?: (id: Activity) => void;
}) {
  if (!ids.length) return null;
  return (
    <section className="dateEndings" aria-label="Date activities">
      <h3>Finish your date</h3>
      <div className="endingList">
        {ids.map((id) => (
          <div className="endingItem" key={id}>
            <button type="button" disabled={busy} onClick={() => choose(id)}>
              <img width="60" height="52" src={'/art/' + id + '.webp'} alt="" loading="lazy" />
              <span>
                {info(id).title}
                <small>
                  {descriptions[id]} · {info(id).min}&nbsp;min
                </small>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
            {remove && (
              <button
                type="button"
                className="removeEnding"
                onClick={() => remove(id)}
                aria-label={'Remove from favourites, ' + info(id).title}
              >
                <HeartOff size={18} />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
