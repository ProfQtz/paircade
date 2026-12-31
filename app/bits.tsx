'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Layers2,
  BookOpen,
  HeartHandshake,
  Trophy,
  Brush,
  Check,
  KeyboardOff,
  SlidersHorizontal,
  Swords,
  UsersRound,
  Clock3,
  Dice5,
  Gamepad2,
  Heart,
  LayoutGrid,
  MessagesSquare,
  X,
  Sparkles,
} from 'lucide-react';
import { info, type GameId, type Player } from '@/lib/games';
import {
  browse,
  defaults,
  endings,
  featured,
  isFavourite,
  matches,
  modesFor,
  toggleFavourite,
  type Criteria,
} from '@/lib/catalogue';
import { gamePath } from '@/lib/play-links';
import { editions } from '@/lib/length';
import { DateEndings } from './curation';

export const avatarColours = [
  ['#e7ddff', '#52406e', '#322346', '#efc4e0'],
  ['#ffcde3', '#fff4ec', '#382142', '#f798ac'],
  ['#ffdfa3', '#ee934d', '#4e2845', '#ffccb7'],
  ['#bff1e6', '#48bda9', '#192e49', '#f2aaa1'],
  ['#cbdbff', '#90a3ed', '#392248', '#fdb0ba'],
  ['#ffd4c3', '#fb7394', '#512648', '#ffe1cd'],
];
export function Avatar({ index, size = 46 }: { index: number; size?: number }) {
  const [bg, f, b, p] = avatarColours[index] || avatarColours[0];
  const dark = index === 0;
  return (
    <span className="avatar" style={{ background: bg, width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges">
        <path fill={b} d="M4 4h3v2h2v1h6V6h2V4h3v7h1v2h1v5h-2v2H4v-2H2v-5h1v-2h1z" />
        <path fill={f} d="M5 6h1v1h2v1h8V7h2V6h1v6h1v2h1v3h-2v2H5v-2H3v-3h1v-2h1z" />
        <path fill={p} d="M6 8h1v1h1v1H6zm12 0h-1v1h-1v1h2zM4 15h3v1H4zm13 0h3v1h-3z" />
        {!dark && <path fill="white" opacity=".6" d="M9 16h2v-2h2v2h2v3H9z" />}
        <path fill={dark ? '#fffad4' : b} d="M7 12h2v3H7zm8 0h2v3h-2zm-5 4v-1h1v1h2v-1h1v1h-1v1h-2v-1z" />
        <path fill="#ff98b4" d="M11 14h2v1h-2z" />
        {index === 2 && <path d="M10 8h1v2h-1zm3 0h1v2h-1z" fill="#b14d39" />}
      </svg>
    </span>
  );
}
export function PixelStars() {
  return (
    <svg
      aria-hidden="true"
      className="pixelStars"
      viewBox="0 0 34 32"
      fill="#ffbe25"
      shapeRendering="crispEdges"
    >
      <path d="M11 5h3v6h3v3h5v3h-5v3h-3v6h-3v-6H8v-3H3v-3h5v-3h3z" />
      <path fill="#a97bff" d="M25 0h3v5h4v2h-4v4h-3V7h-4V5h4z" />
      <path fill="#ff7aa6" d="M24 21h3v3h3v3h-3v3h-3v-3h-3v-3h3z" />
    </svg>
  );
}
export function PlayerFields({
  person,
  change,
  label = 'Your name',
  placeholder = 'Player 1',
  autoFocus = false,
}: {
  person: Player;
  change: (u: Player) => void;
  label?: string;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <div className="playerFields">
      <label>
        {label}
        <input
          value={person.name}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onChange={(e) => change({ ...person, name: e.target.value })}
          maxLength={20}
          autoComplete="off"
        />
      </label>
      <div className="avatars" role="group" aria-label={label + ' avatar'}>
        {avatarColours.map((_, i) => (
          <button
            type="button"
            className={person.avatar === i ? 'chosen' : ''}
            key={i}
            aria-label={['Black', 'White', 'Ginger', 'Mint', 'Blue', 'Pink'][i] + ' cat'}
            aria-pressed={person.avatar === i}
            onClick={() => change({ ...person, avatar: i })}
          >
            <Avatar index={i} />
          </button>
        ))}
      </div>
    </div>
  );
}
export function Modal({
  children,
  close,
  title,
  extra = '',
}: {
  children: ReactNode;
  close: () => void;
  title: string;
  extra?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={'dialog ' + extra}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialogInner">
        <button className="round close" type="button" aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
const filters = [
  ['All games', LayoutGrid],
  ['Just Us', HeartHandshake],
  ['Top 10', Trophy],
  ['New games', Sparkles],
  ['New modes', Layers2],
  ['Long games', Clock3],
  ['Co-op', UsersRound],
  ['Questions', MessagesSquare],
  ['Creative', Brush],
  ['Classics', Gamepad2],
  ['Favourites', Heart],
] as const;
const options = [
  ['quick', '5 min or less', Clock3],
  ['duel', 'Head to head', Swords],
  ['taps', 'No typing required', KeyboardOff],
] as const;
const countGames = (n: number) => (n === 1 ? '1 game' : n + ' games');
const favouriteKey = 'pc:favourites';
function readFavourites(): string[] | null {
  try {
    const saved = JSON.parse(localStorage.getItem(favouriteKey) || '[]');
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
  } catch {
    return null;
  }
}
export function Library({
  pick,
  showRules = false,
}: {
  pick: (id: GameId, short?: boolean) => void;
  showRules?: boolean;
}) {
  const [category, filter] = useState('All games');
  const [criteria, setCriteria] = useState(defaults);
  const [draft, setDraft] = useState<Criteria | null>(null);
  const [faves, setFaves] = useState<string[]>([]);
  const inMemory = useRef(false);
  useEffect(() => {
    function sync(event?: StorageEvent) {
      if (event?.key && event.key !== favouriteKey) return;
      const saved = readFavourites();
      if (saved && !inMemory.current) setFaves(saved);
    }
    sync();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const pool = browse(category, defaults, faves);
  const visible = browse(category, criteria, faves);
  const count = draft ? browse(category, draft, faves).length : 0;
  const across = draft && !count && category !== 'All games' ? browse('All games', draft, faves).length : 0;
  const activityResults = draft?.query.trim() ? endings.filter((id) => matches(info(id), draft)) : [];
  const savedEndings = endings.filter((id) => faves.includes(id) && matches(info(id), criteria));
  const active: string[] = options.filter(([key]) => criteria[key]).map(([, label]) => label);
  if (criteria.query) active.unshift('“' + criteria.query + '”');
  function like(id: GameId) {
    const latest = inMemory.current ? faves : (readFavourites() ?? faves);
    const next = toggleFavourite(id, latest);
    setFaves(next);
    try {
      localStorage.setItem(favouriteKey, JSON.stringify(next));
      inMemory.current = false;
    } catch {
      inMemory.current = true;
    }
  }
  return (
    <section id="games" className="library" aria-label="Games">
      <div className="libHeader">
        <h2>
          Pick a game
          <PixelStars />
        </h2>
        <div className="catalogActions">
          <button
            className="finderButton"
            aria-label={active.length ? 'Filters, ' + active.length + ' active' : 'Filters'}
            aria-haspopup="dialog"
            aria-expanded={!!draft}
            onClick={() => setDraft(criteria)}
          >
            <SlidersHorizontal size={18} />
            <span>Filters</span>
            {!!active.length && <b>{active.length}</b>}
          </button>
          <button
            className="surprise"
            disabled={!visible.length}
            onClick={() =>
              pick(visible[Math.floor(Math.random() * visible.length)].id, category !== 'Long games')
            }
          >
            <Dice5 size={20} />
            <span>Surprise me</span>
          </button>
        </div>
      </div>
      {draft && (
        <Modal title="Filter games" extra="gameFinder" close={() => setDraft(null)}>
          <h2>Filter games</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!count && !across) return;
              if (!count) filter('All games');
              setCriteria({ ...draft, query: draft.query.trim() });
              setDraft(null);
            }}
          >
            <label>
              Game title
              <input
                type="search"
                maxLength={40}
                placeholder="Search by name"
                value={draft.query}
                onChange={(e) => setDraft({ ...draft, query: e.target.value })}
              />
            </label>
            <div className="finderOptions" role="group" aria-label="Game preferences">
              {options.map(([key, label, Icon]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={draft[key]}
                  onClick={() => setDraft({ ...draft, [key]: !draft[key] })}
                >
                  <Icon size={20} />
                  {label}
                  <span>{draft[key] && <Check size={16} />}</span>
                </button>
              ))}
            </div>
            <div className="finderStatus">
              <span role="status">
                {!count && !across && activityResults.length
                  ? activityResults.length === 1
                    ? '1 date activity'
                    : '2 date activities'
                  : countGames(count) + ' · ' + category}
              </span>
              <button type="button" onClick={() => setDraft(defaults)}>
                Reset
              </button>
            </div>
            {activityResults.length > 0 && (
              <DateEndings
                ids={activityResults}
                choose={(id) => {
                  setDraft(null);
                  pick(id);
                }}
              />
            )}
            {!count && !across && !activityResults.length && <p>Try fewer filters or a different title.</p>}
            {(!activityResults.length || count > 0 || across > 0) && (
              <button className="btn purple wide" type="submit" disabled={!count && !across}>
                {across ? 'Show ' + countGames(across) + ' in all categories' : 'Show games'}
              </button>
            )}
          </form>
        </Modal>
      )}
      <div className="filters" role="group" aria-label="Filter games">
        {filters.map(([name, Icon]) => (
          <button
            className={
              'filter' + (category === name ? ' active' : '') + (name === 'Just Us' ? ' usFilter' : '')
            }
            aria-pressed={category === name}
            onClick={() => filter(name)}
            key={name}
          >
            <Icon size={17} />
            {name}
          </button>
        ))}
      </div>
      {!!active.length && (
        <div className="appliedFilters">
          <span role="status">
            <strong>{countGames(visible.length)}</strong> · {active.join(' · ')}
          </span>
          <button onClick={() => setCriteria(defaults)}>
            Clear filters
            <X size={15} />
          </button>
        </div>
      )}
      {category === 'Just Us' && (
        <div className="usIntro">
          <div>
            <h3>Just Us</h3>
            <p>Take your time. Write in secret, open together and keep your favourites in Memories.</p>
          </div>
          <img alt="" src="/art/ourstory.webp" />
        </div>
      )}
      <div className="gameGrid">
        {visible.map((g, index) => (
          <article key={g.id} className="game">
            <button
              className="gameBody"
              onClick={() => pick(g.id, category !== 'Long games')}
              aria-label={'Play ' + g.title}
            >
              <span className="thumb">
                <img
                  alt=""
                  src={'/art/' + g.id + '.webp'}
                  srcSet={'/art/small/' + g.id + '.webp 368w, /art/' + g.id + '.webp 623w'}
                  sizes="(max-width: 760px) 44vw, (max-width: 1070px) 30vw, 280px"
                  width="623"
                  height="308"
                  loading={index < 4 ? 'eager' : 'lazy'}
                  decoding="async"
                />
                {(category === 'All games' || category === 'Top 10') && featured.includes(g.id) && (
                  <span className="featuredRank">
                    <Trophy size={14} aria-hidden="true" />
                    {featured.indexOf(g.id) + 1}
                  </span>
                )}
              </span>
              <span className="gameInfo">
                <strong>{g.title}</strong>
                <span className="meta">
                  <Clock3 size={15} />
                  {g.min} min
                  <span className="dot" />{' '}
                  {editions[g.id] ? (
                    <span className="editionTag">{category === 'Long games' ? 'Full game' : '2 modes'}</span>
                  ) : modesFor(g.id).length > 1 ? (
                    '2 modes'
                  ) : category === 'Just Us' ? (
                    'Just Us'
                  ) : (
                    g.category
                  )}
                </span>
              </span>
            </button>
            {showRules && featured.includes(g.id) && (
              <a
                className="dtRules"
                href={gamePath(g.id)}
                aria-label={'How to play ' + g.title}
                title={'How to play ' + g.title}
              >
                <BookOpen size={17} aria-hidden />
              </a>
            )}
            <button
              className={'love ' + (isFavourite(g.id, faves) ? 'loved' : '')}
              onClick={() => like(g.id)}
              aria-label={
                (isFavourite(g.id, faves) ? 'Remove from favourites, ' : 'Add to favourites, ') + g.title
              }
              aria-pressed={isFavourite(g.id, faves)}
            >
              <Heart size={18} fill={isFavourite(g.id, faves) ? 'currentColor' : 'none'} />
            </button>
          </article>
        ))}
      </div>
      {!visible.length &&
        active.length > 0 &&
        pool.length > 0 &&
        !(category === 'Favourites' && savedEndings.length) && (
          <div className="empty">
            <SlidersHorizontal size={33} />
            <h3>No games match here</h3>
            <p>Try another category or change your filters.</p>
            <button className="btn pale" onClick={() => setDraft(criteria)}>
              Change filters
            </button>
          </div>
        )}
      {category === 'All games' && !active.length && <DateEndings choose={pick} />}
      {category === 'Favourites' && savedEndings.length > 0 && (
        <DateEndings choose={pick} ids={savedEndings} remove={like} />
      )}
      {!pool.length && !savedEndings.length && (
        <div className="empty">
          <Heart size={35} />
          <h3>Save games for your next date</h3>
          <p>Tap the heart on a game to keep it here on this device.</p>
          <button className="btn pale" onClick={() => filter('All games')}>
            <Sparkles size={18} />
            Explore games
          </button>
        </div>
      )}
    </section>
  );
}
