'use client';
import { useState } from 'react';
import { Cat, Layers, Sparkles, Trophy } from 'lucide-react';
import { canDraw, handValue, playable, rankOf, ranks, suitOf, suits, topCard, wild } from '@/lib/eights';
import { NextStep } from './expanded';
import type { Context } from './play';

const paths = [
  'M16 29C11 24 2 18 2 10C2 2 12 0 16 8C20 0 30 2 30 10C30 18 21 24 16 29Z',
  'M12 13A6.5 6.5 0 1 1 20 13A7 7 0 1 1 18 22Q18 26 22 30H10Q14 26 14 22A7 7 0 1 1 12 13Z',
  'M16 1L28 16L16 31L4 16Z',
  'M16 1C11 7 2 12 2 19C2 25 10 28 14 22Q14 27 10 30H22Q18 27 18 22C22 28 30 25 30 19C30 12 21 7 16 1Z',
];
const nameOf = (n: number) =>
  ((({ A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' }) as Record<string, string>)[ranks[rankOf(n)]] ??
    ranks[rankOf(n)]) +
  ' of ' +
  suits[suitOf(n)];
const count = (n: number) => n + (n === 1 ? ' card' : ' cards');
function Pip({ suit }: { suit: number }) {
  return (
    <svg className={'cePip ceSuit' + suit} viewBox="0 0 32 32" aria-hidden="true">
      <path fill="currentColor" d={paths[suit]} />
    </svg>
  );
}
function Face({ card }: { card: number }) {
  const suit = suitOf(card),
    rank = ranks[rankOf(card)];
  return (
    <span aria-hidden="true" className={'ceCard ceSuit' + suit + (wild(card) ? ' ceWild' : '')}>
      <span>
        {rank}
        <Pip suit={suit} />
      </span>
      {wild(card) ? <Sparkles className="ceCrest" /> : <Pip suit={suit} />}
      <span>
        {rank}
        <Pip suit={suit} />
      </span>
    </span>
  );
}
function Back() {
  return (
    <span className="ceBack" aria-hidden="true">
      <Cat />
    </span>
  );
}
export function EightsScore({ m, room }: Context) {
  return (
    <span className="headMini" aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i]).join(', ')}>
      <Layers size={16} />
      {m.points[0]} – {m.points[1]}
    </span>
  );
}
function Scores({ m, room }: Context) {
  return (
    <div className="ceScores">
      {room.players.map(({ name }, i) => (
        <div key={i} className={!m.revealed && m.turn === i ? 'ceActive' : ''}>
          <span>{name}</span>
          <strong>{m.points[i]}</strong>
        </div>
      ))}
    </div>
  );
}
function Reveal(ctx: Context) {
  const { m, room } = ctx,
    s = m.eights!,
    last = s.log[m.round];
  if (m.finished)
    return (
      <div className="ceSummary">
        <Trophy color="#a45819" fill="#ffcd55" size={40} />
        <h2>{m.winner < 0 ? 'An even match!' : room.players[m.winner].name + ' wins!'}</h2>
        <Scores {...ctx} />
        <div className="ceLog">
          {s.log.map(({ gain, winner }, i) => (
            <div key={i}>
              <span>Hand {i + 1}</span>
              <b>{winner < 0 ? 'Draw' : room.players[winner].name}</b>
              <strong>+{gain}</strong>
            </div>
          ))}
        </div>
      </div>
    );
  return (
    <div className="ceSummary">
      <Scores {...ctx} />
      <small>
        {last.reason === 'out'
          ? 'Hand cleared!'
          : last.reason === 'limit'
            ? 'Move limit · Lowest hand wins'
            : 'No plays left · Lowest hand wins'}
      </small>
      <h2 role="status">
        {last.winner < 0
          ? 'Hand tied'
          : room.players[last.winner].name +
            ' scores ' +
            last.gain +
            ' ' +
            (last.gain === 1 ? 'point' : 'points')}
      </h2>
      {s.hands.map((hand, i) => (
        <div className="ceLeft" key={i}>
          <div>
            <strong>{room.players[i].name}</strong>
            <b>{last.totals[i]} left</b>
          </div>
          {hand.length ? (
            <div className="ceFaces">
              {hand.map((card) => (
                <span key={card} role="img" aria-label={nameOf(card)}>
                  <Face card={card} />
                </span>
              ))}
            </div>
          ) : (
            <p>No cards left</p>
          )}
        </div>
      ))}
      <p>Eights count 50, face cards 10 and aces 1.</p>
      <NextStep {...ctx} />
    </div>
  );
}

function Table(ctx: Context) {
  const { m, room, busy, send, seat, local } = ctx;
  const s = m.eights!,
    top = topCard(s),
    hand = s.hands[seat],
    other = 1 - seat,
    opponent = s.hands[other],
    mine = m.turn === seat;
  const [choice, setChoice] = useState<number | null>(null);
  const live = mine && !busy;
  const matches = hand.some((n) => playable(s, n)),
    draw = canDraw(s);
  const base = { type: 'eights' as const, round: m.round, step: s.step };
  const activeName = room.players[m.turn].name;
  const description = s.last
    ? room.players[s.last.seat].name +
      (s.last.action === 'draw'
        ? ' drew one card'
        : s.last.action === 'pass'
          ? ' passed'
          : wild(top)
            ? ' chose ' + suits[s.suit]
            : ' played ' + nameOf(top))
    : 'Seven cards each';
  const picking = mine && choice !== null && hand.includes(choice);
  function play(card: number) {
    if (wild(card) && hand.length > 1) setChoice(card);
    else send({ ...base, action: 'play', card, suit: wild(card) ? s.suit : undefined });
  }
  return (
    <div className="ceStage">
      <Scores {...ctx} />
      <div className="ceFelt">
        <div className="ceRival">
          <div className="ceFan">
            {opponent.slice(0, 7).map((_, i) => (
              <Back key={i} />
            ))}
          </div>
          <span>
            {room.players[other].name} · {count(opponent.length)}
          </span>
        </div>
        <div className="ceStacks">
          <div className="ceDeck">
            <button
              type="button"
              aria-label={draw ? 'Draw one card' : 'Pass turn'}
              disabled={!live || matches}
              onClick={() => send({ ...base, action: draw ? 'draw' : 'pass' })}
            >
              <Back />
            </button>
            <span>
              {!matches && mine
                ? draw
                  ? 'Draw one'
                  : 'Pass'
                : s.stock.length
                  ? 'Deck · ' + s.stock.length
                  : 'Deck'}
            </span>
          </div>
          <div className="ceDiscard">
            <div role="img" aria-label={'Top card, ' + nameOf(top)}>
              <Face card={top} />
            </div>
            <span>Last card</span>
          </div>
          <div className="ceSuit">
            <b>
              <Pip suit={s.suit} />
              {suits[s.suit]}
            </b>
            <span>Suit in play</span>
          </div>
        </div>
        <p>{description}</p>
      </div>
      <div className="ceTurn" role="status">
        <strong>
          {picking ? 'Choose the next suit' : mine && !local ? 'Your turn' : activeName + '’s turn'}
        </strong>
        {!picking && (
          <p>
            {!mine
              ? 'You can plan your next move.'
              : !matches
                ? draw
                  ? 'No match. Tap the deck to draw.'
                  : 'No cards to draw. Tap the deck to pass.'
                : s.last?.action === 'draw' && s.last.seat === seat
                  ? 'You drew a match. Play it now.'
                  : 'Play ' +
                    suits[s.suit] +
                    (wild(top) ? ' or an eight.' : ', a matching ' + ranks[rankOf(top)] + ' or an eight.')}
          </p>
        )}
      </div>
      {picking && (
        <div className="cePicker">
          {suits.map((suit, i) => (
            <button
              key={i}
              disabled={!live}
              type="button"
              onClick={() => send({ ...base, action: 'play', card: choice, suit: i })}
            >
              <Pip suit={i} />
              {suit}
            </button>
          ))}
          <button type="button" disabled={busy} onClick={() => setChoice(null)}>
            Cancel
          </button>
        </div>
      )}
      <div className="ceTitle">
        <b>
          {local ? room.players[seat].name + '’s hand' : 'Your hand'} · {hand.length}
        </b>
        <span>Worth {handValue(hand)}</span>
      </div>
      <div className="ceHand">
        {[...hand]
          .sort((a, b) => a - b)
          .map((card) => (
            <button
              key={card}
              type="button"
              className={mine && playable(s, card) ? 'ceLegal' : ''}
              disabled={!live || !playable(s, card) || picking}
              aria-label={
                (mine && playable(s, card) ? 'Play ' : '') + nameOf(card) + (wild(card) ? ', wild' : '')
              }
              onClick={() => play(card)}
            >
              <Face card={card} />
            </button>
          ))}
      </div>
    </div>
  );
}
export function EightsGame(ctx: Context) {
  if (ctx.m.revealed || ctx.m.finished) return <Reveal {...ctx} />;
  return <Table key={ctx.m.eights!.step} {...ctx} />;
}
