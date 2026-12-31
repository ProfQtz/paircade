import { cleanRecent, mergeRecent } from '@/lib/rotation';
import { hintStage } from '@/lib/sprint';
import { env } from 'cloudflare:workers';
import {
  onlineMove,
  canApplyMove,
  act,
  makePlayer,
  check,
  GameError,
  validId,
  makeRoom,
  view,
  newMatch,
  type Room,
} from '@/lib/games';

export const dynamic = 'force-dynamic';
const ttl = 12 * 60 * 60 * 1000;
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (v) => alphabet[v % alphabet.length]).join('');
function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
}
type Recovery = { id: string; token: string; pin: string; expires: number };
type Stored = { room: Room; tokens: string[]; recovery?: Recovery };
function snapshot(s: Stored, seat: number, version: number) {
  const pending = s.recovery;
  return {
    ...view(s.room, seat),
    seat,
    version,
    request: pending && { id: pending.id, expires: pending.expires },
  };
}
export async function POST(req: Request) {
  try {
    const db = env.DB;
    if (!db) return reply({ error: 'The room service is unavailable.' }, 503);
    check(req.headers.get('content-type')?.startsWith('application/json'), 'Invalid request.');
    const text = await req.text();
    check(text.length < 150000, 'That drawing is too large. Try undoing a few lines.');
    const b = JSON.parse(text);
    check(
      b && typeof b.token === 'string' && /^[a-f0-9-]{36}$/.test(b.token),
      'Please open your invite again.',
    );
    const now = Date.now();
    if (b.op === 'create') {
      const code = randomCode();
      const room = makeRoom(
        code,
        [makePlayer(b.name, b.avatar, 0)],
        validId(b.id) ? b.id : null,
        b.quick === true,
        cleanRecent(b.recent),
        b.pack,
      );
      if (b.list) act(room, 0, { type: 'playlist', list: b.list });
      await db.batch([
        db
          .prepare('DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE expires <= ? LIMIT 100)')
          .bind(now),
        db
          .prepare('INSERT INTO rooms(code,state,version,expires) VALUES(?,?,1,?)')
          .bind(code, JSON.stringify({ room, tokens: [b.token] }), now + ttl),
      ]);
      return reply({ ...view(room, 0), seat: 0, version: 1 });
    }
    check(
      typeof b.code === 'string' && /^[A-Z2-9]{8}$/.test(b.code),
      'Enter the eight characters in your room code.',
    );
    for (let attempt = 0; attempt < 5; attempt++) {
      const rec = await db
        .prepare('SELECT state,version,expires FROM rooms WHERE code=? AND expires>?')
        .bind(b.code, now)
        .first<{ state: string; version: number; expires: number }>();
      if (!rec) return reply({ error: 'Room not found. Check the code, or create a new room.' }, 404);
      const stored = JSON.parse(rec.state) as Stored;
      const { room, tokens } = stored;
      if (stored.recovery && stored.recovery.expires <= now) delete stored.recovery;
      const pending = stored.recovery;
      let seat = tokens.indexOf(b.token);
      let recoveryReply:
        { waiting?: boolean; pin?: string; cancelled?: boolean; expires?: number } | undefined;
      if (seat < 0 && b.op === 'recover') {
        check(tokens.length === 2, 'Use your room invite to join.');
        if (pending && pending.token !== b.token)
          return reply({ error: 'A return request is already open. Try again in a moment.' }, 409);
        if (pending) return reply({ waiting: true, pin: pending.pin, expires: pending.expires });
        const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
        stored.recovery = { id: crypto.randomUUID(), token: b.token, pin, expires: now + 120000 };
        recoveryReply = { waiting: true, pin, expires: stored.recovery.expires };
      } else if (seat < 0 && (b.op === 'status' || b.op === 'cancel')) {
        if (!pending || pending.token !== b.token)
          return reply(
            { error: 'The request expired or was declined. You can request to rejoin again.' },
            410,
          );
        if (b.op === 'status') return reply({ waiting: true, expires: pending.expires });
        delete stored.recovery;
        recoveryReply = { cancelled: true };
      } else if (seat < 0) {
        if (b.op !== 'join')
          return reply({ error: 'This seat has moved. Join again to request access.' }, 403);
        if (tokens.length >= 2)
          return reply({ error: 'Both seats are taken. Returning to your date?', full: true }, 409);
        const p = makePlayer(b.name, b.avatar, 1);
        if (p.name.toLowerCase() === room.players[0].name.toLowerCase()) p.name = p.name.slice(0, 16) + ' 2';
        if (p.avatar === room.players[0].avatar) p.avatar = (p.avatar + 1) % 6;
        seat = 1;
        tokens.push(b.token);
        room.players.push(p);
        room.recent = mergeRecent(room.recent, cleanRecent(b.recent));
        if (room.selected) room.match = newMatch(room.selected, 0, [], room.quick, room.recent, room.pack);
        room.revision++;
      } else if (
        b.op === 'read' &&
        room.match?.sprint?.end &&
        !room.match.revealed &&
        now >= room.match.sprint.end
      ) {
        // The first reader after the deadline resolves the round for both players.
        act(room, seat, { type: 'sprint', action: 'timeout', round: room.match.round }, now);
      } else if (
        b.op === 'read' &&
        room.match?.rush?.end &&
        !room.match.revealed &&
        now >= room.match.rush.end
      ) {
        act(room, seat, { type: 'rush', action: 'timeout', round: room.match.round }, now);
      } else if (
        b.op === 'read' &&
        room.match?.words?.end &&
        !room.match.revealed &&
        now >= room.match.words.end
      ) {
        act(room, seat, { type: 'words', action: 'timeout', round: room.match.round }, now);
      } else if (b.op === 'resolve') {
        check(pending && pending.id === b.id, 'That request is no longer active.');
        check(typeof b.accept === 'boolean');
        if (b.accept) {
          check(b.pin === pending.pin, 'Check the six digits with your partner.');
          tokens[1 - seat] = pending.token;
        }
        delete stored.recovery;
      } else if (
        b.op === 'join' ||
        b.op === 'read' ||
        b.op === 'status' ||
        b.op === 'cancel' ||
        b.op === 'recover'
      ) {
        if (b.op === 'read' && b.since === rec.version) {
          const active = room.match?.sprint;
          if (!active?.end || room.match?.revealed || b.hints === hintStage(active.end, now))
            return reply({ same: true });
        }
        return reply(snapshot(stored, seat, rec.version));
      } else if (b.op === 'end') {
        const result = await db
          .prepare('DELETE FROM rooms WHERE code=? AND version=?')
          .bind(room.code, rec.version)
          .run();
        if (result.meta.changes) return reply({ ended: true });
        continue;
      } else {
        check(b.op === 'move' && b.move);
        if (!canApplyMove(room, seat, b))
          return reply({ error: 'The game has moved on. Your screen is updating.' }, 409);
        onlineMove(room, seat, b.move);
        if (b.move.type === 'spin' && b.move.hint && room.match) {
          room.match.hintRevisions ??= [0, 0];
          room.match.hintRevisions[seat] = room.revision;
        }
      }
      const updated = await db
        .prepare('UPDATE rooms SET state=?,version=version+1,expires=? WHERE code=? AND version=?')
        .bind(JSON.stringify(stored), seat < 0 ? rec.expires : now + ttl, room.code, rec.version)
        .run();
      if (updated.meta.changes) return reply(recoveryReply ?? snapshot(stored, seat, rec.version + 1));
    }
    return reply({ error: 'Please try that move again.' }, 409);
  } catch (e) {
    if (e instanceof GameError || e instanceof SyntaxError)
      return reply({ error: e instanceof GameError ? e.message : 'Invalid request.' }, 400);
    console.error('Room operation failed', e instanceof Error ? e.name : 'unknown');
    return reply({ error: 'Couldn’t update the room. Please try again.' }, 503);
  }
}
