'use client';
import { useRef, useState, type PointerEvent } from 'react';
import { Gem, Lightbulb } from 'lucide-react';
import { gemHint, jewelSide, swapGems } from '@/lib/gems';
import type { Context } from './play';
import { gridName, PuzzleScores, PuzzleTurn, useReplay } from './puzzles20';

const names = ['Ruby', 'Sapphire', 'Amber', 'Emerald', 'Amethyst'];
// Both silhouette and colour identify the stones.
const cuts = [
  ['#ff7898', '#e82c62', '#9b0e54', 'M4 17 Q7 -1 24 12 Q41 -1 44 17 Q46 25 24 42 Q2 25 4 17', 'M5 17 L16 17 L24 12 L32 17 L44 17 L24 30 Z'],
  ['#96e7ff', '#299cf8', '#2755cb', 'M24 2 L44 23 L24 46 L4 23 Z', 'M4 23 L24 2 L24 31 Z'],
  ['#ffef95', '#ffb510', '#e46d14', 'M24 3 L44 40 L4 40 Z', 'M24 3 L24 28 L4 40 Z'],
  ['#99ffd6', '#1cd4ae', '#098381', 'M5 13 L13 5 H35 L43 13 V35 L35 43 H13 L5 35 Z', 'M5 13 L13 5 H35 L43 13 L33 17 H15 L5 35 Z'],
  ['#eeb8ff', '#b76afe', '#7236da', 'M14 5 H34 L45 24 L34 43 H14 L3 24 Z', 'M14 5 H34 L39 14 L24 29 L3 24 Z'],
];

function Jewel({ colour }: { colour: number }) {
  const [light, main, dark, outside, face] = cuts[colour];
  return (
    <svg className="p20Jewel" viewBox="0 0 48 48" aria-hidden="true" strokeLinejoin="round">
      <path d={outside} fill={main} stroke={dark} strokeWidth="2.9" />
      <path d={face} fill={light} />
      <path d={outside} transform="translate(7 6) scale(.71)" fill={main} stroke={dark} strokeWidth="2" opacity=".52" />
      <path d={outside} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".68" />
      <path d="M19 13 L15 18" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="31" cy="30" r="2" fill="white" opacity=".74" />
    </svg>
  );
}

export function GemsScore({ m }: Context) {
  const s = m.gems!;
  return <span className="headMini"><Gem size={16} />{Math.min(s.limit, Math.floor(s.step / 2) + 1)} / {s.limit}</span>;
}

function Turn(ctx: Context) {
  const { m, room, seat, local, busy, send } = ctx;
  const { grid, step, last } = m.gems!;
  const [pick, choose] = useState(-1);
  const [hint, hinting] = useState<number[]>([]);
  const [warn, warning] = useState('');
  const swipe = useRef<{ pointer: number; x: number; y: number } | null>(null);
  const frame = useReplay(last?.waves.length ?? 0, 355);
  const wave = last?.waves[frame];
  const bonus = wave && last ? last.bonus : m.gems!.bonus;
  const live = !busy && !m.finished && !wave && (local || seat === m.turn);
  function change(from: number, to: number) {
    if (!live) return;
    warning('');
    if (!hint.includes(to) || from >= 0) hinting([]);
    if (from === to) {
      choose(-1);
    } else if (from < 0 || Math.abs(from % 7 - to % 7) + Math.abs(Math.floor(from / 7) - Math.floor(to / 7)) > 1) {
      choose(to);
    } else if (!swapGems(grid, from, to)) {
      warning('That swap won’t make a line. Try another pair.');
      choose(-1);
    } else {
      choose(-1);
      send({ type: 'gems', step, from, to });
    }
  }
  function release(e: PointerEvent<HTMLButtonElement>, from: number) {
    const start = swipe.current;
    if (!start || start.pointer !== e.pointerId) return;
    swipe.current = null;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < e.currentTarget.offsetWidth * 0.33) {
      change(pick, from);
      return;
    }
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const to = from + (horizontal ? Math.sign(dx) : Math.sign(dy) * jewelSide);
    if (to < 0 || to >= grid.length || (horizontal && Math.floor(to / 7) !== Math.floor(from / 7))) return;
    change(from, to);
  }
  const replaySeat = wave ? last?.seat : undefined;
  const summary = last
    ? room.players[last.seat].name + ' +' + last.total +
      (last.waves.length > 1 ? ' · ' + last.waves.length + ' cascades' : '') +
      (last.shuffled ? ' · New board' : '')
    : 'Line up at least three of a kind.';
  return (
    <div className="p20 p20Gems">
      <PuzzleScores {...ctx} replaySeat={replaySeat} />
      <div className="p20Field p20Mine" role="group" aria-label="Shared gem board" aria-disabled={!live}>
        {(wave?.grid ?? grid).map((kind, i) => (
          <button
            key={i}
            aria-label={gridName(i) + ' ' + names[kind] + (kind === bonus ? ', double points' : '')}
            type="button"
            disabled={!live}
            aria-pressed={pick === i}
            data-hint={hint.includes(i) || undefined}
            data-hit={wave?.cleared.includes(i) || undefined}
            data-shift={frame === 0 && last
              ? i === last.from ? last.to - last.from : i === last.to ? last.from - last.to : undefined
              : undefined}
            onPointerDown={(e) => {
              if (!live || !e.isPrimary || e.button !== 0) return;
              swipe.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => release(e, i)}
            onPointerCancel={(e) => { if (swipe.current?.pointer === e.pointerId) swipe.current = null; }}
            onClick={(e) => { if (!e.detail) change(pick, i); }}
          >
            <span key={frame} data-fall={frame > 0 && last?.waves[frame - 1]?.cleared.some((j) => j % 7 === i % 7 && j >= i) || undefined}>
              <Jewel colour={kind} />
            </span>
          </button>
        ))}
        {wave && <strong key={frame} className="p20Points">+{wave.earned}</strong>}
      </div>
      <div className="p20Actions">
        <PuzzleTurn {...ctx} replaySeat={replaySeat} />
        {!m.finished && (
          <div className="p20GemTools">
            <span><Jewel colour={bonus} /> {names[bonus]} ×2</span>
            <button
              className="p20Tool" type="button" disabled={!live}
              onClick={() => { choose(-1); warning(''); hinting(hint.length ? [] : gemHint(grid)); }}
            >
              <Lightbulb size={18} fill="#ffde68" /> {hint.length ? 'Hide hint' : 'Hint'}
            </button>
          </div>
        )}
        <p role="status" className="p20Guide">
          {warn || (hint.length
            ? pick < 0 ? 'Swap the highlighted gems (' + hint.map(gridName).join(' and ') + ').'
              : 'Tap the other highlighted gem (' + gridName(hint[0] === pick ? hint[1] : hint[0]) + ').'
            : pick >= 0 ? 'Tap a neighbouring gem to swap.'
            : last ? summary : live ? 'Swipe or tap two neighbours to match three.' : 'Watch the first swap. You’re up next.')}
        </p>
      </div>
    </div>
  );
}

export function GemsGame(ctx: Context) {
  return <Turn key={ctx.m.gems!.step} {...ctx} />;
}
