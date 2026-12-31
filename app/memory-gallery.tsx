'use client';
import { brandFilePrefix, productName } from '@/lib/brand';
import { useContext, useEffect, useRef, useState } from 'react';
import {
  BookHeart,
  Check,
  ChevronLeft,
  Download,
  Heart,
  ImageDown,
  Gamepad2,
  LoaderCircle,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { backupCapsule, restoredCapsule } from '@/lib/capsule-backup';
import { EnvelopeList } from './envelopes';
import { ComicFrame, ComicSheet } from './comic-art';
import { PetPicture } from './pet';
import { HousePicture } from './house';
import { Avatar, Modal, PixelStars } from './bits';
import { inks } from '@/lib/games';
import { categories, filterCards, momentTitle, type Edit, type Keepsake } from '@/lib/keepsake';
import { Album, failed, type Repeat } from './album-context';
import { postcard, pixelPalette } from '@/lib/postcard';

const sourceLabel = (x: Keepsake) => (x.game && momentTitle(x) === x.title ? 'Game result' : momentTitle(x));
const date = (d: number) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function Art({ x }: { x: Keepsake }) {
  if (x.frames?.length) return <ComicFrame frame={x.frames[0]} players={x.players} n={1} />;
  if (x.petLook) return <PetPicture look={x.petLook} />;
  if (x.housePicks) return <HousePicture picks={x.housePicks} />;
  if (x.drawing)
    return (
      <svg className="momentDraw" aria-label="Saved drawing" role="img" viewBox="0 0 480 300">
        {x.drawing.map((s, i) => (
          <polyline
            key={i}
            points={s.points.join(' ')}
            strokeWidth={s.size}
            stroke={inks[s.ink]}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    );
  if (x.pictures)
    return (
      <div className="momentPixels">
        {x.pictures.map((p, i) => (
          <svg
            viewBox="-1 -1 14 18"
            shapeRendering="crispEdges"
            role="img"
            key={i}
            aria-label={'Pixel pal ' + (i + 1)}
          >
            {[...p].map((c, k) =>
              c === '0' ? null : (
                <rect
                  key={k}
                  x={k % 12}
                  y={Math.floor(k / 12)}
                  width="1"
                  height="1"
                  fill={pixelPalette[parseInt(c, 12)]}
                />
              ),
            )}
          </svg>
        ))}
      </div>
    );
  if (x.list)
    return (
      <div className="memoryTrio">
        {x.list.games.map((id) => (
          <img key={id} alt="" src={'/art/' + id + '.webp'} />
        ))}
      </div>
    );
  return <img alt="" src={'/art/' + (x.game || 'sunset') + '.webp'} />;
}
type Props = {
  cards: Keepsake[];
  current?: Keepsake;
  select: (id: string) => void;
  update: (id: string, p: Edit) => Promise<void>;
  remove: (id: string) => Promise<void>;
  replay?: Repeat;
  close: () => void;
};

function RestoreCapsule() {
  const store = useContext(Album);
  const input = useRef<HTMLInputElement>(null);
  const [issue, fail] = useState('');
  const [busy, wait] = useState(false);
  async function restore(file: File) {
    if (!store) return;
    fail('');
    if (file.size > 24000) {
      fail('Choose a ' + productName + ' capsule backup.');
      return;
    }
    wait(true);
    try {
      const card = restoredCapsule(await file.text());
      try {
        await store.save(card);
        store.open(card.id);
      } catch {
        fail('Check browser storage, then try again.');
      }
    } catch {
      fail('Choose a ' + productName + ' capsule backup.');
    } finally {
      wait(false);
    }
  }
  return (
    <div className="usRestore">
      <input
        type="file"
        accept=".json,application/json"
        ref={input}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void restore(file);
        }}
      />
      <button type="button" className="textButton" onClick={() => input.current?.click()} disabled={busy}>
        <BookHeart size={17} />
        Restore a time capsule
      </button>
      {issue && <p role="alert">{issue}</p>}
    </div>
  );
}
function CapsuleBackup({ card }: { card: Keepsake }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const link = URL.createObjectURL(new Blob([backupCapsule(card)], { type: 'application/json' }));
    setUrl(link);
    return () => URL.revokeObjectURL(link);
  }, [card]);
  return (
    <a
      className="btn pale usBackup"
      href={url || undefined}
      download={brandFilePrefix + 'capsule-' + card.envelopes![0].day + '.json'}
    >
      <Download size={18} />
      Back up capsule
    </a>
  );
}

export function Gallery(props: Props) {
  const { cards, current, select, update, close } = props;
  const [filter, set] = useState('all');
  const [q, search] = useState('');
  const [error, fail] = useState('');
  const marker = useRef<HTMLDivElement>(null);
  const lastScroll = useRef(0);
  useEffect(() => {
    const div = marker.current?.closest('dialog');
    if (div) div.scrollTop = current ? 0 : lastScroll.current;
    marker.current?.focus({ preventScroll: true });
  }, [current?.id]);
  const visible = filterCards(cards, filter, q);
  const options = [
    ['all', 'All'],
    ['favourites', 'Favourites'],
    ...Object.entries(categories).filter(([id]) => cards.some((x) => x.kind === id)),
  ];
  const [focus, setFocus] = useState('');
  const noFilter = !options.some(([id]) => id === filter);
  useEffect(() => {
    if (noFilter) set('all');
  }, [noFilter]);
  return (
    <div ref={marker} tabIndex={-1} className="memoryContent">
      {current ? (
        <Detail key={current.id} {...props} x={current} />
      ) : (
        <>
          <div className="memoryHeading">
            <h2>
              Date night memories
              <PixelStars />
            </h2>
            <p>
              {cards.length
                ? cards.length +
                  ' saved ' +
                  (cards.length === 1 ? 'memory' : 'memories') +
                  ' · Only in this browser'
                : 'Your favourite moments, saved in this browser.'}
            </p>
          </div>
          {!cards.length ? (
            <div className="firstCard">
              <div className="sampleCards" aria-hidden="true">
                {['draw', 'story', 'notes'].map((id) => (
                  <div key={id}>
                    <img src={'/art/' + id + '.webp'} alt="" />
                  </div>
                ))}
                <img src="/favicon.svg" alt="" />
              </div>
              <h3>Keep a little piece of your date</h3>
              <p>
                Look for <strong>Save to memories</strong> after a game. You can also save a drawing, a love
                note or a favourite reveal as you play.
              </p>
              <button onClick={close} className="btn purple">
                <Gamepad2 size={20} />
                Back to the arcade
              </button>
            </div>
          ) : (
            <>
              <div className="memoryFind">
                <Search size={19} />
                <input
                  type="search"
                  aria-label="Search memories"
                  placeholder="Search games, names or captions"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
              </div>
              <div className="memoryTabs" role="group" aria-label="Filter memories">
                {options.map(([key, label]) => (
                  <button key={key} aria-pressed={key === filter} onClick={() => set(key)}>
                    {key === 'favourites' && <Heart size={15} />}
                    {label}
                    {key === 'all' && ' (' + cards.length + ')'}
                  </button>
                ))}
              </div>
              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
              {visible.length ? (
                <div className="memoryGrid">
                  {visible.map((x) => (
                    <article key={x.id}>
                      <button
                        className="openMemory"
                        aria-label={'Open ' + x.title}
                        onClick={() => {
                          lastScroll.current = marker.current?.closest('dialog')?.scrollTop || 0;
                          select(x.id);
                        }}
                      >
                        <div className="momentArt">
                          <Art x={x} />
                        </div>
                        <div className="momentCopy">
                          <small>{sourceLabel(x)}</small>
                          <h3>{x.title}</h3>
                          <span>{x.caption || x.subtitle}</span>
                          <div className="momentFooter">
                            <div>
                              {x.players.map((p, i) => (
                                <Avatar key={i} index={p.avatar} size={26} />
                              ))}
                            </div>
                            <time dateTime={new Date(x.when).toISOString()}>{date(x.when)}</time>
                          </div>
                        </div>
                      </button>
                      <button
                        className="starMoment"
                        aria-label={(x.favourite ? 'Unfavourite ' : 'Favourite ') + x.title}
                        aria-pressed={x.favourite}
                        disabled={focus === x.id}
                        onClick={async () => {
                          setFocus(x.id);
                          fail('');
                          try {
                            await update(x.id, { favourite: !x.favourite });
                          } catch {
                            fail(failed);
                          } finally {
                            setFocus('');
                          }
                        }}
                      >
                        <Heart size={19} fill={x.favourite ? 'currentColor' : 'none'} />
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="firstCard little">
                  <BookHeart size={36} />
                  <h3>{filter === 'favourites' && !q ? 'No favourites yet' : 'No matching memories'}</h3>
                  <p>
                    {filter === 'favourites' && !q
                      ? 'Tap the heart on a memory to keep it here.'
                      : 'Try another search or see all your saved cards.'}
                  </p>
                  <button
                    className="btn pale"
                    onClick={() => {
                      search('');
                      set('all');
                    }}
                  >
                    Show all memories
                  </button>
                </div>
              )}
            </>
          )}
          <p className="storageNote">
            <ShieldCheck size={17} />
            Anyone using this browser profile can see these cards. Back up your capsules before clearing site
            data.
          </p>
          <RestoreCapsule />
        </>
      )}
    </div>
  );
}

// Use the same locally rendered illustration as the album, without storing SVG markup.
async function illustrationImage(container: HTMLSpanElement | null) {
  const svg = container?.querySelector('svg')?.cloneNode(true) as SVGSVGElement | undefined;
  if (!svg) return;
  const { width, height } = svg.viewBox.baseVal;
  svg.setAttribute('width', String(width * 3));
  svg.setAttribute('height', String(height * 3));
  const image = new Image();
  image.src =
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await image.decode();
  return image;
}
export function DownloadCard({ x }: { x: Keepsake }) {
  const picture = useRef<HTMLSpanElement>(null);
  const [busy, wait] = useState(false),
    [url, link] = useState(''),
    [error, fail] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function generate() {
    wait(true);
    fail(false);
    try {
      const file = await postcard(x, await illustrationImage(picture.current));
      if (alive.current) link(URL.createObjectURL(file));
    } catch {
      if (alive.current) fail(true);
    } finally {
      if (alive.current) wait(false);
    }
  }
  return (
    <>
      {(x.frames?.length || x.petLook || x.housePicks) && (
        <span hidden ref={picture}>
          {x.frames?.length ? <ComicSheet frames={x.frames} players={x.players} /> : <Art x={x} />}
        </span>
      )}
      <button type="button" className="btn purple" onClick={generate} disabled={busy}>
        {busy ? <LoaderCircle size={19} className="spin" /> : <ImageDown size={19} />}{' '}
        {busy ? 'Preparing…' : 'Make postcard'}
      </button>
      {error && <span role="alert">Couldn’t prepare the picture. Please try again.</span>}
      {url && (
        <Modal title="Your postcard" extra="postcardDialog" close={() => link('')}>
          <h2>Your postcard</h2>
          <div className="postcardPreview">
            <img alt="Your memory as a postcard" src={url} />
          </div>
          <a
            className="btn purple"
            download={
              brandFilePrefix +
              (x.game || 'date') +
              '-' +
              new Date(x.when).toISOString().slice(0, 10) +
              '.png'
            }
            href={url}
          >
            <Download size={19} />
            Download PNG
          </a>
          <p>On your phone, you can also hold the picture to save it.</p>
        </Modal>
      )}
    </>
  );
}

function Detail({ x, select, replay, update, remove }: Props & { x: Keepsake }) {
  const [mode, show] = useState<'read' | 'edit' | 'delete'>('read');
  const [title, name] = useState(x.title),
    [caption, write] = useState(x.caption);
  const [busy, wait] = useState(false);
  const [error, fail] = useState('');
  useEffect(() => {
    marker.current?.closest('dialog')?.scrollTo(0, 0);
  }, [mode]);
  const marker = useRef<HTMLDivElement>(null);
  const [feedback, tell] = useState('');
  async function perform(run: () => Promise<void>, feedback: string) {
    wait(true);
    fail('');
    tell('');
    try {
      await run();
      show('read');
      tell(feedback);
    } catch {
      fail(failed);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="detailNav" ref={marker}>
        <button className="textButton" onClick={() => select('')}>
          <ChevronLeft size={18} />
          All memories
        </button>
        <button
          className="favDetail"
          hidden={mode !== 'read'}
          aria-label={x.favourite ? 'Remove from favourites' : 'Add to favourites'}
          aria-pressed={x.favourite}
          disabled={busy}
          onClick={() =>
            perform(
              () => update(x.id, { favourite: !x.favourite }),
              x.favourite ? 'Removed from favourites' : 'Added to favourites',
            )
          }
        >
          <Heart size={20} fill={x.favourite ? 'currentColor' : 'none'} />
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {mode === 'delete' ? (
        <div className="deleteCard">
          <h2>Delete this memory?</h2>
          <p>
            This will permanently remove “{x.title}” from this browser. Downloaded copies will stay on your
            device.
          </p>
          <div className="actions centered">
            <button className="btn danger" disabled={busy} onClick={() => perform(() => remove(x.id), '')}>
              Delete memory
            </button>
            <button className="btn pale" onClick={() => show('read')}>
              Cancel
            </button>
          </div>
        </div>
      ) : mode === 'edit' ? (
        <form
          className="editCard"
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy && title.trim())
              void perform(
                () => update(x.id, { title: title.trim(), caption: caption.trim() }),
                'Changes saved',
              );
          }}
        >
          <h2>Edit memory</h2>
          <label>
            Title
            <input value={title} required maxLength={70} onChange={(e) => name(e.target.value)} />
          </label>
          <label>
            Caption <small>Optional</small>
            <textarea
              rows={4}
              maxLength={240}
              placeholder="What made you laugh?"
              value={caption}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <div className="actions centered">
            <button className="btn purple" disabled={busy || !title.trim()} type="submit">
              <Check size={18} />
              Save changes
            </button>
            <button className="btn pale" type="button" onClick={() => show('read')}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="detailTitle">
            <div className="momentArt">
              <Art x={x} />
            </div>
            <div className="postMeta">
              {sourceLabel(x)} · {date(x.when)}
            </div>
            <h2>{x.title}</h2>
            <p>{x.subtitle}</p>
            <div className="signedBy">
              {x.players.map((p, i) => (
                <span key={i}>
                  <Avatar index={p.avatar} size={26} />
                  {p.name}
                </span>
              ))}
            </div>
          </div>
          <div className="memActions">
            {x.game === 'capsule' && x.envelopes?.length === 2 ? (
              <CapsuleBackup card={x} />
            ) : (
              !x.envelopes && <DownloadCard x={x} />
            )}
            <button
              className="btn pale"
              onClick={() => {
                name(x.title);
                write(x.caption);
                show('edit');
              }}
            >
              <Pencil size={16} />
              Edit memory
            </button>
          </div>
          {feedback && (
            <div className="savedFeedback" role="status">
              {feedback}
            </div>
          )}
          {x.caption && <blockquote>{x.caption}</blockquote>}
          {x.frames && x.frames.length > 1 && (
            <div className="ccStrip">
              {x.frames.slice(1).map((f, i) => (
                <ComicFrame key={i} frame={f} players={x.players} n={i + 2} />
              ))}
            </div>
          )}
          {x.game === 'capsule' && (
            <p className="usBackupHint">
              Keep the backup private. It contains your names and sealed messages. To restore it on another
              browser, open Memories in {productName}.
            </p>
          )}
          {x.envelopes && <EnvelopeList letters={x.envelopes} players={x.players} />}
          {!!x.blocks.length && (
            <div className="savedLines">
              {x.blocks.map((b, i) => (
                <div key={i}>
                  <b>{b.label}</b>
                  <p>{b.text}</p>
                </div>
              ))}
            </div>
          )}
          <div className="detailBottom">
            {replay && (x.list || x.game) && (
              <button className="textButton" onClick={() => replay(x)}>
                <Gamepad2 size={18} />
                {x.list ? 'Play this playlist' : 'Play this game'}
              </button>
            )}
            <button
              className="textButton removeMoment"
              onClick={() => {
                fail('');
                show('delete');
              }}
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </>
      )}
    </>
  );
}
