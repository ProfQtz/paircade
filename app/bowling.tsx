'use client';
import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { bowlingPins, bowlingScores, laneX, simulateRoll } from '@/lib/bowling';
import { clamp, frameMarks } from '@/lib/sports20';
import type { Context } from './play';
import { AimSlider, Burst, SportsGame, useAim, useFlight } from './sports20';

export function BowlingScore({ m }: Context) {
  return (
    <span className="headMini">
      <Trophy size={16} />
      {m.points.join(' – ')}
    </span>
  );
}

const scaleX = (y: number) => 1.84 - y * 0.0048;
const laneY = (y: number) => 98 - y * 0.82;
const screenX = (x: number, y: number) => 180 + scaleX(y) * x;

function Alley() {
  return (
    <>
      <defs>
        <linearGradient id="bnWood" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#ffbb65" />
          <stop offset=".7" stopColor="#ffe6b1" />
          <stop offset="1" stopColor="#ffc37d" />
        </linearGradient>
        <radialGradient id="bnBall" cx=".3" cy=".32" r=".78">
          <stop stopColor="#bce8ff" />
          <stop offset=".3" stopColor="#799eff" />
          <stop offset="1" stopColor="#4227b3" />
        </radialGradient>
        <linearGradient id="bnPorcelain">
          <stop stopColor="#a2b3ec" />
          <stop offset=".46" stopColor="#fff" />
          <stop offset="1" stopColor="#d9e6ff" />
        </linearGradient>
      </defs>
      <rect width="360" height="320" fill="#37246d" />
      {[-1, 1].map((k) => (
        <g transform={'translate(180 0) scale(' + k + ' 1)'} key={k}>
          {[34, 62, 90].map((x, i) => (
            <path
              key={x}
              d={'M' + (x + 36) + ' 0l-18 22h68'}
              strokeWidth="5"
              fill="none"
              stroke={i === 1 ? '#fca7ff' : '#72ecff'}
            />
          ))}
          <path d="M82 32H180V320H150Z" fill="#562b8e" />
          <path d="M96 39L179 306M116 39L199 306" stroke="#a885ff" strokeWidth="3" />
        </g>
      ))}
      <path d="M-18 320L88 39H272L378 320Z" fill="#24204c" stroke="#83ffff" strokeWidth="5" />
      <path d="M25 320L105 39H255L335 320Z" fill="url(#bnWood)" stroke="#c26d46" strokeWidth="4" />
      {Array.from({ length: 15 }, (_, i) => (
        <path
          key={i}
          d={'M' + (110 + 10 * i) + ' 39L' + (33 + 21 * i) + ' 320'}
          stroke={i % 2 ? '#fff9c7' : '#b9582e'}
          strokeWidth={i % 2 ? 7 : 1.4}
          opacity=".24"
        />
      ))}
      <path d="M50 229H310" stroke="#ca6139" strokeWidth="2" opacity=".66" />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={'M' + (180 + 23 * i) + ' ' + (151 + Math.abs(i) * 7) + 'l-6 11 6 -3 6 3Z'}
          fill="#995236"
          opacity=".78"
        />
      ))}
    </>
  );
}

function Pin({ x, y, tilt = 0 }: { x: number; y: number; tilt?: number }) {
  return (
    <g transform={'translate(' + screenX(x, y) + ' ' + laneY(y) + ') scale(' + scaleX(y) / 1.8 + ')'}>
      <ellipse cy="1" rx="9" ry="3" opacity=".4" fill="#b06436" />
      <g transform={'rotate(' + tilt + ')'}>
        <path
          d="M-6 0C-15 -18 -1 -21 -6 -33Q-9 -43 0 -43Q9 -43 6 -33C1 -21 15 -18 6 0Z"
          fill="url(#bnPorcelain)"
          stroke="#342351"
          strokeWidth="2"
        />
        <path d="M-5 -29h10m-10 4h10" stroke="#e52160" strokeWidth="3" />
      </g>
    </g>
  );
}

function Frames({
  score,
  count,
  round,
  complete,
}: {
  score: number[][];
  count: number;
  round: number;
  complete: boolean;
}) {
  const totals = bowlingScores(score, count);
  return (
    <div className="sport20Marks" aria-label="Bowling scorecard">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} data-active={i === round && !complete} aria-label={'Frame ' + (i + 1)}>
          <span>{score[i] ? frameMarks(score[i]) : '·'}</span>
          <b>{totals[i] ?? '–'}</b>
        </div>
      ))}
    </div>
  );
}

function Bowl(ctx: Context) {
  const { m, room, busy, local, seat, send } = ctx,
    s = m.bowling!,
    { last } = s;
  const [aim, aimAt] = useState(0);
  const [spin, curve] = useState(0);
  const [power, charge] = useState(85);
  const rec = useMemo(() => last && simulateRoll(last.standing, last, true), [last]);
  const flight = useFlight(!!last, last ? 1120 + (100 - last.power) * 13 : 0);
  const active = !flight.playing && !m.finished && !busy && (local || m.turn === seat);
  const playing = flight.playing || m.finished;
  const frame = playing && rec?.frames[Math.floor((rec.frames.length - 1) * flight.frame)];
  const pitcher = playing && last ? last.seat : m.turn;
  const throwBall = (x: number, p: number) => {
    if (active) send({ type: 'bowling', step: s.step, aim: x, power: p, spin });
  };
  const gestures = useAim(active, (p, start, release) => {
    const swipe = start.y > 210;
    if (swipe && start.y - p.y < 35) return;
    const dir = swipe ? (p.x - start.x) / 2 : (p.x - 180) / 1.84;
    const target = clamp(Math.round(dir), -55, 55);
    const force = swipe ? clamp(Math.round(33 + (start.y - p.y) / 2.8), 40, 100) : power;
    aimAt(target);
    charge(force);
    if (release && swipe) throwBall(target, force);
  });
  const ball = frame ? frame[0] : { x: 0, y: -225 };
  const pins = frame
    ? frame.slice(1)
    : s.standing.map((i) => ({ ...bowlingPins[i], id: i, down: false, vx: 0 }));
  // During a replay the match may already have moved on to the other player or frame.
  const count = m.quick ? 3 : 10;
  const showingLast = playing && !!last;
  const displayedFrame = showingLast ? last.frame : m.round;
  const rolls = s.frames[pitcher][displayedFrame] ?? [];
  const roll = rolls.length + (showingLast ? 0 : 1);
  const bonus = displayedFrame === count - 1 && (roll === 3 || (roll === 2 && rolls[0] === 10));
  const mark = last && frameMarks(s.frames[last.seat][last.frame]).at(-1);
  const label = !last
    ? ''
    : mark === 'X'
      ? 'Strike!'
      : mark === '/'
        ? 'Spare!'
        : rec?.gutter
          ? 'Gutter ball'
          : last.pins + (last.pins === 1 ? ' pin' : ' pins');
  const result = last && room.players[last.seat].name + ' · ' + label;
  return (
    <SportsGame
      ctx={ctx}
      actor={pitcher}
      flight={flight}
      ratio={360 / 320}
      trim={357}
      record={
        m.finished ? (
          room.players.map((p, i) => (
            <div key={i}>
              {p.name}
              <Frames score={s.frames[i]} round={m.round} count={count} complete />
            </div>
          ))
        ) : (
          <Frames score={s.frames[pitcher]} count={count} round={displayedFrame} complete={false} />
        )
      }
      kicker={
        <b>
          {showingLast && 'Frame ' + (displayedFrame + 1) + ' · '}
          {bonus ? 'Bonus roll' : 'Roll ' + roll}
        </b>
      }
      hint="Swipe up to roll or set your shot. Try a little spin to hit the pocket."
      result={result}
      fire={() => throwBall(aim, power)}
      action="Roll"
      field={
        <svg
          viewBox="0 0 360 320"
          {...gestures}
          role="img"
          aria-label={
            'Bowling lane. ' +
            s.standing.length +
            (s.standing.length === 1 ? ' pin standing.' : ' pins standing.')
          }
        >
          <Alley />
          {active &&
            Array.from({ length: 17 }, (_, i) => {
              const t = (i + 1) / 18;
              const x = laneX({ aim, spin, power }, t),
                y = -225 + 225 * t;
              return (
                <circle
                  key={i}
                  cx={screenX(x, y)}
                  cy={laneY(y)}
                  r={3.8 - t * 1.8}
                  fill={Math.abs(x) >= 48 ? '#ce255a' : '#67439e'}
                  opacity=".85"
                />
              );
            })}
          {pins
            .slice()
            .sort((a, b) => b.y - a.y)
            .map((p) => {
              if (p.y > 84 || Math.abs(p.x) > 55) return null;
              const moved = Math.hypot(p.x - bowlingPins[p.id].x, p.y - bowlingPins[p.id].y);
              return (
                <Pin
                  key={p.id}
                  x={p.x}
                  y={p.y}
                  tilt={p.down ? Math.min(90, moved * 6) * (p.vx > 0 ? 1 : -1) : 0}
                />
              );
            })}
          {ball.y < 84 && (
            <g
              transform={
                'translate(' +
                screenX(ball.x, ball.y) +
                ' ' +
                laneY(ball.y) +
                ') scale(' +
                scaleX(ball.y) / 2.92 +
                ')'
              }
            >
              <ellipse rx="25" ry="6" cy="19" fill="#814329" opacity=".46" />
              <g transform={'rotate(' + (225 + ball.y) * 2.8 + ')'}>
                <circle r="24" fill="url(#bnBall)" stroke="#23205a" strokeWidth="2.4" />
                <path d="M-20 11Q-8 -23 21 -10" fill="none" stroke="#f5d7fc" strokeWidth="3" />
                <circle cx="9" cy="4" r="3.7" fill="#302457" />
                <circle cx="1" cy="-5" r="3.7" fill="#302457" />
                <circle cx="-5" cy="9" r="3.7" fill="#302457" />
              </g>
            </g>
          )}
          {last?.pins === last?.standing.length && (
            <Burst x={180} y={70} t={(flight.frame - 0.65) / 0.35} size={72} />
          )}
        </svg>
      }
    >
      <div className="sport20Ranges">
        <AimSlider title="Aim" lo={-55} hi={55} value={aim} set={aimAt} />
        <AimSlider title="Spin" lo={-18} hi={18} value={spin} set={curve} />
        <AimSlider title="Power" lo={40} hi={100} value={power} set={charge} unit="%" />
      </div>
    </SportsGame>
  );
}

export function BowlingGame(ctx: Context) {
  return <Bowl key={ctx.m.key + ':' + ctx.m.bowling!.step} {...ctx} />;
}
