import { validId, type Room } from './games';

export const localCode = 'LOCAL';
export type PausedDate = { room: Room; seat: number; expires: number };

// A tab can join an online room while keeping a one-device date paused.
export function readDate(value: string | null, now = Date.now()): PausedDate | null {
  if (!value) return null;
  try {
    const saved = JSON.parse(value) as PausedDate;
    if (!Number.isFinite(saved?.expires) || saved.expires <= now) return null;
    if (saved.seat !== 0 && saved.seat !== 1) return null;
    const room = saved.room;
    if (room?.code !== localCode || !Array.isArray(room.players) || room.players.length !== 2) return null;
    if (room.match && !validId(room.match.id)) return null;
    return saved;
  } catch {
    return null;
  }
}
