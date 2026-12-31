import { check } from './common';
import { dayText, realDay } from './us-info';
import type { Keepsake } from './keepsake';

const format = 'paircade-capsule-1';
// Export only the two sealed packets and their addressing data, never captions, room or chat.
export function backupCapsule(x: Keepsake) {
  check(x.game === 'capsule' && x.envelopes?.length === 2);
  return JSON.stringify({
    format,
    id: x.id,
    when: x.when,
    day: x.envelopes[0].day,
    players: x.players.map(({ name, avatar }) => ({ name, avatar })),
    messages: x.envelopes.map((l) => l.body),
  });
}
export function restoredCapsule(json: string): Keepsake {
  check(json.length < 24000);
  const x = JSON.parse(json);
  check(x?.format === format && typeof x.id === 'string' && /^[0-9a-f-]{36}-final$/.test(x.id));
  check(realDay(x.day) && Number.isSafeInteger(x.when) && x.when > 0 && x.when < 8640000000000000);
  check(
    Array.isArray(x.players) &&
      x.players.length === 2 &&
      Array.isArray(x.messages) &&
      x.messages.length === 2,
  );
  const players = x.players.map((p: { name: string; avatar: number }) => {
    check(
      p &&
        typeof p.name === 'string' &&
        p.name.trim() &&
        p.name.length <= 24 &&
        Number.isInteger(p.avatar) &&
        p.avatar >= 0 &&
        p.avatar < 6,
    );
    return { name: p.name, avatar: p.avatar };
  });
  const envelopes = x.messages.map((body: string, from: number) => {
    check(
      typeof body === 'string' &&
        body.length <= 7000 &&
        body.startsWith(x.day + '.') &&
        /^\d{4}-\d\d-\d\d\.[A-Za-z0-9+/]{16}\.[A-Za-z0-9+/]{23,}={0,2}$/.test(body),
    );
    return { from, body, day: x.day, label: 'A message for us' };
  });
  return {
    id: x.id,
    when: x.when,
    kind: 'notes',
    title: 'Time Capsule',
    game: 'capsule',
    subtitle: 'Opens ' + dayText(x.day) + ' · 00:00 UTC',
    blocks: [],
    envelopes,
    players,
    favourite: false,
    caption: '',
  };
}
