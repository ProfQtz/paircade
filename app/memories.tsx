'use client';
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { BookHeart, BookmarkPlus, BookmarkCheck, LoaderCircle } from 'lucide-react';
import type { Edit, Keepsake } from '@/lib/keepsake';
import { addMemory, editMemory, listKeys, listMemories, removeMemory } from '@/lib/album';
import { Modal } from './bits';
import { Album, failed, type Repeat } from './album-context';
import { deferred } from './deferred';

// Postcard generation and the full house, pet and comic renderers are only needed
// once a player opens an album or requests a download after a storage failure.
const gallery = deferred(() => import('./memory-gallery'));

function notify() {
  try {
    const bc = new BroadcastChannel('paircade-cards');
    bc.postMessage('changed');
    bc.close();
  } catch {}
}
export function MemoriesProvider({ children, replay }: { children: ReactNode; replay?: Repeat }) {
  const [keys, remember] = useState(new Set<string>());
  const [active, choose] = useState<string | null>(null);
  const [cards, load] = useState<Keepsake[] | null>(null);
  const [problem, fail] = useState('');
  const visible = active !== null;
  const [revision, revise] = useState(0);
  function refresh() {
    revise((i) => i + 1);
  }
  useEffect(() => {
    let channel: BroadcastChannel | undefined;
    try {
      channel = new BroadcastChannel('paircade-cards');
      channel.onmessage = refresh;
    } catch {}
    window.addEventListener('focus', refresh);
    return () => {
      channel?.close();
      window.removeEventListener('focus', refresh);
    };
  }, []);
  useEffect(() => {
    let live = true;
    if (!visible) {
      load(null);
      listKeys()
        .then((items) => {
          if (live) remember(new Set(items));
        })
        .catch(() => {});
    } else {
      gallery.preload();
      listMemories()
        .then((list) => {
          if (!live) return;
          load(list);
          remember(new Set(list.map((c) => c.id)));
          fail('');
          choose((id) => (id && !list.some((c) => c.id === id) ? '' : id));
        })
        .catch(() => {
          if (live) fail('Couldn’t open your memories. Allow browser storage and try again.');
        });
    }
    return () => {
      live = false;
    };
  }, [visible, revision]);
  function changed() {
    refresh();
    notify();
  }
  async function save(x: Keepsake) {
    await addMemory({ ...x, when: Date.now() });
    remember((k) => new Set([...k, x.id]));
    changed();
  }
  const selection = cards?.find((x) => x.id === active);
  function close() {
    choose(null);
    fail('');
  }
  async function update(id: string, patch: Edit) {
    const next = await editMemory(id, patch);
    if (next) load((old) => old?.map((x) => (x.id === next.id ? next : x)) ?? null);
    changed();
  }
  async function remove(id: string) {
    await removeMemory(id);
    choose('');
    load((old) => old?.filter((x) => x.id !== id) ?? null);
    changed();
  }
  return (
    <Album.Provider value={{ keys, open: (id = '') => choose(id), save }}>
      {children}
      {visible && (
        <Modal
          title="Date night memories"
          close={close}
          extra={'albumDialog' + (selection ? ' detailView' : '')}
        >
          {problem ? (
            <div role="alert">
              <p>{problem}</p>
              <button className="btn pale" onClick={refresh}>
                Try again
              </button>
            </div>
          ) : !cards ? (
            <p role="status" className="albumLoading">
              <LoaderCircle size={22} className="spin" />
              Opening memories…
            </p>
          ) : (
            <gallery.Ready subject="memories">
              {({ Gallery }) => (
                <Gallery
                  cards={cards}
                  select={choose}
                  current={selection}
                  update={update}
                  remove={remove}
                  replay={
                    replay
                      ? (x) => {
                          close();
                          replay(x);
                        }
                      : undefined
                  }
                  close={close}
                />
              )}
            </gallery.Ready>
          )}
        </Modal>
      )}
    </Album.Provider>
  );
}
export function MemoriesLink({ header = false }: { header?: boolean }) {
  const store = useContext(Album);
  return (
    <button
      type="button"
      className={header ? 'how bookLink' : 'textButton centerLink bookLink'}
      aria-label="Memories"
      title="Memories"
      onClick={() => store?.open()}
    >
      <BookHeart size={21} />
      <span>{header ? 'Memories' : 'View memories'}</span>
    </button>
  );
}

export function SaveCard({ card, label = 'Save to memories' }: { card: Keepsake | null; label?: string }) {
  const store = useContext(Album);
  const [busy, wait] = useState(false);
  const [problem, fail] = useState(false);
  const saved = !!card && !!store?.keys.has(card.id);
  const attempted = useRef('');
  useEffect(() => {
    if (
      !store ||
      !card?.envelopes?.length ||
      !card.id.includes('-final') ||
      attempted.current === card.id ||
      saved
    )
      return;
    attempted.current = card.id;
    wait(true);
    store
      .save(card)
      .catch(() => fail(true))
      .finally(() => wait(false));
  }, [store, card, saved]);
  if (!card || !store) return null;
  async function click(x: Keepsake) {
    if (saved) {
      store?.open(x.id);
      return;
    }
    wait(true);
    fail(false);
    try {
      await store?.save(x);
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="storeMoment">
      <button
        type="button"
        className={'saveCard' + (saved ? ' kept' : '')}
        disabled={busy}
        onClick={() => click(card)}
      >
        {busy ? (
          <LoaderCircle className="spin" size={18} />
        ) : saved ? (
          <BookmarkCheck size={18} />
        ) : (
          <BookmarkPlus size={18} />
        )}
        <span aria-live="polite">{saved ? 'Saved · View memory' : busy ? 'Saving…' : label}</span>
      </button>
      {!saved && !problem && <small>Only in this browser</small>}
      {problem && (
        <>
          <p role="alert">
            {card.envelopes ? 'Not saved. Check browser storage and try again before leaving.' : failed}
          </p>
          {!card.envelopes && (
            <gallery.Ready subject="postcard">
              {({ DownloadCard }) => <DownloadCard x={card} />}
            </gallery.Ready>
          )}
        </>
      )}
    </div>
  );
}
