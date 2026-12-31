'use client';
import { useState } from 'react';
import { Check, Heart, LockKeyhole, MessagesSquare, Star, Trophy, Sparkles } from 'lucide-react';
import { perTheme, quizTheme, quizThemes, quizGame, unpack } from '@/lib/quiz';
import { Avatar, PixelStars } from './bits';
import { NextStep } from './expanded';
import type { Context } from './play';

export function QuizScore({ room, m }: Context) {
  return (
    <span
      className="headMini qzScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <Avatar index={room.players[0].avatar} size={22} />
      <b>{m.points.join(' – ')}</b>
      <Avatar index={room.players[1].avatar} size={22} />
    </span>
  );
}
export function QuizGame(ctx: Context) {
  const { m, room, seat, busy, send, local } = ctx,
    q = m.quiz!,
    theme = quizTheme(m),
    names = room.players.map((p) => p.name);
  const [mine, choose] = useState(-1),
    [prediction, guess] = useState(-1),
    [star, boost] = useState(false);
  const self = names[seat],
    other = names[1 - seat];
  const locked = m.answers[seat];
  if (m.finished)
    return (
      <div className="qzStage qzEnd" role="status">
        <Trophy size={43} color="#c98018" fill="#ffd75a" />
        <h2>
          {m.winner < 0 ? 'A perfect tie!' : names[m.winner] + ' wins!'} <PixelStars />
        </h2>
        <p>
          You chose the same answer{' '}
          <strong>
            {m.score} of {quizGame.rounds}
          </strong>{' '}
          times.
        </p>
        <div className="qzTable">
          <div>
            <b>Points</b>
            <b>{names[0]}</b>
            <b>{names[1]}</b>
          </div>
          {q.byTheme.map(([a, b], i) => (
            <div key={i}>
              <span>{quizThemes[i]}</span>
              <b className={a > b ? 'ahead' : ''}>{a}</b>
              <b className={a < b ? 'ahead' : ''}>{b}</b>
            </div>
          ))}
          <div>
            <b>Total</b>
            <b>{m.points[0]}</b>
            <b>{m.points[1]}</b>
          </div>
        </div>
      </div>
    );
  return (
    <div className="qzStage">
      <div className={'qzTheme qzT' + theme}>
        <Sparkles size={16} />
        {quizThemes[theme]}
        <span>
          {1 + (m.round % perTheme)}/{perTheme}
        </span>
      </div>
      <h2>{m.prompt}</h2>
      {m.revealed ? (
        <QuizReveal {...ctx} />
      ) : locked ? (
        <div role="status" className="qzLocked">
          <LockKeyhole size={26} />
          Answers locked in. Waiting for {other}…
        </div>
      ) : (
        <>
          <p className="qzHow">
            {local ? (
              <>
                <b>{self}, </b>pick
              </>
            ) : (
              'Pick'
            )}{' '}
            your answer and guess {other}’s.
          </p>
          <div className="qzChoices">
            <div className="qzRow qzHead" aria-hidden="true">
              <span>Choose one per column</span>
              {[seat, 1 - seat].map((i, j) => (
                <b key={i}>
                  <Avatar index={room.players[i].avatar} size={23} />
                  <span>{j === 0 ? 'Me' : other}</span>
                </b>
              ))}
            </div>
            {m.options.map((option, i) => (
              <div className="qzRow" key={i}>
                <span>{option}</span>
                {[mine, prediction].map((v, j) => (
                  <button
                    key={j}
                    aria-pressed={v === i}
                    disabled={busy}
                    aria-label={(j ? 'Guess for ' + other : 'My answer') + ', ' + option}
                    onClick={() => (j ? guess(i) : choose(i))}
                  >
                    <i>{v === i && <Check size={16} />}</i>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="qzActions">
            <button
              className="qzBet"
              aria-pressed={star}
              disabled={!q.stars[seat] || busy}
              onClick={() => boost(!star)}
            >
              <Star size={22} fill={q.stars[seat] ? '#ffcf4d' : 'none'} />
              <span>
                {q.stars[seat] ? (star ? 'Double points on' : 'Double my points') : 'No stars left'}
                {!!q.stars[seat] && (
                  <small>
                    {q.stars[seat]} {q.stars[seat] === 1 ? 'star' : 'stars'} left
                  </small>
                )}
              </span>
            </button>
            <button
              className="btn purple"
              disabled={busy || mine < 0 || prediction < 0}
              onClick={() => send({ type: 'answer', answer: '' + mine + prediction + Number(star) })}
            >
              <LockKeyhole size={16} />
              Lock in
            </button>
          </div>
        </>
      )}
    </div>
  );
}
function QuizReveal(ctx: Context) {
  const { m, room } = ctx,
    picks = m.answers.map((v) => unpack(v!));
  return (
    <div className="qzReveal" aria-live="polite">
      {m.correct && (
        <b className="qzMatch">
          <Heart size={16} fill="#f37697" /> Same answer!
        </b>
      )}
      <div className="qzCards">
        {picks.map(({ mine, prediction, star }, i) => {
          const right = prediction === picks[1 - i].mine;
          return (
            <div key={i}>
              <Avatar index={room.players[i].avatar} size={32} />
              <strong>{room.players[i].name}</strong>
              <b>{m.options[mine]}</b>
              <span>
                Guessed
                <br />
                {m.options[prediction]}
              </span>
              <strong className={right ? 'qzHit' : ''}>
                {star && <Star size={15} fill="#ffcf4d" />}
                {right ? (star ? '+2 points' : '+1 point') : '0 points'}
              </strong>
            </div>
          );
        })}
      </div>
      <div className="qzTalk">
        <MessagesSquare size={20} />
        <p>{m.quiz!.followUp}</p>
      </div>
      <NextStep {...ctx} />
    </div>
  );
}
