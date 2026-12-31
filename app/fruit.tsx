'use client';
import { useState, type PointerEvent } from 'react';
import { ArrowDown, ArrowLeftRight, Citrus } from 'lucide-react';
import {
  fillLine, fruitFloor, fruitNames, fruitWidth, juice, pour, radii, type Orb,
} from '@/lib/fruit';
import type { Context } from './play';
import { useReplay } from './puzzles20';

const palette = [
  ['#6579ed', '#4244bd', '#252168'],
  ['#bd72e5', '#9539b5', '#652488'],
  ['#ffc342', '#f48b20', '#ad4314'],
  ['#ff7478', '#ee325c', '#a91143'],
  ['#ffbb97', '#fa827f', '#bc4752'],
  ['#95da66', '#55ac53', '#127747'],
];

function FruitBadge({ o }: { o: Orb }) {
  const { x, y, fruit } = o;
  const [colour, shadow, rim] = palette[fruit];
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + radii[fruit] / 32 + ')'}>
      <circle r="31" fill={shadow} stroke={rim} strokeWidth="2.5" />
      <ellipse cy="-3" rx="30" ry="27" fill={colour} />
      {fruit === 0 ? <path d="M-10 -24L-4 -23L0 -28L4 -23L11 -24L7 -19L10 -14L0 -17L-9 -14L-6 -19Z" fill={shadow} />
        : fruit === 5 ? (
          <g fill="none" stroke={rim} strokeWidth="3" strokeLinecap="round">
            <path d="M-10 -27Q-31 0 -10 27M10 -27Q31 0 10 27M0 -28V-16M0 19V28" />
          </g>
        ) : <>
          {fruit === 4 && <path d="M0 -29Q-8 -21 -2 -14" fill="none" stroke={shadow} strokeWidth="3" />}
          <path d="M1 -23Q-3 -26 1 -33" stroke="#773812" fill="none" strokeWidth="4" strokeLinecap="round" />
          <path d="M1 -26Q4 -39 19 -34Q15 -21 1 -26Z" stroke="#166541" strokeWidth="2" fill="#8bd84a" />
        </>}
      <ellipse cx="-18" cy="-14" rx="4" ry="6" transform="rotate(36 -18 -14)" opacity=".78" fill="#fff" />
      <g stroke="#342043" strokeWidth="3.9" strokeLinecap="round" fill="none">
        {fruit === 2 || fruit === 4
          ? <path d="M-16 1Q-12 -5 -8 1M8 1Q12 -5 16 1" />
          : <path d="M-11 -2V2M11 -2V2" />}
        {fruit === 1
          ? <circle r="2.6" cy="6" strokeWidth="2.6" />
          : <path d="M-5 5 Q0 12 5 5" strokeWidth="2.7" />}
      </g>
      <path d="M-20 6h5M15 6h5" stroke="#ff96a5" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function Mini({ fruit }: { fruit: number }) {
  return (
    <svg viewBox="-36 -36 72 72" aria-label={fruitNames[fruit]} role="img">
      <g transform={'scale(' + 31 / radii[fruit] + ')'}>
        <FruitBadge o={{ x: 0, y: 0, fruit }} />
      </g>
    </svg>
  );
}

export function FruitScore({ m }: Context) {
  const s = m.fruit!;
  return (
    <span className="headMini"><Citrus size={16} />{m.finished ? s.step : s.step + 1} / {s.limit}</span>
  );
}

function Turn({ m, room, seat, local, send, busy }: Context) {
  const { last, step, next, trade, pressed, overflow, orbs } = m.fruit!;
  const [swap, choose] = useState(false);
  const [aim, target] = useState(fruitWidth / 2);
  const fruit = next[Number(swap)];
  const radius = radii[fruit];
  const x = Math.max(radius, Math.min(fruitWidth - radius, aim));
  // Reconnects and polling can replace last with an equivalent object. Only the move number starts a replay.
  const [frames] = useState(() => last ? pour(last, true).frames : []);
  const frame = frames[useReplay(frames.length, 19)];
  const lane = frame && last ? last.lane : step % 3;
  const mine = local || seat === m.turn;
  const live = mine && !busy && !frame && !m.finished;
  const player = room.players[m.turn].name;
  function point(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary || !live) return;
    const svg = e.currentTarget;
    const bounds = svg.getBoundingClientRect();
    target(Math.round((e.clientX - bounds.left - svg.clientLeft) / svg.clientWidth * fruitWidth));
  }
  const heading = m.finished ? overflow ? 'Basket full!' : 'Shift complete!'
      : frame && last ? room.players[last.seat].name + '’s drop'
      : mine && !local ? 'Your drop' : player + ' to drop';
  const hint = m.finished ? 'You made ' + m.score + ' juice in ' + step + ' drops together.'
    : !last ? mine ? 'Aim a merge in the gold lane for double juice.' : 'Watch the first drop. You’re up next.'
    : last.made
      ? (last.made === 1 ? 'Fusion!' : last.made + ' merges!') + ' +' + last.earned + ' juice'
      : 'Match two of a kind. Stay under the red line.';
  return (
    <div className="p20 p20Fruit">
      <div className="p20Stand">
        <b><Citrus size={17} />{m.score} juice</b>
        <span><Mini fruit={5} /> ×{pressed}</span>
        {!m.finished && <span>Next <Mini fruit={next[Number(!swap)]} /></span>}
      </div>
      <div className="p20Field p20Basket">
        <svg
          viewBox={'0 0 ' + fruitWidth + ' ' + fruitFloor}
          role="img"
          data-aim={live || undefined}
          aria-label={'Juice stand with ' + orbs.length + ' fruits. Double points in the ' + ['left', 'middle', 'right'][lane] + ' lane.'}
          onPointerDown={(e) => {
            if (live && e.isPrimary && e.button === 0) {
              e.currentTarget.setPointerCapture(e.pointerId);
              point(e);
            }
          }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}
        >
          <defs>
            <linearGradient id="p20Sky" x2="0" y2="1">
              <stop stopColor="#a0e6ef" /><stop offset="1" stopColor="#fffae7" />
            </linearGradient>
            <pattern id="p20Lane" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <rect width="12" height="12" fill="#ffe98c" /><rect width="5" height="12" fill="#ffd973" />
            </pattern>
          </defs>
          <rect width={fruitWidth} height={fruitFloor} fill="url(#p20Sky)" />
          <g fill="white" opacity=".72">
            <path d="M12 41q-6 -11 9 -11q10 -22 23 -4q13 -3 12 7q13 1 8 8Z" />
            <path d="M211 26q-3 -9 10 -9q12 -16 24 -1q12 -1 13 10Z" />
          </g>
          <path d="M0 221Q50 185 125 238T286 212V313H0Z" fill="#9bdba3" />
          <path d="M0 245Q80 266 171 225T286 254V313H0Z" fill="#78c89f" />
          <rect y={fillLine} width={fruitWidth} height={fruitFloor - fillLine} fill="#fff" opacity=".48" />
          {(!m.finished || frame) && <g transform={'translate(' + lane * fruitWidth / 3 + ' 0)'}>
            <rect width={fruitWidth / 3} height={fruitFloor - fillLine} y={fillLine} fill="url(#p20Lane)" opacity=".64" />
            <text x={fruitWidth / 6} y={fillLine + 23} fontSize="16" fill="#83550b" textAnchor="middle" fontWeight="900">×2</text>
          </g>}
          <path d={'M0 ' + fillLine + 'H' + fruitWidth} stroke="#cc4060" strokeWidth="2" strokeDasharray="7 4" />
          {live && <path d={'M' + x + ' 30V' + fruitFloor} stroke="#1e6176" strokeWidth="2" strokeDasharray="4 4" />}
          {(frame?.orbs ?? orbs).map((o, i) => <FruitBadge key={i} o={o} />)}
          {frame?.flashes.map((f) => (
            <g key={f.tick + '-' + f.x + '-' + f.y} transform={'translate(' + f.x + ' ' + f.y + ')'}>
              <text className="p20Earn" textAnchor="middle">
                +{juice[f.fruit] * (Math.floor(f.x * 3 / fruitWidth) === lane ? 2 : 1)}
              </text>
            </g>
          ))}
          {!frame && !m.finished && <FruitBadge o={{ x, y: 32, fruit }} />}
        </svg>
      </div>
      <div className="p20Actions">
        <h2 className="p20Turn" role="status">{heading}</h2>
        {!m.finished && <>
          <input
            type="range" min={radius} max={fruitWidth - radius} step={1}
            value={x} disabled={!live} aria-label={'Aim ' + fruitNames[fruit].toLowerCase()}
            onChange={(e) => target(Number(e.target.value))}
          />
          <div className="p20Buttons">
            <button
              type="button" className="p20Tool" disabled={!live || !trade[m.turn]}
              onClick={() => choose(!swap)} aria-pressed={swap}
            >
              <ArrowLeftRight size={17} /> {trade[m.turn] ? swap ? 'Undo' : 'Trade' : 'Used'}
            </button>
            <button
              type="button" className="btn purple" disabled={!live}
              onClick={() => send({ type: 'fruit', step, x, trade: swap })}
            >
              <ArrowDown size={18} /> Drop
            </button>
          </div>
        </>}
        <p className="p20Guide" role="status">{hint}</p>
        <div className="p20Order" aria-label="Merge order">
          {fruitNames.map((name, i) => <Mini fruit={i} key={name} />)}
        </div>
      </div>
    </div>
  );
}

export function FruitGame(ctx: Context) {
  return <Turn key={ctx.m.fruit!.step} {...ctx} />;
}
