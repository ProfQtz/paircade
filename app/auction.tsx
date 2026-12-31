'use client';
import { useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  Coins,
  Gavel,
  Heart,
  Lightbulb,
  LockKeyhole,
  Minus,
  Plus,
  Sparkles,
  Star,
  TicketCheck,
  Trophy,
} from 'lucide-react';
import { bidLimit, budget, auctionPrompt, unpackBid, bidValue, bidWinner } from '@/lib/auction';
import { Avatar } from './bits';
import { CopyResult, NextStep } from './expanded';
import type { Context } from './play';

export function AuctionScore({ m, room }: Context) {
  return (
    <span
      className="headMini auScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}
    >
      <Avatar index={room.players[0].avatar} size={22} />
      <b>{m.points.join(' – ')}</b>
      <Avatar index={room.players[1].avatar} size={22} />
    </span>
  );
}
export function AuctionGame(ctx: Context) {
  const { m, seat, local, room, busy, send } = ctx,
    { tickets } = m.auction!;
  const [bids, setBids] = useState([0, 0, 0]),
    [mine, pick] = useState(-1),
    [guess, predict] = useState(-1),
    [second, change] = useState(false);
  const left = budget - bids.reduce((v, n) => v + n, 0);
  const alter = (i: number, n: number) => setBids((b) => b.map((v, j) => (i === j ? v + n : v)));
  const other = room.players[1 - seat].name;
  if (m.finished) return <AuctionEnd {...ctx} />;
  const locked = m.answers[seat] !== null;
  return (
    <div className="auStage">
      <h2>{m.prompt}</h2>
      {m.revealed ? (
        <Sold {...ctx} />
      ) : locked ? (
        <div className="auWait" role="status">
          <LockKeyhole />
          Bids locked. Waiting for {other}…
        </div>
      ) : (
        <>
          <p className="auIntro">
            {local && <b>{room.players[seat].name}, </b>}
            {second
              ? 'pick your real favourite and guess ' + other + '’s. A correct guess earns 2 points.'
              : m.quick
                ? 'win the most bids to put your favourite on the list. Split 7 coins, up to 5 per date.'
                : 'split 7 coins across three dates, up to 5 each. Highest bid wins 2 points per date.'}
          </p>
          {second ? (
            <div className="auLabels">
              <span>Your bids</span>
              <span>My pick</span>
              <span>Guess</span>
            </div>
          ) : (
            <div className="auBank" role="status">
              <Coins size={20} />
              <b>{left === 0 ? 'All in' : left === 1 ? '1 coin left' : left + ' coins left'}</b>
              <span>
                {Array.from({ length: budget }, (_, i) => (
                  <i key={i} className={i < left ? '' : 'auSpent'} />
                ))}
              </span>
            </div>
          )}
          {m.quick && !second && (
            <div className="auSplits" role="group" aria-label="Quick bid splits">
              {[
                [3, 2, 2],
                [4, 3, 0],
                [5, 1, 1],
              ].map((split) => (
                <button
                  key={split[0]}
                  disabled={busy}
                  aria-label={'Bid ' + split.join(', ') + ' coins'}
                  aria-pressed={split.every((v, i) => v === bids[i])}
                  onClick={() => setBids(split)}
                >
                  {split.join(' · ')}
                </button>
              ))}
              <button
                aria-label="Rotate bids down one date"
                disabled={busy || left === budget}
                onClick={() => setBids(([a, b, c]) => [c, a, b])}
              >
                <ArrowRightLeft size={16} /> Rotate
              </button>
            </div>
          )}
          <div className="auTickets">
            {tickets.map(([icon, title, plan], i) => (
              <div className="auTicket" key={title}>
                <div className="auIdea">
                  <strong>
                    <span aria-hidden="true">{icon}</span> {title}
                  </strong>
                  {second ? (
                    <span className="auCoins">
                      <Coins size={15} />
                      {bids[i]}
                    </span>
                  ) : (
                    <small>{plan}</small>
                  )}
                </div>
                {second ? (
                  <div className="auPick">
                    <button
                      disabled={busy}
                      onClick={() => pick(i)}
                      aria-label={'My favourite, ' + title}
                      aria-pressed={mine === i}
                    >
                      <Heart fill={mine === i ? 'currentColor' : 'none'} size={21} />
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => predict(i)}
                      aria-label={'Guess for ' + other + ', ' + title}
                      aria-pressed={guess === i}
                    >
                      <Lightbulb fill={guess === i ? '#ffe38c' : 'none'} size={22} />
                    </button>
                  </div>
                ) : (
                  <div className="auStepper">
                    <button
                      onClick={() => alter(i, -1)}
                      aria-label={'Remove a coin from ' + title}
                      disabled={busy || !bids[i]}
                    >
                      <Minus size={17} />
                    </button>
                    <b aria-live="polite" aria-label={bids[i] + ' coins'}>
                      {bids[i]}
                    </b>
                    <button
                      onClick={() => alter(i, 1)}
                      aria-label={'Add a coin to ' + title}
                      disabled={busy || !left || bids[i] >= bidLimit}
                    >
                      <Plus size={17} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          {second ? (
            <>
              <small className="auHint">
                {m.quick ? (
                  <>
                    More winning bids? Your pick makes the list. If you tie,{' '}
                    <Star size={13} color="#92601f" fill="#ffca30" /> {room.players[m.auction!.decider].name}{' '}
                    gets the pick.
                  </>
                ) : (
                  <>
                    Your pick goes on the date list if you agree. If you disagree,{' '}
                    {room.players[m.auction!.decider].name} gets this pick.
                  </>
                )}
              </small>
              <div className="auActions">
                <button className="textButton" onClick={() => change(false)} disabled={busy}>
                  Edit bids
                </button>
                <button
                  className="btn purple"
                  disabled={busy || mine < 0 || guess < 0}
                  onClick={() => send({ type: 'answer', answer: bids.join('') + mine + guess })}
                >
                  <LockKeyhole size={17} />
                  Lock in
                </button>
              </div>
            </>
          ) : (
            <button className="btn purple" onClick={() => change(true)} disabled={busy || !!left}>
              <Gavel size={19} />
              Pick &amp; predict
            </button>
          )}
        </>
      )}
    </div>
  );
}
function Sold(ctx: Context) {
  const { room, m } = ctx,
    { log, tickets } = m.auction!,
    item = log[m.round],
    pair = m.answers.map((v) => unpackBid(v!));
  return (
    <>
      <div className="auSold" role="status">
        <div>
          <span>Bids</span>
          {room.players.map((p, i) => (
            <b key={i}>{p.name}</b>
          ))}
        </div>
        {tickets.map(([icon, title], i) => (
          <div key={i}>
            <strong>
              {icon} {title}
            </strong>
            {pair.map(({ bids, heart }, j) => (
              <span key={j} className={bidValue(bids[i], pair[1 - j].bids[i]) === 2 ? 'auHigh' : ''}>
                {heart === i && <Heart color="#d73471" size={15} fill="#fc719e" aria-label="Favourite" />}
                <Coins size={15} />
                {bids[i]}
              </span>
            ))}
          </div>
        ))}
        <div>
          <span>Prediction</span>
          {item.guesses.map((yes, i) => (
            <span
              key={i}
              title={tickets[pair[i].guess][1]}
              aria-label={'Guessed ' + tickets[pair[i].guess][1] + (yes ? ', correct' : ', incorrect')}
            >
              {tickets[pair[i].guess][0]}{' '}
              {yes ? (
                <>
                  <Check size={15} />
                  +2
                </>
              ) : (
                ' +0'
              )}
            </span>
          ))}
        </div>
        <div>
          <b>This round</b>
          {item.earned.map((n, i) => (
            <b key={i}>+{n}</b>
          ))}
        </div>
      </div>
      <div className="auResult">
        <b>
          <TicketCheck size={17} />
          {item.owner < 0
            ? 'You both picked this!'
            : m.quick
              ? room.players[item.owner].name + (bidWinner(pair) < 0 ? ' broke the tie' : ' won the bidding')
              : room.players[item.owner].name + '’s pick'}{' '}
          · Date {m.round + 1}
        </b>
        <h3>
          {item.pick[0]} {item.pick[1]}
        </h3>
        <p>{item.pick[2]}</p>
      </div>
      <p className="auQuestion">{auctionPrompt(m)}</p>
      <NextStep {...ctx} />
    </>
  );
}
function AuctionEnd({ room, m }: Context) {
  const log = m.auction!.log;
  const title = 'Our ' + log.length + ' video dates';
  return (
    <div className="auStage">
      <Trophy size={42} fill="#ffcf4b" color="#a4670a" />
      <h2 role="status">{m.winner < 0 ? 'It’s a tie!' : room.players[m.winner].name + ' wins!'}</h2>
      <p>
        {m.points.join(' – ')} points · {m.score} shared {m.score === 1 ? 'favourite' : 'favourites'}
      </p>
      <div className="auEnd">
        <div className="auTitle">
          <Sparkles size={19} />
          {title}
        </div>
        {log.map(({ owner, pick }, i) => (
          <details key={i}>
            <summary>
              <span>{i + 1}</span>
              {pick[0]} {pick[1]}
              {owner < 0 && <Heart aria-label="Shared favourite" size={16} fill="#fa6b9a" color="#c63a70" />}
              <Plus size={17} />
            </summary>
            <p>{pick[2]}</p>
          </details>
        ))}
      </div>
      <CopyResult
        label="Copy date list"
        text={[title, ...log.map(({ pick }, i) => i + 1 + '. ' + pick[1] + ' — ' + pick[2])].join('\n')}
      />
    </div>
  );
}
