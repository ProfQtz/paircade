'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  Clipboard,
  Link2,
  Search,
  Smartphone,
  UsersRound,
  X,
} from 'lucide-react';
import { bucketIdeas } from '@/lib/us-decks';

const topics = ['Video dates', 'Creative projects', 'Food', 'Local outings', 'Outdoors', 'Travel'];
const groups = topics.map((topic, n) => ({
  topic,
  ideas: bucketIdeas.slice(n * 30, n * 30 + 30).map((idea, i) => ({ idea, index: n * 30 + i })),
}));
const storageKey = 'paircade-bucket-list-v1';
const blank = '0'.repeat(bucketIdeas.length);
const valid = (s: unknown): s is string =>
  typeof s === 'string' && s.length === bucketIdeas.length && /^[012]+$/.test(s);
const uuid = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/;
type Choice = '0' | '1' | '2';
type Snapshot = { id: string; choices: string; version: number };
type RequestData =
  | { op: 'create'; choices: string }
  | { op: 'read'; id: string }
  | { op: 'set'; id: string; index: number; value: Choice };

class MissingList extends Error {}
async function request(data: RequestData): Promise<Snapshot> {
  const res = await fetch('/api/checklist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  });
  if ((res.status === 404 || res.status === 400) && data.op !== 'create') throw new MissingList();
  if (!res.ok) throw new Error();
  const result = (await res.json()) as Snapshot;
  if (
    !result ||
    typeof result.id !== 'string' ||
    !uuid.test(result.id) ||
    (data.op !== 'create' && data.id !== result.id) ||
    !valid(result.choices) ||
    !Number.isSafeInteger(result.version)
  )
    throw new Error();
  return result;
}

function fromAddress() {
  const hash = window.location.hash;
  if (hash !== '#list' && !hash.startsWith('#list=')) return '';
  const value = hash.slice(6).toLowerCase();
  return uuid.test(value) ? value : 'invalid';
}

export function BucketList() {
  const [id, select] = useState('');
  useEffect(() => {
    const update = () => select(fromAddress());
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return <Checklist key={id} id={id} />;
}

function Checklist({ id }: { id: string }) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [offline, setOffline] = useState(false);
  const [unavailable, setUnavailable] = useState(id === 'invalid');
  const [deviceWarning, setDeviceWarning] = useState(false);
  const [creating, setCreating] = useState(false);
  const [failure, setFailure] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [pending, setPending] = useState<Record<number, Choice>>({});
  const [retry, setRetry] = useState(0);
  const [filter, setFilter] = useState<'' | '1' | '2'>('');
  const [topic, setTopic] = useState('');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string[]>([topics[0]]);
  const mounted = useRef(false);

  function receive(next: Snapshot) {
    setSnapshot((prev) => (prev && prev.version >= next.version ? prev : next));
    setOffline(false);
  }
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (unavailable) return;
    if (!id) {
      const restore = () => {
        let choices = blank;
        try {
          const saved = window.localStorage.getItem(storageKey);
          if (valid(saved)) choices = saved;
        } catch {
          setDeviceWarning(true);
        }
        setSnapshot({ choices, id: '', version: 0 });
      };
      restore();
      function sync(e: StorageEvent) {
        if (e.key === storageKey || e.key === null) restore();
      }
      window.addEventListener('storage', sync);
      return () => window.removeEventListener('storage', sync);
    }
    let active = true;
    let reading = false;
    async function refresh() {
      if (reading || document.hidden) return;
      reading = true;
      try {
        const next = await request({ op: 'read', id });
        if (active) receive(next);
      } catch (err) {
        if (active) {
          if (err instanceof MissingList) setUnavailable(true);
          else setOffline(true);
        }
      } finally {
        reading = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 4500);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [id, unavailable, retry]);

  async function change(index: number, value: Choice) {
    if (!snapshot || creating || unavailable || pending[index]) return;
    setFailure('');
    if (!id) {
      const choices = snapshot.choices.slice(0, index) + value + snapshot.choices.slice(index + 1);
      setSnapshot({ ...snapshot, choices });
      try {
        window.localStorage.setItem(storageKey, choices);
        setDeviceWarning(false);
      } catch {
        setDeviceWarning(true);
      }
      return;
    }
    setPending((old) => ({ ...old, [index]: value }));
    try {
      receive(await request({ op: 'set', id, index, value }));
    } catch (err) {
      if (err instanceof MissingList) setUnavailable(true);
      else
        setFailure(
          'Couldn’t confirm the change to “' + bucketIdeas[index] + '”. Check your connection and try again.',
        );
    } finally {
      setPending((old) => {
        const rest = { ...old };
        delete rest[index];
        return rest;
      });
    }
  }

  async function share() {
    if (!snapshot || id || creating) return;
    setFailure('');
    setCreating(true);
    try {
      const result = await request({ op: 'create', choices: snapshot.choices });
      if (mounted.current && !fromAddress()) window.location.hash = 'list=' + result.id;
    } catch {
      setFailure('Couldn’t create a link. Your device list is unchanged. Try again when you’re connected.');
    } finally {
      setCreating(false);
    }
  }

  const url = id && snapshot ? window.location.origin + window.location.pathname + '#list=' + id : '';
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  }

  const choices = snapshot?.choices ?? blank;
  const count = (state: Choice) => choices.split(state).length - 1;
  const saved = count('1'),
    done = count('2');
  const terms = search.trim().toLowerCase().split(/\s+/);
  const visible = groups
    .filter((g) => !topic || g.topic === topic)
    .map((g) => ({
      ...g,
      ideas: g.ideas.filter(
        (x) =>
          (!filter || choices[x.index] === filter) && terms.every((t) => x.idea.toLowerCase().includes(t)),
      ),
    }))
    .filter((g) => g.ideas.length);
  const hits = visible.reduce((sum, g) => sum + g.ideas.length, 0);
  const busy = Object.keys(pending).length > 0;
  const tabs = [
    ['', 'All ideas', bucketIdeas.length],
    ['1', 'Saved', saved],
    ['2', 'Done', done],
  ] as const;
  function reset() {
    setSearch('');
    setFilter('');
    setTopic('');
    setExpanded([topics[0]]);
  }
  const localButton = (
    <button
      type="button"
      className="blSoft"
      disabled={busy}
      onClick={() => {
        window.location.hash = '';
      }}
    >
      <Smartphone size={17} />
      Device list
    </button>
  );
  if (id && (!snapshot || unavailable))
    return (
      <div className="blPanel blLoad">
        <h2>
          {unavailable
            ? 'This list isn’t available'
            : offline
              ? 'Can’t connect to the list'
              : 'Opening shared list…'}
        </h2>
        <p role="status">
          {unavailable
            ? 'The link may be incomplete or the list may have expired. Check with your partner for the latest link.'
            : offline
              ? 'Check your connection. We’ll keep trying while this page is open.'
              : 'Your device list stays separate.'}
        </p>
        <div className="blActions">
          {!unavailable && offline && (
            <button type="button" className="blShare" onClick={() => setRetry((n) => n + 1)}>
              Try again
            </button>
          )}
          {localButton}
        </div>
      </div>
    );

  return (
    <div className="blPanel">
      <section className="blIntro">
        <div>
          <h2>
            {id ? (
              <>
                <UsersRound />
                Shared list
              </>
            ) : (
              <>
                <Smartphone />
                On this device
              </>
            )}
          </h2>
          <p>
            {id
              ? 'Keep this link to return. Your device list stays separate.'
              : 'Your picks stay in this browser. Create a separate online copy to edit together.'}{' '}
            Anyone with site access and the link can edit it. Shared lists expire after 180 days without an
            edit.
          </p>
        </div>
        <div className="blActions">
          {id ? (
            <>
              <button type="button" className="blShare" aria-label="Copy link" onClick={copy}>
                {copyState === 'copied' ? <Check size={17} /> : <Clipboard size={17} />}
                <span role="status">{copyState === 'copied' ? 'Copied' : 'Copy link'}</span>
              </button>
              {localButton}
            </>
          ) : (
            <button type="button" className="blShare" onClick={share} disabled={!snapshot || creating}>
              <Link2 size={18} />
              {creating ? 'Creating…' : 'Create shared list'}
            </button>
          )}
        </div>
        {id && copyState === 'manual' && (
          <label className="blManual">
            Select and copy this link
            <input readOnly onFocus={(e) => e.target.select()} value={url} />
          </label>
        )}
      </section>
      {deviceWarning && (
        <p className="blWarning" role="alert">
          Browser storage is unavailable. Your changes will only last while this page is open.
        </p>
      )}
      {failure && (
        <p className="blWarning" role="alert">
          {failure}
        </p>
      )}
      {id && offline && (
        <p className="blWarning" role="status">
          Showing the last list we received. We’ll reconnect automatically.
        </p>
      )}
      <div className="blTabs" role="group" aria-label="Show ideas">
        {tabs.map(([state, label, n]) => (
          <button
            type="button"
            key={state}
            aria-pressed={filter === state}
            onClick={() => {
              setFilter(state);
              setExpanded(state || topic || search ? topics : [topics[0]]);
            }}
          >
            {label} <span>{n}</span>
          </button>
        ))}
      </div>
      <div className="blFilters">
        <label>
          Search ideas
          <span>
            <Search size={18} aria-hidden />
            <input
              type="search"
              placeholder="Try picnic or train"
              value={search}
              onChange={(e) => {
                const s = e.currentTarget.value;
                setSearch(s);
                setExpanded(s || filter || topic ? topics : [topics[0]]);
              }}
            />
          </span>
        </label>
        <label>
          Theme
          <span>
            <select
              value={topic}
              onChange={(e) => {
                const t = e.currentTarget.value;
                setTopic(t);
                setExpanded(t || filter || search ? topics : [topics[0]]);
              }}
            >
              <option value="">All themes</option>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden />
          </span>
        </label>
      </div>
      <div className="blCount">
        <span role="status">
          {hits} {hits === 1 ? 'idea' : 'ideas'}
          {busy ? ' · Saving…' : id ? ' · Shared' : ''}
        </span>
        {(filter || topic || search) && (
          <button type="button" onClick={reset}>
            Reset filters
          </button>
        )}
      </div>
      {hits === 0 && (
        <p className="blEmpty">
          {search || topic
            ? 'No matching ideas. Try another theme or search.'
            : filter === '1'
              ? 'Choose Save beside an idea to put it here.'
              : 'Mark a date as done to see it here.'}
        </p>
      )}
      {visible.map((g) => {
        const open = expanded.includes(g.topic);
        return (
          <details key={g.topic} open={open} className="blGroup">
            <summary
              onClick={(e) => {
                e.preventDefault();
                setExpanded((groups) => (open ? groups.filter((t) => t !== g.topic) : [...groups, g.topic]));
              }}
            >
              <span>
                {g.topic} <small>{g.ideas.length}</small>
              </span>
              <ChevronDown size={19} aria-hidden />
            </summary>
            <ul>
              {g.ideas.map(({ idea, index }) => {
                const state = choices[index];
                const locked = !snapshot || !!pending[index] || creating;
                return (
                  <li key={index} data-state={state}>
                    <span>{idea}</span>
                    {open && (
                      <div className="blButtons">
                        {state === '0' ? (
                          <button
                            type="button"
                            aria-label={'Save ' + idea}
                            disabled={locked}
                            onClick={() => change(index, '1')}
                          >
                            <Bookmark size={16} />
                            Save
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="blRemove"
                            aria-label={'Remove ' + idea}
                            title="Remove from list"
                            disabled={locked}
                            onClick={() => change(index, '0')}
                          >
                            {state === '1' ? (
                              <>
                                <BookmarkCheck size={16} />
                                Saved
                              </>
                            ) : (
                              <>
                                <X size={18} />
                                Remove
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          aria-pressed={state === '2'}
                          aria-label={(state === '2' ? 'Undo done ' : 'Mark done ') + idea}
                          disabled={locked}
                          onClick={() => change(index, state === '2' ? '1' : '2')}
                        >
                          <Check size={17} />
                          {state === '2' ? 'Done' : 'Mark done'}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
