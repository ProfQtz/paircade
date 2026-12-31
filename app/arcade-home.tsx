'use client';
import { brandName } from '@/lib/brand';
import { Signature, Wordmark } from './brand';
import { readLaunch, gamePath } from '@/lib/play-links';
import { cleanRecent, remember as rememberCards } from '@/lib/rotation';
import { DeckPicker, deckSize } from './deck-picker';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  BookHeart,
  WandSparkles,
  Check,
  Trophy,
  ShieldCheck,
  ListVideo,
  ChevronDown,
  CircleHelp,
  Clock3,
  Copy,
  DoorOpen,
  Ellipsis,
  Gamepad2,
  Link2,
  LoaderCircle,
  LogIn,
  LogOut,
  MessageCircle,
  MonitorSmartphone,
  Plus,
  Send,
  Smartphone,
  UsersRound,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  act,
  info,
  makePlayer,
  makeRoom,
  memoryFrame,
  memoryRevealMs,
  view,
  type Session,
  type Room,
  type Player,
  type Move,
  type GameId,
} from '@/lib/games';
import { Avatar, Library, Modal, PixelStars, PlayerFields } from './bits';
import { tileOwner } from '@/lib/stars';
import type { Context } from './play';
import { boardFor } from './game-views';
import { deferred } from './deferred';
import { GameSize } from './game-size';
import { MemoriesProvider, MemoriesLink, SaveCard } from './memories';
import { playlistCard, scoreboardCard } from '@/lib/keepsake';
import { Playlists, Plan, Stats, Progress, Queue, Proposal, FinishDate } from './night';
import { RequestReturn, VerifyReturn, type Reply } from './recovery';
import { openBoards } from '@/lib/catalogue';
import { editions, variantInfo } from '@/lib/length';
import { GamePreview } from './curation';
import { isEnding, listInfo, type Lineup } from '@/lib/night';
import { localCode, readDate, type PausedDate } from '@/lib/local-date';

const matchView = deferred(() => import('./play'));
function Play(ctx: Context) {
  return <matchView.Ready subject="game">{({ Play }) => <Play {...ctx} />}</matchView.Ready>;
}

type Dialog =
  | 'join'
  | 'create'
  | 'profile'
  | 'help'
  | 'local'
  | 'choose'
  | 'leave'
  | 'switch'
  | 'chat'
  | 'roomTools'
  | 'stats'
  | 'queue'
  | 'recover'
  | 'verify'
  | 'resume'
  | null;
type ResponseData = Reply;
class RoomError extends Error {
  status = 0;
  full = false;
}
async function post(data: Record<string, unknown>): Promise<ResponseData> {
  const res = await fetch('/api/room', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  if (!res.headers.get('content-type')?.includes('application/json'))
    throw new Error('Couldn’t reach the room. Check your connection.');
  const value = (await res.json()) as ResponseData & { error?: string; full?: boolean };
  if (!res.ok)
    throw Object.assign(new RoomError(value.error || 'Please try again.'), {
      status: res.status,
      full: value.full,
    });
  return value;
}
function message(e: unknown) {
  return e instanceof Error && e.name !== 'TypeError' ? e.message : 'Couldn’t connect. Please try again.';
}
function cleanCode(raw: string) {
  const code = raw.match(/[?&]room=([a-z0-9]+)/i);
  return (code ? code[1] : raw)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
}
const get = (key: string) => {
  try {
    return localStorage.getItem('pc:' + key);
  } catch {
    return null;
  }
};
const store = (key: string, s: string) => {
  try {
    localStorage.setItem('pc:' + key, s);
  } catch {}
};
function pastCards() {
  try {
    return cleanRecent(JSON.parse(get('cards') || '{}'));
  } catch {
    return {};
  }
}
const tokenFor = (code: string) => {
  try {
    return sessionStorage.getItem('pc:' + code);
  } catch {
    return null;
  }
};
function sessionToken(code: string, token?: string) {
  try {
    if (token) sessionStorage.setItem('pc:' + code, token);
    else sessionStorage.removeItem('pc:' + code);
  } catch {}
}
const privateTurn = (id: GameId, quick?: boolean) =>
  (quick && ['dice', 'speed', 'house'].includes(id)) ||
  ![
    ...openBoards,
    'sweep',
    'darts',
    'checkers',
    'pool',
    'chess',
    'dive',
    'arch',
    'manor',
    'speed',
    'pet',
    'trail',
    'dig',
    'putt',
    'cafe',
    'house',
    'express',
    'island',
    'garden',
    'story',
    'stars',
    'dice',
    'dare',
    'curl',
    'scoop',
    'four',
    'tic',
    'dots',
    'memory',
  ].includes(id);
const emptyPlayer = { name: '', avatar: 0 };
let audio: AudioContext | undefined;
function clickFx() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const a = audio,
      t = a.currentTime;
    const osc = a.createOscillator(),
      g = a.createGain();
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.06);
    g.gain.setValueAtTime(0.03, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(g);
    g.connect(a.destination);
    osc.start();
    osc.stop(t + 0.08);
  } catch {}
}
export default function ArcadeHome({ children }: { children: React.ReactNode }) {
  const [sound, mute] = useState(true);
  const [person, setPerson] = useState<Player>(emptyPlayer);
  const [draft, edit] = useState<Player>(emptyPlayer);
  const [other, setOther] = useState<Player>({ name: '', avatar: 1 });
  const [codeInput, codeChange] = useState('');
  const [modal, show] = useState<Dialog>(null);
  const [quick, setQuick] = useState(true);
  const [pack, setPack] = useState('');
  const [picked, pick] = useState<GameId | null>(null);
  const [state, update] = useState<Session | null>(null);
  const [busy, working] = useState(false);
  const [problem, fail] = useState('');
  const [notice, pop] = useState('');
  const [disconnected, retry] = useState(false);
  const [copied, copyState] = useState('');
  const [fallback, copyFallback] = useState('');
  const [plan, setPlan] = useState<Lineup | null>(null);
  const [pendingResume, remember] = useState<PausedDate | null>(null);
  const [showReturn, offerReturn] = useState(false);
  const [handover, pass] = useState(false);
  const [seen, read] = useState(0);
  const [restoring, restore] = useState(false);
  const raw = useRef<Room | null>(null);
  const token = useRef('');
  const active = useRef('');
  const code = state?.code || '',
    seat = state?.seat ?? 0,
    local = code === localCode;
  const [seenPair, notePair] = useState(() => tokenFor('memory-seen') || '');
  const match = state?.match && memoryFrame(state.match, seenPair);
  const played = match?.played?.join(',');
  const gameId = match?.id;
  // Warm up only the chosen game while players pick their names or wait for each other.
  // A direct room join also starts both downloads in parallel.
  const previewId = picked ?? plan?.games[0] ?? state?.selected;
  useEffect(() => {
    if (!previewId && !gameId) return;
    matchView.preload();
    if (previewId) boardFor(previewId)?.preload();
    if (gameId && gameId !== previewId) boardFor(gameId)?.preload();
  }, [previewId, gameId]);
  useEffect(() => {
    if (!played || !gameId) return;
    store('cards', JSON.stringify(rememberCards(pastCards(), gameId, played.split(',').map(Number))));
  }, [gameId, played]);
  const pairId = match?.missedPair?.id;
  const liveSketch = useRef({ hints: 0, interval: 1200 });
  useEffect(() => {
    liveSketch.current = {
      hints: match?.sprint?.hints ?? 0,
      interval:
        (match?.rush || match?.words) && !match.revealed
          ? 530
          : match?.sprint?.end && !match.revealed
            ? seat === match.turn
              ? 590
              : 300
            : 1200,
    };
  }, [match, seat]);
  const invite =
    code && !local && typeof window !== 'undefined' ? window.location.origin + '/?room=' + code : '';
  const me = state?.players[seat] || person;

  function toggleSound() {
    if (!sound) clickFx();
    store('sound', sound ? 'off' : 'on');
    mute(!sound);
  }

  function goHome(note = '') {
    if (active.current) sessionToken(active.current);
    if (active.current === localCode) sessionToken('local-date');
    remember(readDate(tokenFor('local-date')));
    setPlan(null);
    offerReturn(false);
    active.current = '';
    raw.current = null;
    token.current = '';
    show(null);
    update(null);
    pick(null);
    pop(note);
    fail('');
    pass(false);
    retry(false);
    read(0);
    copyFallback('');
    window.history.replaceState(null, '', '/');
    window.scrollTo(0, 0);
  }
  function loadRoom(r: Session, key: string) {
    token.current = key;
    remember(null);
    setPlan(null);
    offerReturn(false);
    active.current = r.code;
    if (r.code !== localCode) {
      sessionToken('return:' + r.code);
      sessionToken(r.code, key);
      window.history.replaceState(null, '', '/?room=' + r.code);
    }
    pass(false);
    update(r);
    fail('');
    show(null);
    read(0);
    window.scrollTo(0, 0);
  }
  function saveProfile(p: Player) {
    const profile = { ...p, name: p.name.trim() };
    store('player', JSON.stringify(profile));
    setPerson(profile);
  }
  function open(d: Dialog, id: GameId | null = null) {
    if (busy) return;
    edit(d === 'join' && !person.name ? { name: '', avatar: 1 } : person);
    setOther({ name: '', avatar: person.avatar === 1 ? 0 : 1 });
    codeChange('');
    setPlan(null);
    offerReturn(false);
    fail('');
    setPack('');
    pick(id);
    show(d);
    if (d === 'chat') read(state?.chatCount || 0);
  }
  function choosePlan(p: Lineup) {
    open(state ? 'choose' : 'create');
    setPlan(p);
  }
  function close() {
    if (modal === 'resume') {
      show(null);
      return;
    }
    if (modal === 'recover') {
      show('join');
      fail('');
      return;
    }

    if (!busy) {
      show(null);
      fail('');
      if (!state && window.location.search) window.history.replaceState(null, '', '/');
    }
  }
  useEffect(() => {
    let stopped = false;
    mute(get('sound') !== 'off');
    let p = emptyPlayer;
    try {
      const saved = JSON.parse(get('player') || 'null');
      if (saved && typeof saved.name === 'string')
        p = { ...makePlayer(saved.name, saved.avatar, 0), name: saved.name };
    } catch {}
    setPerson(p);
    const c = cleanCode(new URLSearchParams(location.search).get('room') || '');
    const saved = readDate(tokenFor('local-date'));
    remember(saved);
    if (!saved) sessionToken('local-date');
    // Invitations always win. A link only preselects a game or playlist.
    // It never joins a room, starts play or clears a paused date.
    const launch = !c && readLaunch(location.hash);
    if (launch) {
      edit(p);
      setOther({ name: '', avatar: p.avatar === 1 ? 0 : 1 });
      pick(launch.game ?? null);
      setPlan(launch.playlist ?? null);
      setQuick(!!launch.game && !launch.full && !!editions[launch.game]);
      show('create');
      window.history.replaceState(null, '', '/');
    } else if (saved && !c) show('resume');
    if (c) {
      const key = tokenFor(c);
      function join() {
        edit(p.name ? p : { name: '', avatar: 1 });
        codeChange(c);
        show('join');
      }
      if (!key) {
        join();
        return;
      }
      restore(true);
      post({ op: 'read', code: c, token: key })
        .then((v) => {
          if (!stopped) loadRoom(v, key);
        })
        .catch((e) => {
          if (stopped) return;
          if (e.status === 404) goHome('This room has ended or expired.');
          else {
            join();
            fail(message(e));
          }
        })
        .finally(() => {
          if (!stopped) restore(false);
        });
    }
    return () => {
      stopped = true;
    };
  }, []);
  useEffect(() => {
    if (local && state && raw.current)
      sessionToken(
        'local-date',
        JSON.stringify({ room: raw.current, seat, expires: Date.now() + 12 * 3600000 }),
      );
  }, [state, local, seat]);
  function resume() {
    if (!pendingResume) return;
    if (pendingResume.expires <= Date.now()) {
      sessionToken('local-date');
      goHome('Your saved date has expired.');
      return;
    }
    const { room, seat } = pendingResume;
    raw.current = room;
    loadRoom({ ...view(room, seat), seat, version: 1 }, '');
    pass(
      !!room.match &&
        !room.match.finished &&
        !room.match.revealed &&
        !room.match.penalty?.result &&
        privateTurn(room.match.id, room.match.quick),
    );
  }
  useEffect(() => {
    const request = state?.request;
    if (!request) {
      if (modal === 'verify') show(null);
      return;
    }
    const expire = setTimeout(
      () => update((prev) => (prev?.request?.id === request.id ? { ...prev, request: undefined } : prev)),
      Math.max(0, request.expires - Date.now()),
    );
    return () => clearTimeout(expire);
  }, [state?.request, modal]);
  async function resolve(accept: boolean, pin: string) {
    if (!state?.request || busy) return;
    working(true);
    fail('');
    try {
      const r = await post({ op: 'resolve', code, token: token.current, id: state.request.id, accept, pin });
      if (active.current !== code) return;
      update((prev) => (prev && prev.version > r.version ? prev : r));
      show(null);
      pop(accept ? 'Seat restored. Your partner can play again.' : 'Request declined.');
    } catch (e) {
      fail(message(e));
    } finally {
      working(false);
    }
  }
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => pop(''), 4000);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => copyState(''), 2200);
    return () => clearTimeout(id);
  }, [copied]);
  useEffect(() => {
    if (!code || local) return;
    let dead = false,
      down = false,
      inFlight = false;
    let timer: ReturnType<typeof setTimeout>;
    let version = 0;
    async function poll() {
      if (dead || inFlight || document.hidden) return;
      clearTimeout(timer);
      inFlight = true;
      try {
        const r = await post({
          op: 'read',
          code,
          token: token.current,
          since: version,
          hints: liveSketch.current.hints,
        });
        if (dead || active.current !== code) return;
        if (!r.same) {
          version = r.version;
          update((prev) =>
            prev &&
            (r.version > prev.version ||
              (r.version === prev.version &&
                (r.match?.sprint?.hints ?? 0) > (prev.match?.sprint?.hints ?? 0)))
              ? r
              : prev,
          );
        }
        if (down) retry(false);
        down = false;
      } catch (e) {
        if (dead || active.current !== code) return;
        if (e instanceof RoomError && (e.status === 403 || e.status === 404)) {
          goHome(e.status === 403 ? 'Your seat moved to another tab.' : 'This room has ended or expired.');
          return;
        }
        down = true;
        retry(true);
      } finally {
        inFlight = false;
        if (!dead) timer = setTimeout(poll, down ? 3800 : liveSketch.current.interval);
      }
    }
    timer = setTimeout(poll, 800);
    document.addEventListener('visibilitychange', poll);
    return () => {
      dead = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [code, local]);
  useEffect(() => {
    if (!pairId || pairId === seenPair || modal) return;
    let timer: ReturnType<typeof setTimeout>;
    const showPair = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      timer = setTimeout(() => {
        sessionToken('memory-seen', pairId);
        notePair(pairId);
      }, memoryRevealMs);
    };
    showPair();
    document.addEventListener('visibilitychange', showPair);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', showPair);
    };
  }, [pairId, seenPair, modal]);
  useEffect(() => {
    if (!match?.until || pairId) return;
    const m = match;
    const timer = setTimeout(() => {
      update((s) =>
        s?.match === m
          ? { ...s, match: { ...m, until: 0, open: [], board: m.board.map((n) => (n < 0 ? n : -1)) } }
          : s,
      );
    }, m.until + 30);
    return () => clearTimeout(timer);
  }, [match, pairId]);
  useEffect(() => {
    if (modal === 'chat') read(state?.chatCount || 0);
  }, [state?.chatCount, modal]);
  const lastGame = useRef('');
  useEffect(() => {
    const k = match?.key || '';
    if (lastGame.current !== k) {
      lastGame.current = k;
      window.scrollTo(0, 0);
      show((d) => (d === 'choose' || d === 'switch' || d === 'roomTools' || d === 'queue' ? null : d));
    }
  }, [match?.key]);

  useEffect(() => {
    if (handover || (match?.revealed && !match.finished)) window.scrollTo(0, 0);
  }, [handover, match?.revealed, match?.finished]);
  async function setup(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    fail('');
    if (modal === 'profile') {
      saveProfile(draft);
      close();
      return;
    }
    if (modal === 'local') {
      const one = makePlayer(draft.name, draft.avatar, 0),
        two = makePlayer(other.name, other.avatar, 1);
      if (one.name.toLowerCase() === two.name.toLowerCase()) two.name = two.name.slice(0, 16) + ' 2';
      if (one.avatar === two.avatar) two.avatar = (one.avatar + 1) % 6;
      saveProfile(draft);
      const room = makeRoom(localCode, [one, two], picked, quick, pastCards(), pack);
      if (plan) act(room, 0, { type: 'playlist', list: plan });
      raw.current = room;
      loadRoom({ ...view(room, 0), seat: 0, version: 1 }, '');
      pass(
        !!room.match &&
          privateTurn(room.match.id, room.match.quick) &&
          !['bingo', 'clash', 'auction', 'cup', 'quiz', 'rather', 'likely', 'sync', 'know', 'rps'].includes(
            room.match.id,
          ),
      );
      return;
    }
    const join = modal === 'join',
      c = cleanCode(codeInput);
    if (join && c.length !== 8) {
      fail('Enter your eight-character room code.');
      return;
    }
    working(true);
    try {
      const key = (join && tokenFor(c)) || crypto.randomUUID();
      const r = await post({
        op: join ? 'join' : 'create',
        code: c,
        token: key,
        id: picked,
        quick,
        pack,
        recent: pastCards(),
        list: join ? undefined : plan,
        ...draft,
      });
      saveProfile({ ...draft, avatar: r.players[r.seat].avatar });
      loadRoom(r, key);
    } catch (e) {
      if (join && e instanceof RoomError && e.full) {
        offerReturn(true);
        show('recover');
      } else fail(message(e));
    } finally {
      working(false);
    }
  }
  async function send(move: Move) {
    if (!state || busy) return false;
    if (local && raw.current) {
      try {
        const next = structuredClone(raw.current);
        const playing =
          move.type === 'twist' && next.match?.id === 'story'
            ? 1 - next.match.turn
            : move.type === 'sprint' && move.action === 'guess' && next.match?.sprint
              ? 1 - next.match.turn
              : move.type === 'spin' && next.match?.sky
                ? tileOwner(next.match.sky.n, move.cell)
                : [
                      ...openBoards,
                      'sweep',
                      'darts',
                      'checkers',
                      'pool',
                      'chess',
                      'dive',
                      'arch',
                      'manor',
                      'speed',
                      'pet',
                      'trail',
                      'dig',
                      'putt',
                      'cafe',
                      'house',
                      'express',
                      'garden',
                      'island',
                      'play',
                      'shoot',
                      'drop',
                    ].includes(move.type)
                  ? next.match!.turn
                  : seat;
        act(next, playing, move);
        const m = next.match;
        let nextSeat = playing;
        if (
          !m ||
          move.type === 'start' ||
          move.type === 'again' ||
          move.type === 'playlist' ||
          move.type === 'advance' ||
          isEnding(move.type)
        )
          pass(false);
        if (m?.id === 'curl' || m?.id === 'scoop') nextSeat = 0;
        else if (m && ['world', 'words', 'inside', 'mystery', 'gin'].includes(m.id)) {
          nextSeat = m.turn;
          pass(
            !m.finished &&
              !m.revealed &&
              (playing !== m.turn || move.type !== m.id || ('action' in move && move.action === 'next')),
          );
        } else if (m?.id === 'sprint') {
          nextSeat = m.turn;
          pass(!m.revealed && !m.finished && !m.sprint?.end);
        } else if (
          m?.id === 'penalty' ||
          m?.id === 'domino' ||
          m?.id === 'balloon' ||
          m?.id === 'eights' ||
          m?.id === 'rush'
        ) {
          nextSeat = m.turn;
          pass(
            !m.penalty?.result &&
              !m.revealed &&
              !m.finished &&
              (move.type !== m.id ||
                playing !== m.turn ||
                (move.type === 'penalty' && move.action === 'next')),
          );
        } else if (m?.id === 'speed' && m.quick) {
          nextSeat = m.turn;
          pass(!m.finished && !m.revealed && (move.type !== 'speed' || playing !== m.turn));
        } else if (m?.id === 'fleet') {
          nextSeat = m.turn;
          pass(!m.finished && (move.type !== 'fleet' || playing !== m.turn));
        } else if (m?.id === 'signals') {
          nextSeat = m.turn;
          pass(!m.revealed && !m.finished && (move.type !== 'signals' || playing !== m.turn));
        } else if (m?.id === 'picnic') {
          nextSeat = m.turn;
          if (
            m.turn !== playing ||
            move.type === 'start' ||
            move.type === 'again' ||
            move.type === 'playlist' ||
            move.type === 'advance'
          )
            pass(true);
        } else if (
          m &&
          !(m.quick && (m.id === 'house' || m.id === 'dice')) &&
          ([
            ...openBoards,
            'sweep',
            'darts',
            'checkers',
            'pool',
            'chess',
            'dive',
            'arch',
            'manor',
            'speed',
            'pet',
            'trail',
            'dig',
            'putt',
            'cafe',
            'house',
            'express',
            'island',
            'garden',
            'story',
            'stars',
            'dice',
            'dare',
          ].includes(m.id) ||
            m.board.length)
        )
          nextSeat = m.turn;
        else if (m && !m.board.length) {
          if (
            (move.type === 'answer' && !m.revealed && m.answers[playing] !== null) ||
            move.type === 'draw' ||
            move.type === 'clue'
          ) {
            nextSeat = 1 - playing;
            pass(true);
          }
          if (
            move.type === 'next' ||
            move.type === 'again' ||
            move.type === 'start' ||
            move.type === 'playlist' ||
            move.type === 'advance' ||
            isEnding(move.type)
          ) {
            nextSeat = m.turn;
            if (!m.finished)
              pass(
                move.type !== 'next' ||
                  nextSeat !== playing ||
                  ![
                    'bingo',
                    'house',
                    'dice',
                    'clash',
                    'comic',
                    'auction',
                    'cup',
                    'quiz',
                    'rather',
                    'likely',
                    'sync',
                    'know',
                    'rps',
                    'flags',
                    'tides',
                    'notes',
                    'date',
                  ].includes(m.id),
              );
          }
        }
        raw.current = next;
        update({ ...view(next, nextSeat), seat: nextSeat, version: state.version + 1 });
        if (modal !== 'chat') show(null);
        return true;
      } catch (e) {
        pop(message(e));
        return false;
      }
    }
    const background =
      (move.type === 'sprint' && move.action === 'ink') || (move.type === 'rush' && move.action === 'draft');
    if (!background) working(true);
    fail('');
    try {
      const r = await post({
        op: 'move',
        code,
        token: token.current,
        rev: state.revision,
        key: match?.key,
        round: match?.round,
        move,
      });
      if (active.current !== code) return false;
      update((prev) => (prev && prev.version > r.version ? prev : r));
      if (move.type !== 'chat' && !background) show(null);
      return true;
    } catch (e) {
      if (e instanceof RoomError && e.status === 404) goHome('This room has ended or expired.');
      else if (background && e instanceof RoomError && e.status === 409) return false;
      else if (modal) fail(message(e));
      else pop(message(e));
      return false;
    } finally {
      if (!background) working(false);
    }
  }
  async function endRoom() {
    if (local) {
      goHome();
      return;
    }
    working(true);
    try {
      await post({ op: 'end', code, token: token.current });
      goHome('Room closed.');
    } catch (e) {
      if (e instanceof RoomError && e.status === 404) goHome();
      else fail(message(e));
    } finally {
      working(false);
    }
  }
  async function copy(value: string, what: string) {
    try {
      await navigator.clipboard.writeText(value);
      copyState(what);
      copyFallback('');
    } catch {
      copyFallback(value);
    }
  }
  function choose(id: GameId, short = true) {
    setQuick(short && !!editions[id]);
    open(state ? 'choose' : 'create', id);
  }
  const night = state?.night;
  const done = !!night && night.index === night.games.length;
  const shelves = (
    <>
      <Playlists choose={choosePlan} />
      <Library pick={choose} showRules={!state} />
    </>
  );
  const unread = state && state.chatCount > seen && state.chat.length > 0 && state.chat.at(-1)?.by !== seat;
  const error = problem ? (
    <p className="error" role="alert">
      {problem}
    </p>
  ) : null;
  const loading = busy ? <LoaderCircle size={18} className="spin" /> : null;
  const selection = picked ? variantInfo(info(picked), quick) : null;
  return (
    <MemoriesProvider
      replay={
        !state && !restoring && !pendingResume
          ? (x) => {
              if (x.list) choosePlan(x.list);
              else if (x.game) choose(x.game, x.quick === true);
            }
          : undefined
      }
    >
      <div
        className={match ? 'site inGame' : 'site'}
        onClickCapture={(e) => {
          if (sound && (e.target as HTMLElement).closest('button')) clickFx();
        }}
      >
        <header className="siteHead">
          <div className="wrap headRow">
            <button
              className="brand"
              aria-label={brandName + ' home'}
              onClick={() => {
                if (state) open(match ? 'switch' : 'leave');
                else window.scrollTo(0, 0);
              }}
            >
              <Wordmark />
            </button>
            <div className={state ? 'headTools inside' : 'headTools'}>
              {state ? (
                <>
                  {state.players.length === 2 && (
                    <button
                      className="how tallyOpen"
                      onClick={() => open('stats')}
                      aria-label="Couples scoreboard"
                      title="Couples scoreboard"
                    >
                      <Trophy size={20} />
                      <span>Scoreboard</span>
                    </button>
                  )}
                  {!local && (
                    <button
                      className="how"
                      onClick={() => open('chat')}
                      aria-label="Room chat"
                      title="Room chat"
                    >
                      <MessageCircle size={21} />
                      <span>Chat</span>
                      {unread && <i className="unread" />}
                    </button>
                  )}
                  <button
                    className="how"
                    onClick={() => open('leave')}
                    aria-label="End room"
                    title="End room"
                  >
                    <LogOut size={19} />
                    <span>End room</span>
                  </button>
                </>
              ) : (
                <>
                  <a
                    className="how toolsShortcut"
                    href="/tools"
                    aria-label="Date night tools"
                    title="Date night tools"
                  >
                    <WandSparkles size={20} />
                    <span>Tools</span>
                  </a>
                  <a className="how guideShortcut" href="/guides" aria-label="Date ideas">
                    <BookHeart size={20} />
                    <span>Date ideas</span>
                  </a>
                  <MemoriesLink header />
                  <button className="how" onClick={() => open('help')} aria-label="How to play">
                    <CircleHelp size={20} />
                    <span>How to play</span>
                  </button>
                </>
              )}
              <span className="divider" />
              <button
                className="sound"
                aria-label={sound ? 'Mute sounds' : 'Enable sounds'}
                title={sound ? 'Mute sounds' : 'Enable sounds'}
                aria-pressed={sound}
                onClick={toggleSound}
              >
                {sound ? <Volume2 size={22} /> : <VolumeX size={22} />}
              </button>
              {state ? (
                <Avatar index={me.avatar} size={40} />
              ) : (
                <button className="profile" onClick={() => open('profile')} aria-label="Edit player">
                  <Avatar index={me.avatar} size={41} />
                  <ChevronDown size={17} />
                </button>
              )}
            </div>
          </div>
        </header>
        <main className="wrap">
          {restoring ? (
            <div className="restoring">
              <LoaderCircle className="spin" />
              Rejoining room…
            </div>
          ) : !state ? (
            <>
              {pendingResume && (
                <button className="recoveryBanner" onClick={() => show('resume')}>
                  <Smartphone size={18} />
                  Resume your date
                </button>
              )}
              <section className="hero">
                <img
                  src="/art/sunset.webp"
                  srcSet="/art/small/sunset.webp 1320w, /art/sunset.webp 2172w"
                  sizes="(max-width: 620px) 640px, (max-width: 1280px) 92vw, 1184px"
                  className="landscape"
                  alt=""
                  width="2172"
                  height="724"
                  fetchPriority="high"
                />
                <div className="heroCopy">
                  <h1>Games for couples</h1>
                  <p>Play online or share a screen on date night.</p>
                  <div className="actions">
                    <button className="btn pink" onClick={() => open('create')}>
                      <Plus size={22} strokeWidth={2.8} />
                      Create room
                    </button>
                    <button className="btn light" onClick={() => open('join')}>
                      <LogIn size={20} strokeWidth={2.5} />
                      Join room
                    </button>
                  </div>
                  <div className="heroLinks">
                    <button className="sharedLink" onClick={() => open('local')}>
                      <Smartphone size={16} />
                      Play on one device
                    </button>
                    <a href="/tools" className="sharedLink phoneToolLink">
                      <WandSparkles size={16} />
                      Date tools
                    </a>
                  </div>
                </div>
              </section>
              {shelves}
              {children}
            </>
          ) : (
            <div className={'room ' + (match ? 'playing' : '')}>
              {disconnected && (
                <p className="error" role="status">
                  Connection lost. Reconnecting…
                </p>
              )}
              {state.request && (
                <button className="recoveryBanner" onClick={() => open('verify')}>
                  <ShieldCheck size={19} />
                  Rejoin request<span>Review</span>
                </button>
              )}
              {match ? (
                <div className="matchWrap">
                  <div className="matchHeading">
                    <div className="matchLinks">
                      <div className="matchNav">
                        <button className="textButton" onClick={() => open('switch')}>
                          <Gamepad2 size={19} />
                          Games
                        </button>
                        <span>{local ? 'One device' : 'Room ' + code}</span>
                      </div>
                      {night && <Progress n={night} onOpen={() => open('queue')} />}
                    </div>
                    <h1>{info(match.id).title}</h1>
                    <div className="gameTools">
                      <GameSize />
                      <button
                        className="roomToolsButton"
                        aria-label="Room menu"
                        aria-haspopup="dialog"
                        onClick={() => open('roomTools')}
                      >
                        <Ellipsis size={23} />
                        {unread && <i className="unread" role="status" aria-label="New chat message" />}
                      </button>
                    </div>
                  </div>
                  {!match.finished && state.proposal && (
                    <Proposal room={state} busy={busy} send={send} seat={seat} />
                  )}
                  {handover ? (
                    <div className="panel pass" key={state.revision}>
                      <Avatar index={state.players[seat].avatar} size={82} />
                      <h2>Pass to {state.players[seat].name}</h2>
                      <p>Only the next player should look at the screen.</p>
                      <button className="btn purple" onClick={() => pass(false)}>
                        I’m ready
                      </button>
                    </div>
                  ) : (
                    <Play
                      key={
                        match.key +
                        '-' +
                        match.round +
                        '-' +
                        (local &&
                        !openBoards.includes(match.id) &&
                        match.id !== 'sweep' &&
                        match.id !== 'chess' &&
                        match.id !== 'checkers'
                          ? seat
                          : 'online')
                      }
                      room={state}
                      m={match}
                      seat={seat}
                      local={local}
                      busy={busy}
                      send={send}
                    />
                  )}
                </div>
              ) : done ? (
                <div className="panel nightSummary">
                  <Queue room={state} busy={busy} send={send} />
                  <SaveCard card={playlistCard(state)} label="Save playlist recap" />
                  <button className="btn purple wide" onClick={() => open('stats')}>
                    <Trophy size={18} />
                    View scoreboard
                  </button>
                  {state.proposal ? (
                    <Proposal room={state} busy={busy} send={send} seat={seat} />
                  ) : (
                    <button
                      className="textButton centerLink"
                      disabled={busy}
                      onClick={() => send({ type: 'lobby' })}
                    >
                      Back to games
                    </button>
                  )}
                  {!state.proposal && <FinishDate room={state} busy={busy} send={send} />}
                </div>
              ) : (
                <>
                  <section className={'lobby ' + (state.players.length === 2 ? 'ready' : '')}>
                    <div className="lobbyFaces">
                      {state.players.map((p, i) => (
                        <Avatar key={i} index={p.avatar} size={60} />
                      ))}
                      {state.players.length < 2 && <span className="missing">?</span>}
                    </div>
                    <div className="lobbyTitle">
                      <span className="kicker">
                        {local ? 'One device' : state.players.length === 1 ? 'Room open' : 'Room ' + code}
                      </span>
                      <h1>
                        {state.players.length === 1
                          ? 'Invite your player two'
                          : state.players[0].name + ' & ' + state.players[1].name}
                      </h1>
                      {state.players.length === 1 ? (
                        <p>Share the link or code with someone who has access to {brandName}.</p>
                      ) : (
                        <p>You're together! Pick a game below to start.</p>
                      )}
                    </div>
                    {state.players.length < 2 && (
                      <div className="invite">
                        <button
                          className="roomCode"
                          aria-label={'Copy room code ' + code}
                          onClick={() => copy(code, 'code')}
                        >
                          {code}
                          {copied === 'code' ? <Check size={17} /> : <Copy size={17} />}
                        </button>
                        <button className="btn pink" onClick={() => copy(invite, 'link')}>
                          {copied === 'link' ? <Check size={18} /> : <Link2 size={19} />}
                          {copied === 'link' ? 'Link copied' : 'Copy invite link'}
                        </button>
                        {fallback && (
                          <label className="fallback">
                            Copy your invite
                            <input readOnly value={fallback} onFocus={(e) => e.target.select()} />
                          </label>
                        )}
                      </div>
                    )}
                  </section>
                  {night ? (
                    <div className="panel nightSummary">
                      <Plan plan={night} />
                      <p>Starts when your partner joins.</p>
                      <button
                        className="btn pale wide"
                        disabled={busy}
                        onClick={() => send({ type: 'lobby' })}
                      >
                        Change playlist
                      </button>
                    </div>
                  ) : state.selected ? (
                    <div className="queued panel">
                      <img alt="" src={'/art/' + state.selected + '.webp'} />
                      <h2>{info(state.selected).title}</h2>
                      {editions[state.selected] && (
                        <b>
                          {state.quick ? editions[state.selected]?.name : editions[state.selected]?.classic}
                        </b>
                      )}
                      <p>Starts as soon as your partner joins.</p>
                      <button className="btn pale" disabled={busy} onClick={() => send({ type: 'lobby' })}>
                        Change game
                      </button>
                    </div>
                  ) : (
                    shelves
                  )}
                </>
              )}
            </div>
          )}
        </main>
        {!match && (
          <footer className="wrap">
            <Signature />
          </footer>
        )}
        {notice && (
          <div role="status" className="toast">
            {notice}
          </div>
        )}
        {modal && (
          <Modal
            key={modal}
            title={
              plan && ['create', 'choose', 'local'].includes(modal)
                ? listInfo(plan.id).title
                : modal === 'stats'
                  ? 'Couples scoreboard'
                  : modal === 'roomTools'
                    ? 'Room menu'
                    : modal === 'choose'
                      ? selection?.title || 'Game'
                      : modal
            }
            close={close}
            extra={modal}
          >
            {modal === 'roomTools' && state && (
              <>
                <h2>{match ? info(match.id).title : 'Your room'}</h2>
                <p>
                  {local ? 'One device' : 'Room ' + code} · {state.players.map((p) => p.name).join(' & ')}
                </p>
                <div className="roomOptions">
                  {night && <Progress n={night} onOpen={() => open('queue')} />}
                  {!local && (
                    <button onClick={() => open('chat')}>
                      <MessageCircle size={20} /> Room chat
                      {unread && <strong>New</strong>}
                    </button>
                  )}
                  <button onClick={() => open('stats')}>
                    <Trophy size={20} /> Couples scoreboard
                  </button>
                  <button onClick={toggleSound}>
                    {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    {sound ? 'Mute sounds' : 'Enable sounds'}
                  </button>
                  <button onClick={() => open('switch')}>
                    <Gamepad2 size={20} /> Change game
                  </button>
                  <button className="roomExit" onClick={() => open('leave')}>
                    <LogOut size={20} /> End room
                  </button>
                </div>
              </>
            )}
            {modal === 'resume' && pendingResume && (
              <>
                <h2>Resume your date?</h2>
                <p>
                  Your last one-device session is saved in this tab. Make sure the right player has the screen
                  before continuing.
                </p>
                <button className="btn purple wide" onClick={resume}>
                  Resume date
                </button>
                <button
                  className="textButton centerLink"
                  onClick={() => {
                    sessionToken('local-date');
                    goHome();
                  }}
                >
                  Start fresh
                </button>
              </>
            )}
            {modal === 'recover' && (
              <RequestReturn code={cleanCode(codeInput)} load={loadRoom} post={post} close={close} />
            )}
            {modal === 'verify' && state?.request && (
              <>
                <VerifyReturn room={state} resolve={resolve} busy={busy} />
                {error}
              </>
            )}
            {modal === 'stats' && state && (
              <>
                <Stats room={state} />
                <MemoriesLink />
              </>
            )}
            {modal === 'queue' && state?.night && (
              <>
                <Queue room={state} busy={busy} send={send} close={close} />
                {error}
              </>
            )}
            {plan && ['create', 'choose'].includes(modal) && <Plan plan={plan} edit={setPlan} />}
            {modal === 'local' && plan && <h2>{listInfo(plan.id).title}</h2>}
            {modal === 'choose' && plan && (
              <>
                {error}
                <button
                  className="btn purple wide"
                  disabled={busy}
                  onClick={() => send({ type: 'playlist', list: plan })}
                >
                  {loading || <ListVideo size={20} />}
                  {state?.players.length === 1 ? 'Choose playlist' : 'Start playlist'}
                </button>
              </>
            )}
            {selection && (modal === 'create' || modal === 'choose') && (
              <div className="gamePreview">
                <img src={'/art/' + selection.id + '.webp'} alt="" />
                <h2>{selection.title}</h2>
                <div className="meta">
                  <Clock3 size={15} />
                  {selection.min} min
                  <span className="dot" />
                  {deckSize(selection.id) ?? selection.category}
                </div>
                <GamePreview id={selection.id} choose={pick} busy={busy} quick={quick} setQuick={setQuick} />
                {modal === 'create' && (
                  <a className="guideHelp" href={gamePath(selection.id)}>
                    Tips and examples for {selection.title}
                  </a>
                )}
                <DeckPicker id={selection.id} value={pack} onChange={setPack} busy={busy} />
              </div>
            )}
            {modal === 'choose' && selection && (
              <>
                {error}
                <button
                  className="btn purple wide"
                  disabled={busy}
                  onClick={() => send({ type: 'start', id: selection.id, quick, pack })}
                >
                  {loading || <Gamepad2 size={20} />}
                  {state?.players.length === 1 ? 'Choose game' : 'Start game'}
                </button>
              </>
            )}
            {['create', 'join', 'profile', 'local'].includes(modal) && (
              <form onSubmit={setup}>
                {!selection && !plan && (
                  <h2>
                    {modal === 'create'
                      ? 'Create a room'
                      : modal === 'join'
                        ? 'Join a room'
                        : modal === 'profile'
                          ? 'Your player'
                          : 'Play on one device'}
                  </h2>
                )}
                {modal === 'local' && selection && (
                  <>
                    <h2>{selection.title}</h2>
                    {editions[selection.id] && (
                      <p>
                        {quick ? editions[selection.id]?.name : editions[selection.id]?.classic} ·{' '}
                        {selection.min} min
                      </p>
                    )}
                  </>
                )}
                {modal === 'create' && !selection && !plan && (
                  <p>Start a room for two and share an invite link with your date.</p>
                )}
                {modal === 'profile' && <p>Choose a name and a cat for your next game.</p>}
                {modal === 'local' && (
                  <p>
                    {pendingResume
                      ? 'Starting a new date replaces the paused game and scoreboard in this tab. Saved memories stay in this browser.'
                      : 'Take turns on the same phone or laptop.'}
                  </p>
                )}
                {modal === 'join' && (
                  <label className="entry">
                    Room code
                    <input
                      aria-label="Room code"
                      autoComplete="off"
                      required
                      placeholder="Code or invite link"
                      value={codeInput}
                      onChange={(e) => {
                        codeChange(cleanCode(e.target.value));
                        offerReturn(false);
                      }}
                    />
                  </label>
                )}
                <PlayerFields
                  person={draft}
                  change={edit}
                  label={modal === 'local' ? 'Player 1' : 'Your name'}
                  placeholder={modal === 'join' ? 'Player 2' : 'Player 1'}
                />
                {modal === 'local' && (
                  <PlayerFields person={other} change={setOther} label="Player 2" placeholder="Player 2" />
                )}
                {error}
                <button className="btn purple wide" disabled={busy} type="submit">
                  {loading ||
                    (modal === 'create' ? (
                      <Plus size={20} />
                    ) : modal === 'join' ? (
                      <LogIn size={19} />
                    ) : modal === 'profile' ? (
                      <Check size={19} />
                    ) : (
                      <Gamepad2 size={20} />
                    ))}
                  {modal === 'create'
                    ? 'Create room'
                    : modal === 'join'
                      ? 'Join room'
                      : modal === 'profile'
                        ? 'Save player'
                        : pendingResume
                          ? 'Replace paused date'
                          : plan
                            ? 'Start playlist'
                            : selection
                              ? 'Start game'
                              : 'Pick a game'}
                </button>
                {modal === 'local' && pendingResume && (
                  <button type="button" className="textButton centerLink" onClick={resume}>
                    Resume paused date
                  </button>
                )}
                {modal === 'join' && showReturn && (
                  <button type="button" className="textButton centerLink" onClick={() => show('recover')}>
                    Rejoin a full room
                  </button>
                )}
                {modal === 'create' && (
                  <button
                    className="textButton centerLink"
                    disabled={busy}
                    type="button"
                    onClick={() => {
                      fail('');
                      show('local');
                    }}
                  >
                    <Smartphone size={18} />
                    Play on one device
                  </button>
                )}
              </form>
            )}
            {modal === 'help' && (
              <>
                <h2>
                  How to play
                  <PixelStars />
                </h2>
                <div className="steps">
                  {[
                    [
                      DoorOpen,
                      'Create a room',
                      'Pick a game or a three-game playlist. Choose your cat and create a room, or play on one device.',
                    ],
                    [
                      UsersRound,
                      'Invite your date',
                      'Share the invite link or room code. If you lose your tab, enter the same code and ask your partner to approve your return.',
                    ],
                    [
                      Gamepad2,
                      'Play together',
                      'Use the trophy to see scores and save your recap. Open Memories from the arcade to revisit your saved moments.',
                    ],
                  ].map(([Icon, title, desc], i) => (
                    <div key={i}>
                      <span>
                        <Icon size={23} />
                      </span>
                      <div>
                        <b>{String(title)}</b>
                        <p>{String(desc)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn purple wide" onClick={() => open('create')}>
                  <Plus size={20} />
                  Create room
                </button>
                <button className="textButton centerLink" onClick={() => open('local')}>
                  <MonitorSmartphone size={18} />
                  Play on one device
                </button>
              </>
            )}
            {modal === 'leave' && (
              <>
                <h2>End this room?</h2>
                <p>
                  {local
                    ? 'This clears the game and scoreboard from this tab. Your saved memories stay in this browser.'
                    : 'This clears the game, scoreboard and chat for both players. Saved memories stay on each device.'}
                </p>
                {state && <SaveCard card={scoreboardCard(state)} label="Save date recap" />}
                {error}
                <div className="actions">
                  <button className="btn danger" onClick={endRoom} disabled={busy}>
                    {loading}End room
                  </button>
                  <button className="btn pale" onClick={close}>
                    Stay
                  </button>
                </div>
              </>
            )}
            {modal === 'switch' && (
              <>
                <h2>Pick another game?</h2>
                <p>
                  {night ? 'This ends your playlist. ' : ''}
                  {!local && (night || match?.finished)
                    ? 'Your partner will be asked to agree.'
                    : 'Your current game will end for both of you.'}{' '}
                  You’ll keep your room and scores.
                </p>
                {error}
                <div className="actions">
                  <button className="btn purple" onClick={() => send({ type: 'lobby' })} disabled={busy}>
                    Go to games
                  </button>
                  <button className="btn pale" onClick={close}>
                    Keep playing
                  </button>
                </div>
              </>
            )}
            {modal === 'chat' && state && (
              <>
                <Chat state={state} busy={busy} send={send} />
                {error}
              </>
            )}
          </Modal>
        )}
      </div>
    </MemoriesProvider>
  );
}
function Chat({
  state,
  busy,
  send,
}: {
  state: Session;
  busy: boolean;
  send: (move: Move) => Promise<boolean>;
}) {
  const [msg, type] = useState('');
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [state.chatCount]);
  return (
    <>
      <h2>Room chat</h2>
      <div className="chatScroll" ref={list}>
        {!state.chat.length ? (
          <div className="chatEmpty">
            <MessageCircle size={28} />
            <p>Send a message to your date.</p>
          </div>
        ) : (
          state.chat.map((c, i) => (
            <div key={i} className={c.by === state.seat ? 'myMsg' : 'theirMsg'}>
              <Avatar index={state.players[c.by].avatar} size={30} />
              <span>{c.text}</span>
            </div>
          ))
        )}
      </div>
      <form
        className="wordForm"
        onSubmit={async (e) => {
          e.preventDefault();
          if (msg.trim() && (await send({ type: 'chat', text: msg })))
            type((draft) => (draft === msg ? '' : draft));
        }}
      >
        <input
          autoComplete="off"
          aria-label="Message"
          maxLength={240}
          placeholder="Type a message…"
          value={msg}
          onChange={(e) => type(e.target.value)}
        />
        <button className="btn purple" aria-label="Send" disabled={busy || !msg.trim()}>
          <Send size={19} />
        </button>
      </form>
    </>
  );
}
