import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';
const lifetime = 180 * 24 * 60 * 60 * 1000;
const respond = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
const invalid = () => respond({ error: 'Check your list and try again.' }, 400);
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

// The fragment in a shared URL is an edit capability. Keep it out of GET requests.
// Only fixed-size selections can be stored, never personal messages or names.
export async function POST(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return invalid();
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin)
    return respond({ error: 'Open the list on this site.' }, 403);
  let input;
  try {
    const text = await request.text();
    if (text.length > 640) return invalid();
    input = JSON.parse(text);
  } catch {
    return invalid();
  }
  if (!input || typeof input !== 'object') return invalid();
  const { op, id, choices, index, value } = input;
  const db = env.DB;
  const now = Date.now();
  const offline = () => respond({ error: 'Couldn’t connect to your list. Please try again.' }, 503);
  if (!db) return offline();
  try {
    if (op === 'create') {
      if (typeof choices !== 'string' || choices.length !== 180 || !/^[012]+$/.test(choices))
        return invalid();
      const key = crypto.randomUUID();
      await db.batch([
        db
          .prepare(
            'DELETE FROM shared_lists WHERE id IN (SELECT id FROM shared_lists WHERE expires<=? LIMIT 50)',
          )
          .bind(now),
        db
          .prepare('INSERT INTO shared_lists(id,choices,version,expires) VALUES(?,?,1,?)')
          .bind(key, choices, now + lifetime),
      ]);
      return respond({ id: key, choices, version: 1 });
    }
    if (!['set', 'read'].includes(op) || typeof id !== 'string' || !uuid.test(id)) return invalid();
    if (
      op === 'set' &&
      (!Number.isInteger(index) || index < 0 || index >= 180 || !['0', '1', '2'].includes(value))
    )
      return invalid();
    // Each write changes one idea atomically, preserving simultaneous edits to other ideas.
    const query =
      op === 'set'
        ? db
            .prepare(
              'UPDATE shared_lists SET choices=substr(choices,1,?) || ? || substr(choices,?),version=version+1,expires=? WHERE id=? AND expires>? RETURNING id,choices,version',
            )
            .bind(index, value, index + 2, now + lifetime, id, now)
        : db.prepare('SELECT id,choices,version FROM shared_lists WHERE id=? AND expires>?').bind(id, now);
    const row = await query.first();
    return row ? respond(row) : respond({ error: 'That list is unavailable or has expired.' }, 404);
  } catch {
    return offline();
  }
}
