'use client';

import { useState } from 'react';
import { Paintbrush, Send, Star } from 'lucide-react';
import { similarity } from '@/lib/colour';
import { Locked, Result, Turn } from './expanded';
import { PixelStars } from './bits';
import type { Context } from './play';

function colour(value: string) {
  const [h, s, l] = value.split(',').map(Number);
  return `hsl(${h} ${s}% ${l}%)`;
}

// Describe the colour for screen readers without giving the painter its coordinates.
function describe(value: string) {
  const [h, s, l] = value.split(',').map(Number);
  if (l < 4) return 'Near black';
  if (l > 96) return 'Near white';
  const hues = [
    'red',
    'orange',
    'yellow',
    'lime',
    'green',
    'mint',
    'cyan',
    'sky blue',
    'blue',
    'violet',
    'magenta',
    'pink',
  ];
  const shade = l < 30 ? 'Dark' : l > 70 ? 'Light' : 'Mid-tone';
  const finish = s > 70 ? 'vivid' : s < 35 ? 'muted' : '';
  return [shade, s < 8 ? 'grey' : [finish, hues[Math.round(h / 30) % 12]].filter(Boolean).join(' ')].join(
    ' ',
  );
}

function Swatch({ value, label }: { value: string; label: string }) {
  return (
    <div
      className="paintSwatch"
      role="img"
      aria-label={label + ', ' + describe(value)}
      style={{ backgroundColor: colour(value) }}
    />
  );
}

function FinalPalette({ m }: Context) {
  const pairs = Array.from({ length: m.history.length / 3 }, (_, i) => {
    const [clue, target, guess] = m.history.slice(i * 3, i * 3 + 3);
    return { clue, target, guess, score: similarity(target, guess) };
  });
  const best = Math.max(...pairs.map((pair) => pair.score));
  return (
    <div className="endScene paintEnd">
      <h2>
        Our palette
        <PixelStars />
      </h2>
      <p>
        You averaged a <b>{Math.round(m.score / 6)}% match</b> across six shades.
      </p>
      <ul className="paintCollection">
        {pairs.map(({ clue, target, guess, score }, i) => (
          <li key={i}>
            <div className="paintCoin">
              <Swatch value={target} label="Original" />
              <Swatch value={guess} label="Mix" />
            </div>
            <span>{clue}</span>
            <b>
              {score === best && (
                <Star size={16} color="#ba770a" fill="#ffcf4e" aria-label="Closest match" />
              )}
              {score}%
            </b>
          </li>
        ))}
      </ul>
      <p>Each pair shows the original on the left and your mix on the right.</p>
    </div>
  );
}

function NameColour(ctx: Context) {
  const { m, send, busy } = ctx;
  const [clue, setClue] = useState('');
  const invalid = /[\p{N}#]/u.test(clue) || /^[a-f]{6}$/i.test(clue.trim());
  const canSend = !busy && clue.trim() && !invalid;
  return (
    <form
      className="paintStudio"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) send({ type: 'clue', items: [clue.trim()] });
      }}
    >
      <Turn ctx={ctx}>Give a clue</Turn>
      <h2 className="question">What would you call this colour?</h2>
      <Swatch value={m.target} label="Secret shade" />
      <label className="paintName">
        Your partner will mix a colour using only your clue.
        <input
          type="text"
          value={clue}
          autoComplete="off"
          maxLength={64}
          placeholder="Grandma’s strawberry jam"
          aria-label="Colour clue"
          aria-invalid={invalid}
          aria-describedby="paintTip"
          disabled={busy}
          onChange={(e) => setClue(e.target.value)}
        />
      </label>
      <p id="paintTip" className={invalid ? 'paintError' : ''} role="status">
        {invalid ? 'Remove any numbers or colour codes.' : 'Use words only. No numbers or colour codes.'}
      </p>
      <button type="submit" disabled={!canSend} className="btn purple">
        <Send size={18} /> Send clue
      </button>
    </form>
  );
}

function MixColour(ctx: Context) {
  const { m, send, busy } = ctx;
  const [h, hue] = useState(240);
  const [s, saturation] = useState(65);
  const [l, lightness] = useState(60);
  const value = [h, s, l].join(',');
  const controls = [
    { title: 'Hue', max: 359, n: h, set: hue, stops: '#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00' },
    {
      title: 'Saturation',
      max: 100,
      n: s,
      set: saturation,
      stops: `hsl(${h} 0% ${l}%),hsl(${h} 100% ${l}%)`,
    },
    { title: 'Lightness', max: 100, n: l, set: lightness, stops: `#000,hsl(${h} ${s}% 50%),#fff` },
  ];
  return (
    <div className="paintStudio">
      <Turn ctx={ctx}>Mix the shade</Turn>
      <h2 className="question">“{m.clue}”</h2>
      <Swatch value={value} label="Your mix" />
      <div className="paintSliders">
        {controls.map(({ title, max, n, set, stops }) => (
          <label key={title}>
            {title}
            <input
              type="range"
              min={0}
              max={max}
              value={n}
              aria-valuetext={String(n) + (max === 359 ? ' degrees' : '%') + ', ' + describe(value)}
              style={{ backgroundImage: 'linear-gradient(to right,' + stops + ')' }}
              disabled={busy}
              onChange={(e) => set(e.currentTarget.valueAsNumber)}
            />
          </label>
        ))}
      </div>
      <button
        className="btn purple"
        disabled={busy}
        onClick={() => send({ type: 'answer', answer: value })}
      >
        <Paintbrush size={18} /> Lock in my mix
      </button>
    </div>
  );
}

export function ColourCrush(ctx: Context) {
  const { m, seat, room } = ctx;
  const partner = room.players[1 - seat].name;
  if (m.finished) return <FinalPalette {...ctx} />;
  if (m.revealed) {
    const guess = m.answers[1 - m.turn]!;
    return (
      <Result ctx={ctx} title={similarity(m.target, guess) + '% match!'}>
        <div className="paintStudio">
          <p className="paintClue">“{m.clue}”</p>
          <div className="paintPair">
            <div>
              <Swatch label="Original" value={m.target} />
              <b>Original</b>
            </div>
            <div>
              <Swatch label="Your mix" value={guess} />
              <b>Your mix</b>
            </div>
          </div>
        </div>
      </Result>
    );
  }
  if (m.turn === seat)
    return m.clue ? <Locked ctx={ctx}>{partner} is mixing your shade…</Locked> : <NameColour {...ctx} />;
  return m.clue ? <MixColour {...ctx} /> : <Locked ctx={ctx}>{partner} is naming a colour…</Locked>;
}
