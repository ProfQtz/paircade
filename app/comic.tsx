'use client';
import { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Heart,
  Image as ImageIcon,
  LockKeyhole,
  MessageCircle,
  PenLine,
  Smile,
} from 'lucide-react';
import { stories, settings, moods, comicLimit, type Frame } from '@/lib/comic';
import { Avatar } from './bits';
import { NextStep } from './expanded';
import { ComicFrame, MoodIcon } from './comic-art';
import type { Context } from './play';

export function ComicScore({ m }: Context) {
  return (
    <span className="headMini">
      <Heart size={16} fill="#fb75a1" stroke="#cc3167" />
      {m.score} / 8
    </span>
  );
}
function ChooseFace({
  label,
  avatar,
  value,
  set,
}: {
  label: string;
  avatar: number;
  value: number;
  set: (n: number) => void;
}) {
  return (
    <div className="ccFaces" role="group" aria-label={label}>
      {moods.map((mood, i) => (
        <button
          type="button"
          aria-label={label + ', ' + mood}
          aria-pressed={value === i}
          onClick={() => set(i)}
          key={i}
        >
          <MoodIcon face={i} avatar={avatar} />
          <span>{mood}</span>
        </button>
      ))}
    </div>
  );
}
function Editor({ m, room, seat, send, busy }: Context) {
  const { setup } = m.comic!;
  const start = m.turn === seat;
  const [book, switchBook] = useState(m.comic!.book);
  const beat = stories[book].beats[m.round];
  const [setting, change] = useState(setup?.setting ?? beat[0]);
  const [mood, feel] = useState(-1),
    [guess, predict] = useState(-1),
    [line, write] = useState('');
  const self = room.players[seat],
    other = room.players[1 - seat];
  const preview: Frame = {
    setting,
    first: m.turn,
    caption: beat[1],
    opening: setup?.opening ?? line,
    reply: start ? '' : line,
    faces: start ? [mood, -1] : [guess, mood],
    guess,
  };
  const suggestions = start ? [beat[2], beat[3]] : [beat[4], beat[5]];
  return (
    <>
      <div className="ccTools">
        {start && !m.round ? (
          <label>
            <BookOpen size={16} />
            <select
              aria-label="Story"
              value={book}
              onChange={(e) => {
                const i = Number(e.target.value);
                switchBook(i);
                change(stories[i].beats[0][0]);
                write('');
              }}
            >
              {stories.map((s, i) => (
                <option key={i} value={i}>
                  {s.title}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        ) : (
          <strong>{stories[book].title}</strong>
        )}
        {start && (
          <label>
            <ImageIcon size={16} />
            <select aria-label="Setting" value={setting} onChange={(e) => change(Number(e.target.value))}>
              {settings.map((v, i) => (
                <option key={i} value={i}>
                  {v}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        )}
      </div>
      <ComicFrame frame={preview} n={m.round + 1} players={room.players} />
      <div className="comicTurn">
        <Avatar index={self.avatar} size={26} />
        <b>{self.name}</b> · {start ? 'Start the scene' : 'Write the reply'}
      </div>
      {start ? (
        <p className="ccTip">Choose your face in secret. Can {other.name} guess it from your line?</p>
      ) : (
        <>
          <p className="comicPrompt">Which face did {other.name} pick?</p>
          <ChooseFace avatar={other.avatar} label="My guess" value={guess} set={predict} />
        </>
      )}
      <div className="ccInput">
        <MessageCircle size={17} />
        <input
          value={line}
          aria-label={start ? 'Opening line' : 'Your reply'}
          maxLength={comicLimit}
          placeholder="Type or tap a line below"
          onChange={(e) => write(e.target.value)}
        />
        <small>{comicLimit - line.length}</small>
      </div>
      <div className="ccIdeas">
        {suggestions.map((v) => (
          <button key={v} onClick={() => write(v)} type="button" aria-pressed={line === v}>
            {v}
          </button>
        ))}
      </div>
      <span className="comicPrompt">
        <Smile size={17} />
        My expression
      </span>
      <ChooseFace avatar={self.avatar} label="My expression" value={mood} set={feel} />
      <button
        type="button"
        className="btn purple"
        disabled={busy || !line.trim() || mood < 0 || (!start && guess < 0)}
        onClick={() =>
          send({
            type: 'answer',
            answer: JSON.stringify(start ? { setting, book, line, mood } : { line, mood, guess }),
          })
        }
      >
        {start ? <LockKeyhole size={17} /> : <Check size={18} />}
        {start ? 'Lock in my line' : 'Reveal panel'}
      </button>
    </>
  );
}
export function ComicGame(ctx: Context) {
  const { m, room, seat } = ctx;
  const c = m.comic!,
    frame = c.log[m.round];
  const current = c.setup ? 1 - m.turn : m.turn;
  const first = room.players[m.turn];
  const book = stories[c.book];
  const history = (
    <div className="ccStrip">
      {c.log.map((f, i) => (
        <ComicFrame key={i} frame={f} players={room.players} n={i + 1} />
      ))}
    </div>
  );
  if (m.finished)
    return (
      <div className="ccStage">
        <h2>{book.title}</h2>
        <p role="status">You read {m.score} of 8 expressions together.</p>
        <p className="ccTip">Save to Memories below to turn your story into a printable comic.</p>
        {history}
      </div>
    );
  return (
    <div className="ccStage">
      {m.revealed ? (
        <>
          <h2>{m.correct ? 'You read it right!' : 'Plot twist!'}</h2>
          <ComicFrame frame={frame} players={room.players} n={m.round + 1} />
          <div className="ccReveal" role="status">
            <span>
              {first.name} chose <b>{moods[frame.faces[0]]}</b>
            </span>
            <span>
              {room.players[1 - m.turn].name} guessed <b>{moods[frame.guess]}</b>
            </span>
            {m.correct && (
              <strong>
                <Heart size={16} fill="currentColor" />
                +1 together
              </strong>
            )}
          </div>
          <NextStep {...ctx} />
        </>
      ) : current === seat ? (
        <Editor {...ctx} />
      ) : (
        <>
          <h2>{c.setup ? book.title : 'Your partner opens this panel'}</h2>
          {c.setup ? (
            <ComicFrame
              frame={{
                ...c.setup,
                caption: book.beats[m.round][1],
                first: m.turn,
                reply: '',
                faces: [Number(m.answers[seat]), -1],
                guess: -1,
              }}
              players={room.players}
              n={m.round + 1}
            />
          ) : (
            <img className="ccCover" alt="" src="/art/comic.webp" />
          )}
          <p className="comicTurn" role="status">
            <PenLine size={17} />
            {room.players[current].name} is writing {c.setup ? 'a reply' : 'the first line'}…
          </p>
        </>
      )}
      {!m.revealed && !!c.log.length && (
        <details className="ccPast">
          <summary>Read the story so far</summary>
          {history}
        </details>
      )}
    </div>
  );
}
