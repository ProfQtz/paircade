'use client';
import {
  TrainFront,
  Flower2,
  Star,
  Lightbulb,
  RotateCcw,
  Check,
  Ticket,
  Utensils,
  Clock3,
  Mail,
  Luggage,
  Drama,
  Scissors,
  KeyRound,
  DoorOpen,
  Package,
  Flag,
} from 'lucide-react';
import { NextStep } from './expanded';
import type { Context } from './play';
import type { ExpressMove, ExpressState } from '@/lib/express';

const symbols = [Ticket, Utensils, Clock3, Mail, Luggage, Drama, Scissors, KeyRound];
export function ExpressScore({ m }: Context) {
  return (
    <span className="headMini">
      <Star size={16} fill="#ffd75a" color="#b87300" />
      {m.score} / 24
    </span>
  );
}
function Route({ x, paused, pick }: { x: ExpressState; paused: boolean; pick: (option: number) => void }) {
  const { start, key, letter, walls, exit } = x.map!;
  const previous = x.picks[x.picks.length - 1];
  return (
    <div className="mxRoute" role="group" aria-label="Post room">
      {x.options.map((name, i) => {
        const wall = walls.includes(i),
          num = x.picks.indexOf(i);
        const [Icon, tag] =
          i === start
            ? ([Flag, 'Start'] as const)
            : i === key
              ? ([KeyRound, 'Key'] as const)
              : i === letter
                ? ([Mail, 'Letter'] as const)
                : i === exit
                  ? ([DoorOpen, 'Door'] as const)
                  : wall
                    ? ([Package, 'Crate'] as const)
                    : ([null, ''] as const);
        const blocked =
          x.count === x.picks.length ||
          Math.abs((i % 4) - (previous % 4)) + Math.abs(Math.floor(i / 4) - Math.floor(previous / 4)) !== 1;
        return (
          <button
            key={i}
            aria-label={[name, tag, num > 0 ? 'Step ' + num : ''].filter(Boolean).join(' ')}
            aria-pressed={num !== -1}
            disabled={paused || wall || i === start || (num === -1 && blocked)}
            className={wall ? 'mxBlocked' : ''}
            onClick={() => pick(i)}
          >
            {Icon ? <Icon size={19} /> : null}
            {tag || name}
            {num > 0 && <b>{num}</b>}
          </button>
        );
      })}
    </div>
  );
}
export function ExpressGame(ctx: Context) {
  const { m, room, busy, seat, local, send } = ctx,
    x = m.express!;
  const Icon = symbols[m.round],
    name = room.players[m.turn].name;
  const active = local || seat === m.turn;
  const disabled = !active || busy || m.revealed;
  const act = (action: ExpressMove['action'], option?: number) =>
    send({ type: 'express', round: m.round, step: x.step, action, option });
  const award = x.log[m.round],
    hints = x.hints.length,
    points = Math.max(1, 3 - x.misses - hints);
  const offset = x.map ? 1 : 0;
  const solution = x.picks.map((i) => x.options[i]).join(x.unordered ? '  +  ' : ' → ');
  if (m.finished)
    return (
      <div className="mxEnd" role="status">
        <img src="/art/express.webp" alt="" width="280" height="138" />
        <h2>A table for two</h2>
        <p>
          At midnight you dine beneath a glass roof, flowers all around you and the stars racing by. Where
          would you take this train together?
        </p>
        <div className="mxLog">
          {x.log.map(({ flower, stars }, i) => (
            <div key={i}>
              <Flower2 size={17} />
              {flower}
              <span aria-label={stars + ' stars'}>
                {[0, 1, 2].map((n) => (
                  <Star
                    key={n}
                    size={14}
                    color={n < stars ? '#ba780b' : '#c3bbda'}
                    fill={n < stars ? '#ffd75a' : 'none'}
                  />
                ))}
              </span>
            </div>
          ))}
        </div>
        <strong>
          {x.log.filter((l) => l.stars).length} of 8 puzzles solved together · {m.score} stars
        </strong>
      </div>
    );
  return (
    <div className="mxCase">
      <div className="mxTicket">
        <div>
          <Icon size={16} /> {m.revealed ? 'Case closed' : 'Midnight Express'} <span />
          <TrainFront size={18} />
        </div>
        <h2>{x.title}</h2>
        <p>{x.scene}</p>
      </div>
      {m.revealed ? (
        <div className="mxReveal" role="status">
          <h3>
            <Flower2 size={24} />
            {award.flower} collected
          </h3>
          <strong>
            {m.correct
              ? 'You earned ' + award.stars + (award.stars === 1 ? ' star' : ' stars')
              : 'Solved by the conductor'}
          </strong>
          {x.map ? <Route x={x} paused pick={() => {}} /> : <div className="mxAnswer">{solution}</div>}
          <p>{x.explanation}</p>
          <NextStep {...ctx} />
        </div>
      ) : (
        <>
          <ul className="mxClues">
            {x.clues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="mxTurn" role="status">
            {active && !local ? 'You enter' : name + ' enters'} the answer · {points}{' '}
            {points === 1 ? 'star' : 'stars'} left
          </div>
          <p className="mxTask">{x.task}</p>
          {x.map ? (
            <Route x={x} paused={disabled} pick={(i) => act('pick', i)} />
          ) : (
            <div className="mxChoices">
              {x.options.map((text, i) => {
                const n = x.picks.indexOf(i);
                return (
                  <button
                    key={i}
                    disabled={disabled || (n === -1 && x.picks.length === x.count && x.count !== 1)}
                    aria-pressed={n !== -1}
                    onClick={() => act('pick', i)}
                  >
                    {n !== -1 && <b>{x.unordered || x.count === 1 ? <Check size={13} /> : n + 1}</b>}
                    {text}
                  </button>
                );
              })}
            </div>
          )}
          {x.count > 1 && (
            <div className="mxSummary">
              <span aria-live="polite">
                {x.map ? x.picks.length - 1 + ' / 10 steps' : solution || 'Choose together'}
              </span>
              {active && (
                <button disabled={disabled || x.picks.length === offset} onClick={() => act('clear')}>
                  <RotateCcw size={15} /> Clear
                </button>
              )}
            </div>
          )}
          {x.wrong && (
            <p className="mxWrong" role="alert">
              That doesn’t fit all the clues. Change a pick and try again.
            </p>
          )}
          {hints > 0 && (
            <div className="mxHelp" aria-live="polite">
              {x.hints.map((hint, i) => (
                <p key={i}>
                  <Lightbulb size={16} />
                  {hint}
                </p>
              ))}
            </div>
          )}
          {active ? (
            <div className="mxActions">
              <button
                className="btn pale"
                disabled={disabled}
                onClick={() => act(hints === 2 ? 'solve' : 'hint')}
              >
                <Lightbulb size={16} />
                {hints === 2 ? 'Solve for us' : hints === 1 ? 'Hint 2' : 'Hint 1'}
              </button>
              <button
                className="btn purple"
                disabled={disabled || x.picks.length !== x.count || x.wrong}
                onClick={() => act('check')}
              >
                Check {x.count > 1 && ' ' + (x.picks.length - offset) + '/' + (x.count - offset)}
              </button>
            </div>
          ) : (
            <p className="mxWatching">Talk it through with {name}. Their picks appear here.</p>
          )}
          {active && (
            <p className="mxNote">
              {hints === 2
                ? 'The conductor can finish this chapter for 0 stars.'
                : points > 1
                  ? 'Hints and wrong guesses each cost a star.'
                  : 'You’ll keep one star if you solve it together.'}
            </p>
          )}
        </>
      )}
    </div>
  );
}
