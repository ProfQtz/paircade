'use client';
import {
  Apple,
  ArrowRight,
  BookOpen,
  Compass,
  Heart,
  Lightbulb,
  Luggage,
  Moon,
  Ship,
  Sun,
} from 'lucide-react';
import {
  heartGoal,
  islandEncounter,
  islandRoutes,
  islandStep,
  lightGoal,
  unavailable,
  type IslandState,
} from '@/lib/island';
import { Avatar } from './bits';
import { NextStep } from './expanded';
import type { Context } from './play';

export function IslandScore({ m }: Context) {
  return (
    <span className="headMini" aria-label={m.score + ' light, goal ' + lightGoal}>
      <Lightbulb size={18} color="#935616" fill="#ffda72" /> {m.score} / {lightGoal}
    </span>
  );
}

function Pack({ m }: Context) {
  const s = m.island!;
  return (
    <div className="covePack">
      <span>
        <Apple size={16} fill="#cff1c9" color="#2c7747" />
        {s.food} food
      </span>
      <span>
        <Heart size={16} fill="#ff94ac" color="#bc3e68" />
        {s.hearts}/{heartGoal} hearts
      </span>
      <span>
        <Luggage size={16} />
        {s.gear.join(' · ') || 'No gear yet'}
      </span>
    </div>
  );
}

function Gains({
  reward,
  need,
}: {
  reward: ReturnType<typeof islandRoutes>[number]['reward'];
  need?: string;
}) {
  return (
    <span className="coveGains">
      {reward.gear && <span>Get {reward.gear.toLowerCase()}</span>}
      {need && <span>Use {need.toLowerCase()}</span>}
      {reward.light && <span className="coveGold">+{reward.light} light</span>}
      {reward.food && (
        <span className={reward.food > 0 ? 'coveGreen' : 'coveRed'}>
          {reward.food > 0 ? '+' : '−'}
          {Math.abs(reward.food)} food
        </span>
      )}
      {reward.hearts && (
        <span className="coveRed">
          +{reward.hearts} {reward.hearts === 1 ? 'heart' : 'hearts'}
        </span>
      )}
    </span>
  );
}

function Book({ s }: { s: IslandState }) {
  return (
    <details className="coveBook">
      <summary>
        <BookOpen size={16} /> Our travel journal ({s.log.length})
      </summary>
      {s.log.map((e, i) => (
        <div key={i}>
          <strong>
            Day {i + 1} · {e.site}
          </strong>
          <p>{e.story}</p>
        </div>
      ))}
    </details>
  );
}

export function IslandGame(ctx: Context) {
  const { m, room, local, seat, busy, send } = ctx;
  const s = m.island!;
  const route = islandEncounter(s);
  const captain = room.players[m.turn];
  const mine = local || m.turn === seat;
  const last = s.log.at(-1);
  const chapter =
    m.round < 3
      ? 'The shipwreck'
      : m.round < 7
        ? 'Into the wild'
        : m.round < 11
          ? 'The climb'
          : 'The last ferry';
  const art = <img className="coveArt" src="/art/island.webp" alt="" />;
  if (m.finished && s.ending)
    return (
      <div className="coveTrip coveEnd" role="status">
        {art}
        <h2>{s.ending.title}</h2>
        <strong>
          {m.score} light · {s.hearts} hearts · 12 days together
        </strong>
        <p>{s.ending.text}</p>
        <Book s={s} />
      </div>
    );
  if (m.revealed && last)
    return (
      <div className="coveTrip">
        <Pack {...ctx} />
        <div className="coveStamp">
          <Moon size={16} /> Night {m.round + 1} · {last.site}
        </div>
        <h2 aria-live="polite">{last.choice}</h2>
        <p>{last.story}</p>
        <div className="coveSupper">{last.supper}</div>
        <div className="coveTalk">
          <strong>
            <Heart size={16} fill="#f88caf" /> Around the campfire
          </strong>
          <p>{last.question}</p>
        </div>
        <NextStep {...ctx} />
        <Book s={s} />
      </div>
    );
  const options = route ? route.choices : islandRoutes(s);
  return (
    <div className="coveTrip">
      <Pack {...ctx} />
      <div className="coveStamp">
        {route ? <Sun size={17} /> : <Compass size={17} />}
        {route ? 'Afternoon' : 'Morning'} · {chapter}
      </div>
      <div className="coveLead" aria-live="polite">
        {!route && (m.round === 0 || m.round === 11) && art}
        <div>
          <h2>
            {route?.name ??
              (m.round === 0 ? 'Two castaways' : m.round === 11 ? 'One last chance' : 'Where to next?')}
          </h2>
          <p>
            {route?.scene ??
              (m.round === 0
                ? 'Your boat is in pieces. Gather 16 light to signal the ferry on day 12. Collect 8 hearts for a special ending.'
                : m.round === 11
                  ? 'The ferry is in sight. Where will you make your final stand?'
                  : 'Choose a route. Your partner decides what to do when you get there.')}
          </p>
        </div>
      </div>
      <div className="coveTurn">
        <Avatar index={captain.avatar} size={26} />
        <span>
          {!local && mine ? 'You choose' : captain.name + ' chooses'} {route ? 'an action' : 'a route'}
        </span>
      </div>
      <div className="coveOptions">
        {options.map((option, i) => {
          const action = route?.choices[i];
          const reason = action ? unavailable(s, action) : '';
          return (
            <button
              key={option.name}
              disabled={busy || !mine || !!reason}
              className={reason ? 'coveBlocked' : ''}
              onClick={() => send({ type: 'island', step: islandStep(s), pick: i })}
            >
              <span>
                {option.name}
                {reason ? (
                  <span className="coveLocked">{reason}</span>
                ) : (
                  <Gains reward={option.reward} need={action?.need} />
                )}
              </span>
              {!reason && mine && <ArrowRight size={19} />}
            </button>
          );
        })}
      </div>
      <div className="coveSupper">
        <Ship size={16} /> Supper costs 1 food each night, or 1 light if you run out.
      </div>
      {last && <Book s={s} />}
    </div>
  );
}
