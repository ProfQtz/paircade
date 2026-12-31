'use client';
import { useState } from 'react';
import { Check, CheckCircle2, Eye, Heart, LockKeyhole, Star, Ticket, Trophy } from 'lucide-react';
import { bingoIdea, bingoTurns, completeLines, bingoIsOut, newBingoLines } from '@/lib/bingo';
import type { Context } from './play';
import { CopyResult, NextStep } from './expanded';
import { Avatar } from './bits';

export function BingoScore({ room, m }: Context) {
  return (
    <span
      className="headMini blScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <Ticket size={17} fill="#ffdc95" color="#9e552c" />
      <b>{m.points[0]}</b>–<b>{m.points[1]}</b>
    </span>
  );
}
function TicketBoard({ ctx, player, pick }: { ctx: Context; player: number; pick: number }) {
  const { room, m } = ctx;
  const s = m.bingo!,
    p = room.players[player],
    card = s.cards[player];
  const won = completeLines(card, s.stamps);
  const stripe = new Set(won.flat());
  const result = m.revealed ? s.log[m.round] : undefined;
  return (
    <div className={'blTicket blPlayer' + player}>
      <div className="blName">
        <Avatar index={p.avatar} size={25} />
        <strong>{p.name}</strong>
        {m.turn === player && <Star size={16} color="#80500f" fill="#ffca30" aria-label="Breaks ties" />}
        <b>{m.points[player]}</b>
      </div>
      <div className="blGrid" role="group" aria-label={p.name + '’s bingo card'}>
        {card.map((n, i) => {
          const marked = s.stamps.includes(n),
            option = s.offers.indexOf(n),
            item = bingoIdea(n);
          const current = result?.stamp === n,
            chosen = !m.revealed && option >= 0 && option === pick;
          const caption = [
            item.title,
            stripe.has(i) ? 'bingo' : marked ? 'stamped' : option >= 0 ? 'on offer' : '',
            current ? 'new stamp' : '',
          ]
            .filter(Boolean)
            .join(', ');
          return (
            <span
              key={n}
              title={caption}
              role="img"
              aria-label={caption}
              className={[
                'blIcon',
                !m.revealed && option >= 0 ? 'blOffer' : '',
                chosen ? 'blChosen' : '',
                marked ? 'blMarked' : '',
                stripe.has(i) ? 'blLine' : '',
                current ? 'blJust' : '',
              ].join(' ')}
            >
              <span aria-hidden="true">{item.icon}</span>
              {marked ? <Check size={13} strokeWidth={4} aria-hidden="true" /> : null}
            </span>
          );
        })}
      </div>
      {result && (
        <div className="blEarned">
          +{result.gain[player]} {result.gain[player] === 1 ? 'pt' : 'pts'}
          {result.lines[player] > 0 && (
            <strong> · {result.lines[player] === 1 ? 'Bingo!' : result.lines[player] + ' lines!'}</strong>
          )}
        </div>
      )}
    </div>
  );
}

function BingoEnd({ m, room }: Context) {
  const { log } = m.bingo!;
  const list = log.filter((x) => x.picks[0] === x.picks[1]);
  const chosen = list.length ? list : log;
  const names = room.players;
  return (
    <div className="blStage blEnd">
      <Trophy color="#9c6720" fill="#ffc844" size={44} />
      <h2>{m.winner === -1 ? 'A bingo draw!' : names[m.winner].name + ' wins!'}</h2>
      <div className="blPair">
        {names.map((p, i) => {
          const guesses = log.filter((x) => x.right[i]).length;
          const lines = log.reduce((a, l) => a + l.lines[i], 0);
          return (
            <div key={i} className={'blTally blPlayer' + i}>
              <b>
                {p.name} · {m.points[i]} {m.points[i] === 1 ? 'pt' : 'pts'}
              </b>
              <span>
                {guesses} {guesses === 1 ? 'prediction' : 'predictions'} right
              </span>
              <span>
                {lines} bingo {lines === 1 ? 'line' : 'lines'}
              </span>
            </div>
          );
        })}
      </div>
      {m.quick && (
        <p className="blRematch">
          Fancy another card? Try 12 dates {bingoIsOut(m.bingo!) ? 'from the sofa' : 'out together'}.
        </p>
      )}
      <h3>{list.length ? 'Dates you both picked' : 'Your stamped dates'}</h3>
      <p>
        {list.length
          ? 'You agreed on ' + list.length + ' of ' + log.length + ' picks. Which one goes in the diary?'
          : 'You had different picks every time. Choose one to try together.'}
      </p>
      <CopyResult
        label="Copy date ideas"
        text={chosen
          .map(({ stamp }) => {
            const { title, plan } = bingoIdea(stamp);
            return title + '\n' + plan;
          })
          .join('\n\n')}
      />
      <div className="blList">
        {chosen.map(({ stamp }) => {
          const idea = bingoIdea(stamp);
          return (
            <details key={stamp}>
              <summary>
                {idea.icon} {idea.title}
              </summary>
              <p>{idea.plan}</p>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function Stamped(ctx: Context) {
  const { m, room } = ctx;
  const { picks, guesses, right, stamp } = m.bingo!.log[m.round];
  const picked = right[0] === right[1] ? m.turn : +right[1],
    idea = bingoIdea(stamp);
  return (
    <>
      <div className="blReveal" role="status">
        <b>
          {m.correct
            ? 'You both picked this!'
            : room.players[picked].name + (right[0] === right[1] ? ' had the star' : ' guessed right')}
        </b>
        <h2>
          {idea.icon} {idea.title}
        </h2>
        <p>{idea.plan}</p>
      </div>
      <div className="blPair">
        {room.players.map((p, i) => (
          <div key={i} className={'blSlip blPlayer' + i}>
            <strong>{p.name}</strong>
            <span>
              <Heart size={15} fill="currentColor" />
              {bingoIdea(picks[i]).title}
            </span>
            <span>
              <Eye size={15} />
              {bingoIdea(guesses[i]).title}
            </span>
            <b>{right[i] ? 'Correct guess +1' : 'Missed guess'}</b>
          </div>
        ))}
      </div>
      {!m.quick && m.round === bingoTurns - 1 && <p>Keep your points. Next up, a fresh card of days out.</p>}
      <NextStep {...ctx} />
    </>
  );
}
export function BingoGame(ctx: Context) {
  const { room, m, send, seat, busy, local } = ctx;
  const [pick, setPick] = useState(-1),
    [guess, setGuess] = useState(-1);
  const s = m.bingo!,
    waiting = m.answers[seat] !== null;
  if (m.finished) return <BingoEnd {...ctx} />;
  const star = room.players[m.turn].name,
    other = room.players[1 - seat].name;
  const turn = (m.round % bingoTurns) + 1;
  const title = bingoIsOut(s) ? 'Out together' : 'From the sofa';
  const mine = waiting ? Number(m.answers[seat]![0]) : pick;
  return (
    <div className="blStage">
      <div className="blHeading">
        <h2>{title}</h2>
        <b>
          {m.quick ? 'Turn ' : 'Card ' + (m.round < bingoTurns ? 1 : 2) + ' · '}
          {turn}/{bingoTurns}
        </b>
      </div>
      <div className="blPair">
        {[0, 1].map((p) => (
          <TicketBoard key={p} ctx={ctx} player={p} pick={mine} />
        ))}
      </div>
      {m.revealed ? (
        <Stamped {...ctx} />
      ) : waiting ? (
        <p className="blWaiting" role="status">
          <CheckCircle2 size={20} /> Picks locked. Waiting for {other}…
        </p>
      ) : (
        <>
          <p className="blLead">
            <strong>{local ? room.players[seat].name + ' · ' : ''}</strong>Pick a date and guess {other}’s
            pick.
          </p>
          <div className="blOptions">
            <div className="blColumns">
              <strong>Date ideas</strong>
              <b>My pick</b>
              <b>My guess</b>
            </div>
            {s.offers.map((n, i) => {
              const idea = bingoIdea(n);
              const bonus = m.quick ? 3 * newBingoLines(s.cards[seat], s.stamps, n) : 0;
              return (
                <div className="blChoice blColumns" key={n}>
                  <span>
                    <span aria-hidden="true">{idea.icon}</span>
                    <span className="blChoiceText">
                      {idea.title}
                      {bonus > 0 && <small>+{bonus} for you if stamped</small>}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="blLove"
                    aria-pressed={i === pick}
                    aria-label={'Pick ' + idea.title}
                    disabled={busy}
                    onClick={() => setPick(i)}
                  >
                    <Heart size={22} fill={i === pick ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="blPredict"
                    aria-pressed={i === guess}
                    aria-label={'Guess ' + idea.title}
                    disabled={busy}
                    onClick={() => setGuess(i)}
                  >
                    <Eye size={23} />
                  </button>
                </div>
              );
            })}
          </div>
          {pick !== -1 && <p className="blPlan">{bingoIdea(s.offers[pick]).plan}</p>}
          <button
            className="btn purple"
            disabled={busy || pick < 0 || guess < 0}
            onClick={() => send({ type: 'answer', answer: '' + pick + guess })}
          >
            <LockKeyhole size={17} />
            Lock in picks
          </button>
          <p className="blGuide">
            Only one right guess? Their pick gets stamped for both. Otherwise,{' '}
            <Star size={13} color="#92601f" fill="#ffca30" /> {star} decides. <b>+1</b> per correct guess,{' '}
            <b>+3</b> per line of four.
          </p>
        </>
      )}
    </div>
  );
}
