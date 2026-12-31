'use client';

import { useState } from 'react';
import { Cat, Check, Layers, Trophy } from 'lucide-react';
import { rankOf, ranks, suitOf, suits } from '@/lib/eights';
import { ginLayout, ginSources, ginTarget } from '@/lib/gin';
import type { Context } from './play';

const pips = ['♥', '♣', '♦', '♠'];
const cardName = (c: number) => ranks[rankOf(c)] + ' of ' + suits[suitOf(c)];
const shortName = (c: number) => ranks[rankOf(c)] + pips[suitOf(c)];

function Face({ c }: { c: number }) {
  return (
    <span aria-hidden className={'grFace ' + (suitOf(c) % 2 ? '' : 'grRed')}>
      <b>{ranks[rankOf(c)]}</b>
      <span>{pips[suitOf(c)]}</span>
    </span>
  );
}

function Rows({ cards }: { cards: number[] }) {
  return <b>{cards.map(shortName).join(' ')}</b>;
}

export function GinScore({ m }: Context) {
  return (
    <span className="headMini">
      <Layers size={16} /> {m.points.join(' – ')}
    </span>
  );
}

function Recap({ m, room, busy, seat, send }: Context) {
  const { step, result, ready } = m.gin!;
  const { ending, winner, gain, layouts } = result!;
  return (
    <div className="grRecap h20">
      <div className="h20Pill">
        <Trophy size={16} /> {ending}
      </div>
      <h2>
        {winner === -1
          ? 'A drawn hand'
          : room.players[winner].name + (m.finished ? ' wins!' : ' scores ' + gain + '!')}
      </h2>
      <p>
        {winner === -1
          ? 'No points this hand.'
          : Math.abs(layouts[0].deadwood - layouts[1].deadwood) +
            ' difference' +
            (ending === 'Knock' ? '' : ' + 25 bonus') +
            ' = ' +
            gain +
            (gain === 1 ? ' point' : ' points')}
      </p>
      <section>
        {layouts.map(({ melds, loose, laid, deadwood }, i) => (
          <div key={i} className={winner === i ? 'grWon' : ''}>
            <header>
              <strong>{room.players[i].name}</strong>{' '}
              <b>
                {m.points[i]} {m.points[i] === 1 ? 'pt' : 'pts'}
              </b>
            </header>
            {melds.map((group) => (
              <Rows key={group.join(',')} cards={group} />
            ))}
            {laid.length > 0 && (
              <p>
                Laid off <Rows cards={laid} />
              </p>
            )}
            <p>Deadwood · {deadwood}</p>
            {loose.length > 0 && <Rows cards={loose} />}
          </div>
        ))}
      </section>
      {!m.finished && (
        <button
          className="btn purple"
          disabled={busy || ready === seat}
          onClick={() => send({ type: 'gin', action: 'next', step })}
        >
          {ready === seat ? 'Waiting…' : 'Deal next hand'}
        </button>
      )}
    </div>
  );
}

function Hand({ m, room, local, seat, send, busy }: Context) {
  const s = m.gin!;
  const [pick, choose] = useState(-1);
  const { drawn, step, discard, hands, stock } = s;
  const top = discard.at(-1);
  const active = m.turn === seat;
  const choosing = active && !!drawn;
  const hand = hands[seat];
  const base = { type: 'gin' as const, step };
  const { stock: draw, pile, pass } = ginSources(s);
  const groups = ginLayout(hand);
  const ordered = [...groups.melds.flat(), ...groups.loose];
  const preview = pick < 0 ? groups : ginLayout(hand.filter((c) => c !== pick));
  const canDrop = (card: number) => choosing && (drawn?.from !== 'pile' || drawn.card !== card);
  const canKnock = pick >= 0 && preview.deadwood <= 10;
  const cuts = choosing
    ? hand.filter(canDrop).map((card) => ({
        card,
        cost: ginLayout(hand.filter((c) => c !== card)).deadwood,
      }))
    : [];
  const best = Math.min(...cuts.map((c) => c.cost));
  const partner = room.players[1 - seat].name;
  const tip = !active
    ? drawn?.from === 'pile'
      ? partner + ' took ' + shortName(drawn.card) + ' and is discarding…'
      : partner + (drawn ? ' is choosing a discard…' : ' is choosing a card…')
    : !choosing
      ? pass
        ? 'Take the opening card or pass.'
        : !pile
          ? 'Both passed. Draw from stock.'
          : s.lastPickup !== undefined
            ? partner + ' took ' + shortName(s.lastPickup) + '. Draw from either pile.'
            : 'Draw from either pile.'
      : pick < 0
        ? best === 0
          ? 'Gin is possible! Pick a discard.'
          : best <= 10
            ? 'You can knock. Pick a discard.'
            : 'Tap a card to discard.'
        : canKnock
          ? preview.deadwood === 0
            ? 'Gin! Go out for a 25 point bonus.'
            : 'Knock now or keep playing?'
          : 'Discard ' + shortName(pick) + ' to end your turn.';
  return (
    <div className="grPlay h20">
      <header>
        {room.players.map((p, i) => (
          <div key={i} className={m.turn === i ? 'grActive' : ''}>
            <b>{p.name}</b>
            <strong>{m.points[i]}</strong>
          </div>
        ))}
        <div>
          Hand {s.number}
          <b>First to {ginTarget(m)}</b>
        </div>
      </header>
      <div className="grFelt">
        <div className="grDraw">
          <button
            disabled={!active || busy || !draw}
            aria-label={'Draw stock, ' + stock.length + ' left'}
            onClick={() => send({ ...base, action: 'stock' })}
          >
            <span className="grBack">
              <Cat size={31} />
            </span>
            Stock · {stock.length}
          </button>
          <button
            disabled={!active || busy || !pile}
            aria-label={top === undefined ? 'Empty discard pile' : 'Take ' + cardName(top)}
            onClick={() => send({ ...base, action: 'pile' })}
          >
            {top === undefined ? <span className="grEmpty" /> : <Face c={top} />}
            Discard
          </button>
        </div>
        <p role="status">{tip}</p>
        {pass && active && (
          <button className="grPass" disabled={busy} onClick={() => send({ ...base, action: 'pass' })}>
            Pass
          </button>
        )}
      </div>
      <div className="grHand">
        <header>
          <b>{local ? room.players[seat].name + '’s cards' : 'Your cards'}</b>
          <strong>
            {pick >= 0 ? 'After discard' : 'Deadwood'} · {preview.deadwood}
          </strong>
        </header>
        <div className="grCards">
          {ordered.map((card) => {
            const group = preview.melds.findIndex((row) => row.includes(card));
            const fresh = choosing && drawn?.card === card;
            const out = cuts.some((c) => c.card === card && c.cost <= 10);
            return (
              <button
                key={card}
                className={'grCard grGroup' + group}
                aria-pressed={pick === card}
                aria-label={
                  cardName(card) +
                  (fresh ? ', just drawn' : '') +
                  (group >= 0 ? ', meld ' + (group + 1) : '') +
                  (out ? ', can knock' : '')
                }
                disabled={busy || !canDrop(card)}
                onClick={() => choose(card === pick ? -1 : card)}
              >
                <Face c={card} />
                {fresh && <small>New</small>}
                {out && <Check aria-hidden size={14} />}
              </button>
            );
          })}
        </div>
        <p>
          {choosing && best <= 10
            ? 'Ticked cards let you go out.'
            : choosing && drawn?.from === 'pile'
              ? 'Keep the card you took from the pile.'
              : 'Matching bars show sets and runs. Knock at 10 or less.'}
        </p>
        {choosing && (
          <div className="h20Pair">
            <button
              className="btn pale"
              disabled={busy || pick < 0}
              onClick={() => send({ ...base, action: 'discard', card: pick })}
            >
              Discard
            </button>
            <button
              className="btn purple"
              disabled={busy || !canKnock}
              onClick={() => send({ ...base, action: 'knock', card: pick })}
            >
              {canKnock && preview.deadwood === 0 ? 'Go gin' : 'Knock'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function GinGame(ctx: Context) {
  return ctx.m.gin!.result ? <Recap {...ctx} /> : <Hand key={ctx.m.gin!.step} {...ctx} />;
}
