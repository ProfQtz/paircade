import { env } from 'cloudflare:workers';
import { dateCode, futureDay, realDay, usLimit } from '@/lib/us-info';

export const dynamic = 'force-dynamic';
const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const encode = (v: Uint8Array) => btoa(String.fromCharCode(...v));
const respond = (value: object, status = 200) =>
  Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store' } });
const invalid = () => respond({ error: 'Check your capsule and try again.' }, 400);
const encoder = new TextEncoder();

// A date has one server-held key, no account or saved message. The random IV
// belongs to one note. The date is authenticated as part of the sealed packet.
export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return invalid();
  const raw = await request.text();
  if (raw.length > 12000) return invalid();
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return invalid();
  }
  if (!value || !realDay(value.day) || !['seal', 'open'].includes(value.op)) return invalid();
  const { op, day, body } = value;
  const now = Date.now();
  if (typeof body !== 'string' || !body.trim()) return invalid();
  if (op === 'open' && day > dateCode(now)) return respond({ error: 'This capsule is still sealed.' }, 423);
  if (op === 'seal' && (!futureDay(day, now) || body.length > usLimit * 2 + 100)) return invalid();
  const db = env.DB;
  if (!db) return respond({ error: 'The capsule service is unavailable.' }, 503);
  try {
    if (op === 'seal') {
      const secret = encode(crypto.getRandomValues(new Uint8Array(32)));
      await db.prepare('INSERT OR IGNORE INTO capsule_days(day,secret) VALUES(?,?)').bind(day, secret).run();
    }
    const row = await db
      .prepare('SELECT secret FROM capsule_days WHERE day=?')
      .bind(day)
      .first<{ secret: string }>();
    if (!row) return invalid();
    const key = await crypto.subtle.importKey('raw', bytes(row.secret), 'AES-GCM', false, [
      'encrypt',
      'decrypt',
    ]);
    const additionalData = encoder.encode(day);
    if (op === 'seal') {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData },
        key,
        encoder.encode(body),
      );
      return respond({ body: day + '.' + encode(iv) + '.' + encode(new Uint8Array(data)) });
    }
    const parts = body.split('.');
    if (parts.length !== 3 || parts[0] !== day || parts[1].length !== 16) return invalid();
    try {
      const data = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: bytes(parts[1]), additionalData },
        key,
        bytes(parts[2]),
      );
      return respond({ body: new TextDecoder().decode(data) });
    } catch {
      return invalid();
    }
  } catch {
    return respond({ error: 'Couldn’t reach the capsule service. Please try again.' }, 503);
  }
}
