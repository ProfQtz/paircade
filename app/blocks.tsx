'use client';
import { useState } from 'react';
import { Check, Grid2X2, RotateCw, X } from 'lucide-react';
import { blockLines, firstFit, placement, shapeSquares, shapeNames, stone } from '@/lib/blocks';
import type { Context } from './play';
import { gridName, PuzzleScores, PuzzleTurn, useReplay } from './puzzles20';

export function BlocksScore({ m }: Context) {
  const s = m.blocks!;
  return (
    <span className="headMini"><Grid2X2 size={16} />
      {Math.min(Math.floor(s.step / 2) + 1, s.limit)} / {s.limit}
    </span>
  );
}

function Piece({ id, rotation }: { id: number; rotation: number }) {
  const points = shapeSquares(id, rotation);
  const width = Math.max(...points.map((p) => p.x)) + 1;
  const height = Math.max(...points.map((p) => p.y)) + 1;
  const unit = Math.min(16, 42 / height, 68 / width);
  return (
    <span className="p20Piece" style={{ width: unit * width, height: unit * height }} aria-hidden="true">
      {points.map((p, i) => (
        <i data-tile={id % 5 + 1} key={i} style={{
          width: unit - 1, height: unit - 1, left: unit * p.x, top: unit * p.y,
        }}>
          {!i && <b />}
        </i>
      ))}
    </span>
  );
}

function Turn(ctx: Context) {
  const { m, room, seat, local, busy, send } = ctx;
  const { step, last, grids, hands, lines } = m.blocks!;
  const turn = m.turn;
  const [choice, select] = useState(() => {
    const fit = firstFit(grids[turn], hands[turn]);
    return { slot: fit?.slot ?? 0, rotation: fit?.rotation ?? 0, cell: -1 };
  });
  const { slot, cell, rotation } = choice;
  const replay = useReplay(last ? 1 : 0, last?.lines ? 680 : 410) === 0 ? last : undefined;
  const owner = replay ? replay.seat : turn;
  const grid = replay ? replay.preview : grids[turn];
  const hand = hands[turn];
  const ready = !m.finished && (local || seat === turn);
  const live = ready && !busy && !replay;
  const shape = shapeSquares(hand[slot], rotation);
  const placed = placement(grid, shape, cell);
  const { earned, cleared } = blockLines(grid, placed);
  const fits = grid.map((_, i) => placement(grid, shape, i).length > 0);
  const canFit = fits.some(Boolean);
  const rival = 1 - owner;
  const name = room.players[rival].name;
  const rows = last?.swept;
  const guide = m.finished
    ? lines.map((n, i) => room.players[i].name + ' cleared ' + n + (n === 1 ? ' line' : ' lines')).join(' · ')
    : replay ? '+' + replay.earned + (replay.earned === 1 ? ' point' : ' points') + (replay.lines ? ' · ' + replay.lines + (replay.lines === 1 ? ' line cleared' : ' lines cleared') : '')
    : !ready ? 'Watch the other board. Your turn is next.'
    : !canFit ? 'Try rotating or choose a different shape.'
    : cell >= 0 && !placed.length ? 'Try one of the glowing spaces.'
    : placed.length ? (cleared.length ? 'Line clear! Send a rock per line.' : 'Tap another space to move it.')
    : rows ? 'No space! ' + rows + (rows === 1 ? ' row swept.' : ' rows swept.')
    : last?.rocks.length ? last.rocks.length + (last.rocks.length === 1 ? ' rock landed!' : ' rocks landed!') + ' Clear them in a line.'
    : 'Tap where the white dot should go.';

  return (
    <div className="p20 p20Blocks">
      <PuzzleScores {...ctx} replaySeat={replay?.seat} />
      <div className="p20Field p20Grid" role="group" aria-label={room.players[owner].name + '’s board'}>
        {grid.map((value, i) => {
          const preview = placed.includes(i);
          const title = preview ? 'preview' : value === stone ? 'rock' : value ? 'block' : 'empty';
          return (
            <button key={i} type="button"
              aria-label={gridName(i) + ', ' + title}
              disabled={!live || !!value}
              data-tile={preview ? hand[slot] % 5 + 1 : value}
              data-preview={preview || undefined}
              data-fit={(live && cell >= 0 && !placed.length && fits[i]) || undefined}
              data-line={cleared.includes(i) || undefined}
              data-arrival={(!replay && !m.finished && last?.rocks.includes(i) && value === stone) || undefined}
              data-placed={(replay && replay.placed.includes(i)) || undefined}
              data-clear={(replay && replay.cleared.includes(i)) || undefined}
              onClick={() => select({ ...choice, cell: i })}
            >
              {value === stone ? <X /> : i === placed[0] ? <b /> : null}
            </button>
          );
        })}
        {replay && <strong className="p20Points">+{replay.earned}</strong>}
      </div>
      <div className="p20Actions">
        <div className="p20Opp">
          <div>
            <PuzzleTurn {...ctx} replaySeat={replay?.seat} />
            <p role="status" className="p20Guide">{guide}</p>
          </div>
          <div aria-label={name + '’s board'} title={name + '’s board'} role="img" className="p20Mini">
            {grids[rival].map((v, i) => <i key={i} data-tile={v} />)}
          </div>
        </div>
        {!m.finished && <>
          <div className="p20Tray" role="group" aria-label="Pick a shape">
            {hand.map((id, index) => (
              <button
                key={index} type="button" disabled={!live}
                aria-pressed={index === slot}
                aria-label={shapeNames[id] + ', piece ' + (index + 1)}
                onClick={() => select({ slot: index, rotation: 0, cell: -1 })}
              >
                <Piece id={id} rotation={slot === index ? rotation : 0} />
              </button>
            ))}
          </div>
          <div className="p20Buttons">
            <button
              className="p20Tool" type="button" disabled={!live || hand[slot] === 3}
              onClick={() => select({ ...choice, rotation: (rotation + 1) % 4 })}
            >
              <RotateCw size={18} /> Rotate
            </button>
            <button
              className="btn purple" type="button" disabled={!live || !placed.length}
              onClick={() => send({ type: 'blocks', step, slot, rotation, cell })}
            >
              <Check size={18} /> Place{placed.length ? ' +' + earned : ''}
            </button>
          </div>
        </>}
      </div>
    </div>
  );
}

export function BlocksGame(ctx: Context) {
  return <Turn key={ctx.m.blocks!.step} {...ctx} />;
}
