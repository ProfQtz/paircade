'use client';
import { useEffect, useState } from 'react';
import { ShieldCheck, LoaderCircle, UsersRound } from 'lucide-react';
import type { Session } from '@/lib/games';

export type Reply = Session & {
  same?: boolean;
  ended?: boolean;
  waiting?: boolean;
  pin?: string;
  expires?: number;
  cancelled?: boolean;
};
type Post = (data: Record<string, unknown>) => Promise<Reply>;
type Ticket = { key: string; pin: string; expires: number };
export function RequestReturn({
  code,
  load,
  post,
  close,
}: {
  code: string;
  load: (s: Session, key: string) => void;
  post: Post;
  close: () => void;
}) {
  const [ticket, set] = useState<Ticket | null>(null);
  const [error, fail] = useState('');
  const [busy, wait] = useState(false);
  const [offline, warn] = useState(false);
  async function ask() {
    wait(true);
    fail('');
    // Reopening the dialog in this tab must resume the same pending request.
    let key: string = crypto.randomUUID();
    try {
      key = sessionStorage.getItem('pc:return:' + code) || key;
      sessionStorage.setItem('pc:return:' + code, key);
    } catch {}
    try {
      const r = await post({ op: 'recover', code, token: key });
      if (!r.waiting) {
        load(r, key);
        return;
      }
      set({ key, pin: r.pin!, expires: r.expires! });
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Could not request access. Try again.');
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (!ticket) return;
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;
    async function poll(t: Ticket) {
      try {
        const r = await post({ op: 'status', code, token: t.key });
        if (cancelled) return;
        if (!r.waiting) {
          load(r, t.key);
          return;
        }
        warn(false);
      } catch (e) {
        if (cancelled) return;
        const status = (e as { status?: number }).status;
        if (status === 404 || status === 410 || Date.now() > t.expires + 12000) {
          set(null);
          fail(
            status === 404
              ? 'The room has ended.'
              : 'The request expired or was declined. You can try again.',
          );
          return;
        }
        warn(true);
      }
      timeout = setTimeout(() => poll(t), 1500);
    }
    timeout = setTimeout(() => poll(ticket), 1000);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [ticket, code, post]);
  async function cancel() {
    if (!ticket) {
      close();
      return;
    }
    wait(true);
    try {
      const r = await post({ op: 'cancel', code, token: ticket.key });
      if (r.cancelled) close();
      else load(r, ticket.key);
    } catch {
      close();
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="mixMeta">
        <UsersRound size={18} />
        Room {code}
      </div>
      <h2>Rejoin your date</h2>
      {ticket ? (
        <>
          <p>
            Tell your partner these six digits on your call. They can enter them under <b>Rejoin request</b>{' '}
            on their screen.
          </p>
          <div className="rejoinPin">{ticket.pin}</div>
          <p className="pairWait" role="status">
            <LoaderCircle className="spin" size={18} />
            {offline ? 'Reconnecting…' : 'Waiting for approval · 2 min limit'}
          </p>
        </>
      ) : (
        <>
          <p>
            Both seats are taken. Ask your partner to let you back into your original seat, with the game and
            scores intact.
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="btn purple wide" disabled={busy} onClick={ask}>
            <ShieldCheck size={19} />
            Request to rejoin
          </button>
        </>
      )}
      <button className="textButton centerLink" disabled={busy} onClick={cancel}>
        {ticket ? 'Cancel request' : 'Back to join'}
      </button>
    </>
  );
}
export function VerifyReturn({
  room,
  resolve,
  busy,
}: {
  room: Session;
  resolve: (accept: boolean, pin: string) => void;
  busy: boolean;
}) {
  const [pin, edit] = useState('');
  return (
    <>
      <div className="mixMeta">
        <ShieldCheck size={19} />
        Rejoin request
      </div>
      <h2>Bring {room.players[1 - room.seat].name} back?</h2>
      <p>
        Ask your partner for the six digits on their new screen. Only approve if you’re sure it’s them. Their
        old tab will disconnect.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          resolve(true, pin);
        }}
      >
        <label className="entry">
          Partner’s six digits
          <input
            value={pin}
            onChange={(e) => edit(e.target.value.replace(/\D/g, '').slice(0, 6))}
            autoComplete="off"
            placeholder="000000"
            inputMode="numeric"
            required
          />
        </label>
        <button className="btn purple wide" disabled={busy || pin.length !== 6}>
          Approve return
        </button>
        <button
          type="button"
          className="textButton centerLink"
          disabled={busy}
          onClick={() => resolve(false, '')}
        >
          Decline request
        </button>
      </form>
    </>
  );
}
