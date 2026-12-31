'use client';
import { useState } from 'react';
import { Heart, LockKeyhole, Mail, MailOpen } from 'lucide-react';
import { dayText, type Envelope } from '@/lib/us-info';
import type { Player } from '@/lib/games';

export async function capsuleRequest(op: 'seal' | 'open', day: string, body: string): Promise<string> {
  const res = await fetch('/api/capsule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, day, body }),
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  const value = (await res.json()) as { body?: string; error?: string };
  if (!res.ok || !value.body) throw new Error(value.error || 'Check your connection and try again.');
  return value.body;
}
function Letter({ item, players }: { item: Envelope; players: Player[] }) {
  const [opened, reveal] = useState(''),
    [busy, wait] = useState(false),
    [problem, fail] = useState('');
  const { from, day, body, label } = item;
  const date = day ? dayText(day) : '';
  const name = players[from].name;
  async function open() {
    fail('');
    if (opened) {
      reveal('');
      return;
    }
    if (!day) {
      reveal(body);
      return;
    }
    wait(true);
    try {
      reveal(await capsuleRequest('open', day, body));
    } catch (e) {
      fail(
        e instanceof Error && e.message.includes('still sealed')
          ? 'Sealed until ' + date + ' at 00:00 UTC.'
          : 'Couldn’t open this capsule. Check your connection and try again.',
      );
    } finally {
      wait(false);
    }
  }
  return (
    <article className={'usLetter' + (opened ? ' opened' : '')}>
      <div className="usLetterTop">
        <div className="usEnvelopeIcon">
          {opened ? <MailOpen size={27} /> : day ? <LockKeyhole size={24} /> : <Mail size={29} />}
        </div>
        <div>
          <small>{day ? 'From ' + name : 'For ' + players[1 - from].name + ' · From ' + name}</small>
          <strong>{day ? 'Opens ' + date + ' · 00:00 UTC' : 'Open when ' + label}</strong>
        </div>
        <button type="button" className="btn pale" aria-expanded={!!opened} onClick={open} disabled={busy}>
          {busy ? 'Opening…' : opened ? 'Close' : day ? 'Open capsule' : 'Open letter'}
        </button>
      </div>
      {problem && <p role="status">{problem}</p>}
      {opened && (
        <div className="usLetterBody">
          <p>{opened}</p>
          <span>
            <Heart size={15} fill="currentColor" />
            {name}
          </span>
        </div>
      )}
    </article>
  );
}
export function EnvelopeList({ letters, players }: { letters: Envelope[]; players: Player[] }) {
  return (
    <div className="usInbox">
      {letters.map((item, i) => (
        <Letter item={item} players={players} key={i + '-' + item.from + '-' + item.label} />
      ))}
    </div>
  );
}
