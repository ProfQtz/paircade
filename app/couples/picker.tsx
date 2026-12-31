'use client';

import { useState } from 'react';
import { Shuffle, Copy, Check, Undo2, Heart } from 'lucide-react';
import { pickNext, type Prompt, type DrawState } from '@/lib/prompt-picker';

const start: DrawState = { shown: [1], history: [1] };
export function Picker({ cards, split }: { cards: Prompt[]; split: boolean }) {
  const [draw, setDraw] = useState(start);
  const [notice, setNotice] = useState<{ number: number; copied: boolean; value: string } | null>(null);
  const card = cards[draw.history[draw.history.length - 1] - 1];
  const copied = notice?.number === card.number && notice.copied;
  function next(kind?: 'Truth' | 'Dare') {
    const pool = cards.filter((c) => !kind || c.text.startsWith(kind + ' — ')).map((c) => c.number);
    const random = Math.random();
    setDraw((state) => pickNext(state, pool, random));
    setNotice(null);
  }
  async function copy() {
    const url = window.location.origin + window.location.pathname + '#prompt-' + card.number;
    const value = card.text + '\n' + url;
    try {
      await navigator.clipboard.writeText(value);
      setNotice({ number: card.number, copied: true, value });
    } catch {
      setNotice({ number: card.number, copied: false, value });
    }
  }
  return (
    <div className="qPicker" role="region" aria-label="Pick a prompt">
      <div className="qBar">
        <span>
          <Heart size={17} fill="currentColor" aria-hidden />
          Card {card.number} of {cards.length}
        </span>
        <button type="button" onClick={copy} aria-label="Copy this prompt and its link">
          {copied ? <Check size={17} /> : <Copy size={17} />}
          <span role="status">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true" className="qText">
        <span>{card.group}</span>
        <p>{card.text}</p>
      </div>
      {notice?.number === card.number && !notice.copied && (
        <label className="qManual">
          Select and copy this prompt
          <textarea
            readOnly
            rows={4}
            onFocus={(event) => event.currentTarget.select()}
            value={notice.value}
          />
        </label>
      )}
      <div className="qButtons">
        <button
          type="button"
          className="qPrev"
          aria-label="Previous card"
          disabled={draw.history.length === 1}
          onClick={() => {
            setNotice(null);
            setDraw((s) => ({ ...s, history: s.history.slice(0, -1) }));
          }}
        >
          <Undo2 size={20} />
        </button>
        {split ? (
          <>
            <button onClick={() => next('Truth')} type="button">
              Truth
            </button>
            <button onClick={() => next('Dare')} type="button">
              Dare
            </button>
          </>
        ) : (
          <button onClick={() => next()} type="button">
            <Shuffle size={18} />
            Shuffle cards
          </button>
        )}
      </div>
    </div>
  );
}
