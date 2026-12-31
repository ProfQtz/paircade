'use client';
import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import type { Context } from './play';
import { Avatar } from './bits';

type PuzzleView = Context & { replaySeat?: number };

export function PuzzleScores({ m, room, replaySeat }: PuzzleView) {
  return (
    <div className="p20Scores">
      {room.players.map(({ name, avatar }, i) => (
        <div key={i} data-on={(m.finished ? m.winner : replaySeat ?? m.turn) === i || undefined}>
          <Avatar index={avatar} size={26} />
          <strong>{name}</strong>
          <b>{m.points[i]}</b>
        </div>
      ))}
    </div>
  );
}

export function PuzzleTurn({ m, room, local, seat, replaySeat }: PuzzleView) {
  return (
    <h2 role="status" className="p20Turn">
      {m.finished
        ? <><Trophy size={22} fill="#ffd662" stroke="#93570c" />
            {m.winner === -1 ? 'It’s a draw!' : room.players[m.winner].name + ' wins!'}</>
        : replaySeat !== undefined ? room.players[replaySeat].name + '’s move'
        : m.turn === seat && !local ? 'Your turn' : room.players[m.turn].name + '’s turn'}
    </h2>
  );
}

export const gridName = (i: number) => String.fromCharCode(65 + i % 7) + (Math.floor(i / 7) + 1);

// The parent keys each turn so this short replay runs once even with room polling.
export function useReplay(length: number, frameMs: number) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFrame(length);
      return;
    }
    const begin = performance.now();
    let id: number;
    function tick(now: number) {
      const n = Math.max(0, Math.floor((now - begin) / frameMs));
      setFrame(n);
      if (n < length) id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [length, frameMs]);
  return frame;
}
