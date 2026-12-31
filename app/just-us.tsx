'use client';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Check,
  Heart,
  Star,
  Flower2,
  Mail,
  LockKeyhole,
  BookHeart,
  CalendarHeart,
  Feather,
  Send,
  Bookmark,
} from 'lucide-react';
import type { Context } from './play';
import { Avatar } from './bits';
import { EnvelopeList, capsuleRequest } from './envelopes';
import { dateCode, dayText, futureDay, stamps, settings, usInfo, usLimit, type UsPage } from '@/lib/us-info';

const stickerIcons = [Heart, Star, Flower2, Mail];
const stampNames = ['Heart', 'Star', 'Flower', 'Letter'];
function Frame({
  ctx,
  title,
  detail,
  children,
}: {
  ctx: Context;
  title: string;
  detail: string;
  children: ReactNode;
}) {
  const { m, room, seat } = ctx;
  const u = m.us!;
  return (
    <div className="usDesk">
      <div className="usQuestion">
        <div className="usMark">
          <img src={'/art/' + m.id + '.webp'} alt="" />
          <span>{u.heading}</span>
        </div>
        <h2>{title}</h2>
        <p>{detail}</p>
        {u.day && (
          <b className="usDate">
            <CalendarHeart size={18} />
            {dayText(u.day)} · 00:00 UTC
          </b>
        )}
      </div>
      <div className="usPaper">
        <div className="usBy">
          <Avatar index={room.players[seat].avatar} size={32} />
          <b>{room.players[seat].name}</b>
          <span>·</span>
          {u.setup ? 'Your choice' : 'Your turn'}
        </div>
        {children}
      </div>
    </div>
  );
}
function Setup(ctx: Context) {
  const { m, send, busy, seat, room } = ctx;
  const mode = m.us!.setup;
  const [value, set] = useState(
    mode === 'book'
      ? 'The story of ' + room.players.map((p) => p.name).join(' & ')
      : mode === 'day'
        ? dateCode(Date.now() + 30 * 86400000)
        : '',
  );
  const book = mode === 'book',
    calendar = mode === 'day';
  const other = room.players[m.turn].name;
  if (seat !== m.turn)
    return (
      <Status
        ctx={ctx}
        title={
          other +
          ' is ' +
          (book ? 'naming your book' : calendar ? 'choosing an opening date' : 'picking your memory')
        }
        detail="You’ll both write in private once it’s ready."
      />
    );
  const answer = mode === 'moment' && !value.trim() ? m.prompt : value.trim();
  return (
    <Frame
      ctx={ctx}
      title={book ? 'What shall we call your book?' : calendar ? 'When will you open it?' : m.prompt}
      detail={
        book
          ? 'Six chapters, two voices. Pick a title together to go on the cover.'
          : calendar
            ? 'You’ll each leave a message and a prediction. Both will stay sealed until midnight UTC on this date.'
            : 'Use this memory or name a moment you both remember. You’ll each write your side.'
      }
    >
      <form
        className="usForm"
        onSubmit={(e) => {
          e.preventDefault();
          if (answer && !busy) send({ type: 'usSetup', value: answer });
        }}
      >
        {calendar && (
          <div className="usChips">
            {[7, 30, 365].map((days, i) => {
              const day = dateCode(Date.now() + days * 86400000);
              return (
                <button key={days} type="button" aria-pressed={value === day} onClick={() => set(day)}>
                  {['A week', '30 days', 'A year'][i]}
                </button>
              );
            })}
          </div>
        )}
        <label>
          {book ? 'Book title' : calendar ? 'Opening date' : 'Or pick your own moment'}
          {calendar ? (
            <input
              type="date"
              min={dateCode(Date.now() + 86400000)}
              max={dateCode(Date.now() + 3652 * 86400000)}
              value={value}
              onChange={(e) => set(e.target.value)}
              required
            />
          ) : (
            <input
              value={value}
              maxLength={book ? 70 : 120}
              placeholder={book ? 'The story of us' : 'Our first rainy walk…'}
              autoComplete="off"
              onChange={(e) => set(e.target.value)}
            />
          )}
        </label>
        {calendar && (
          <small>
            Keep this browser’s Memories to reopen your capsule. You’ll need an internet connection.
          </small>
        )}
        <button className="btn purple wide" disabled={busy || !answer || (calendar && !futureDay(value))}>
          {book ? <BookHeart size={19} /> : calendar ? <CalendarHeart size={19} /> : <Feather size={19} />}
          {book
            ? 'Start our book'
            : calendar
              ? 'Set opening date'
              : value.trim()
                ? 'Use my moment'
                : 'Use this memory'}
        </button>
      </form>
    </Frame>
  );
}
function Status({ ctx, title, detail }: { ctx: Context; title: string; detail: string }) {
  return (
    <div className="usStatus" role="status">
      <img src={'/art/' + ctx.m.id + '.webp'} alt="" />
      <h2>{title}</h2>
      <p>{detail}</p>
    </div>
  );
}
function WishList(ctx: Context) {
  const { m, send, busy } = ctx;
  const [items, pick] = useState<number[]>([]);
  return (
    <Frame
      ctx={ctx}
      title={m.prompt}
      detail="Choose any that sound good. Only ideas you both pick will appear on your list."
    >
      <div className="usWishes">
        {m.options.map((item, i) => {
          const yes = items.includes(i);
          return (
            <button
              type="button"
              key={item}
              aria-pressed={yes}
              onClick={() => pick(yes ? items.filter((n) => n !== i) : items.concat(i))}
            >
              <Heart size={19} fill={yes ? 'currentColor' : 'none'} />
              {item}
            </button>
          );
        })}
      </div>
      <button
        className="btn purple wide"
        disabled={busy}
        onClick={() => send({ type: 'answer', answer: JSON.stringify(items) })}
      >
        <Check size={19} />
        {items.length ? 'Lock in my picks · ' + items.length : 'None of these'}
      </button>
    </Frame>
  );
}
const copy = {
  letters: [
    'Choose a moment for your partner, or write your own.',
    'Your letter',
    'Something to read when the time is right…',
  ],
  adore: ['Choose a stamp and tell them exactly what you love.', 'Your note', 'One thing I love about you…'],
  little: [
    'Notice something small that makes a big difference.',
    'A little thank you',
    'I notice it when you…',
  ],
  midnight: [
    'Take your time. You can skip any question for both of you.',
    'Your answer',
    'Something I’d like to share…',
  ],
  together: [
    'Set the mood for this scene, then imagine you’re side by side.',
    'Your scene',
    'If you were here…',
  ],
  firsts: [
    'Compare your first impression with how you feel today.',
    'Back then',
    'The first thing I thought…',
  ],
  future: ['Write a postcard from this moment in your future.', 'Your postcard', 'Picture us…'],
  remember: [
    'Write down a detail you can still picture. You’ll see both versions together.',
    'Your side',
    'I remember…',
  ],
  finish: [
    'Go with your first thought. You’ll see both endings together.',
    'Your ending',
    'Finish the sentence…',
  ],
  ourstory: [
    'Write a few lines for this chapter. Your partner will write the facing page.',
    'Your page',
    'This is how I remember it…',
  ],
  capsule: [
    'Write to your future selves. You’ll need this browser and an internet connection to open it later.',
    'Your message',
    'Dear future us…',
  ],
};
function Write(ctx: Context) {
  const { room, m, send, seat, busy, local } = ctx;
  const id = m.id as keyof typeof copy;
  const [detail, label, example] = copy[id];
  const [answer, type] = useState(''),
    [extra, add] = useState(''),
    [token, choose] = useState(0);
  const [sealing, wait] = useState(false),
    [problem, fail] = useState('');
  const note = id === 'letters',
    capsule = id === 'capsule',
    double = id === 'firsts' || id === 'little' || capsule;
  const chips = id === 'adore' ? stamps : id === 'together' ? settings : null;
  const ready = answer.trim() && (!(double || note) || id === 'little' || extra.trim());
  const paused = busy || sealing;
  const partner = room.players[1 - seat].name;
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready || paused) return;
    const a = answer.trim(),
      b = extra.trim();
    let payload = chips
      ? JSON.stringify([chips[token], a])
      : note
        ? JSON.stringify([b, a])
        : double
          ? JSON.stringify([a, b])
          : a;
    if (capsule) {
      wait(true);
      fail('');
      try {
        payload = await capsuleRequest(
          'seal',
          m.us!.day!,
          m.prompt + '\n\n' + a + '\n\nMy prediction · ' + b,
        );
      } catch {
        fail('Couldn’t seal your message. Check your connection and opening date, then try again.');
        return;
      } finally {
        wait(false);
      }
    }
    send({ type: 'answer', answer: payload });
  }
  return (
    <Frame ctx={ctx} title={m.prompt} detail={detail}>
      <form className="usForm" onSubmit={submit}>
        {note && (
          <>
            <div className="usChips usConditions" role="group" aria-label="Suggested occasions">
              {m.options.map((s) => (
                <button key={s} type="button" aria-pressed={extra === s} onClick={() => add(s)}>
                  {s}
                </button>
              ))}
            </div>
            <label>
              Open when…
              <input
                autoComplete="off"
                placeholder="Choose above or write an occasion"
                maxLength={90}
                value={extra}
                onChange={(e) => add(e.target.value)}
                required
              />
            </label>
          </>
        )}
        {chips && (
          <div
            className="usChips"
            role="group"
            aria-label={id === 'adore' ? 'Choose a stamp' : 'Choose a mood'}
          >
            {chips.map((chip, i) => {
              const Icon = stickerIcons[i];
              return (
                <button type="button" key={chip} onClick={() => choose(i)} aria-pressed={i === token}>
                  {id === 'adore' ? (
                    <>
                      <Icon size={17} />
                      {stampNames[i]}
                    </>
                  ) : (
                    chip
                  )}
                </button>
              );
            })}
          </div>
        )}
        <label>
          {label}
          <textarea
            rows={double || note ? 3 : id === 'ourstory' ? 7 : 5}
            value={answer}
            autoComplete="off"
            placeholder={example}
            maxLength={usLimit}
            onChange={(e) => type(e.target.value)}
            required
          />
        </label>
        {double && (
          <label>
            {capsule
              ? 'One prediction'
              : id === 'firsts'
                ? 'Now, looking back'
                : 'Return the favour (optional)'}
            <textarea
              rows={2}
              value={extra}
              placeholder={capsule ? 'I bet we’ll…' : id === 'firsts' ? 'Now I see…' : 'I’d love to…'}
              maxLength={usLimit}
              autoComplete="off"
              onChange={(e) => add(e.target.value)}
              required={id !== 'little'}
            />
          </label>
        )}
        <div className="usHelp">
          <small>
            {note
              ? local
                ? 'Both of you can open the letters on this device.'
                : 'Only ' + partner + ' receives this letter.'
              : capsule
                ? 'Sealed messages save in Memories on this browser.'
                : 'Hidden until you both finish.'}
          </small>
          <small>
            {answer.length} / {usLimit}
          </small>
        </div>
        {problem && <p role="alert">{problem}</p>}
        <button type="submit" className="btn purple wide" disabled={!ready || paused}>
          {capsule || note ? <LockKeyhole size={18} /> : <Send size={18} />}
          {sealing
            ? 'Sealing…'
            : note
              ? 'Seal for ' + partner
              : capsule
                ? 'Seal my message'
                : id === 'ourstory'
                  ? 'Add my page'
                  : id === 'finish'
                    ? 'Lock in my ending'
                    : 'Send privately'}
        </button>
        {!capsule && !note && (
          <button
            type="button"
            disabled={paused}
            className="textButton usSkip"
            onClick={() => send({ type: 'answer', answer: '' })}
          >
            Skip for both of us
          </button>
        )}
      </form>
    </Frame>
  );
}
function Reading({ page, ctx }: { page: UsPage; ctx: Context }) {
  const { m, room } = ctx;
  if (page.skipped)
    return (
      <div className="usSkipped">
        <Feather size={28} />
        <h2>We’ll leave this one here</h2>
        <p>Both answers stay private.</p>
      </div>
    );
  if (page.letters) return <EnvelopeList letters={page.letters} players={room.players} />;
  if (page.matches) return <Shared list={page.matches} finished={false} />;
  return (
    <>
      <div className="usPageHead">
        <b>{page.heading}</b>
        <h2>{page.prompt}</h2>
      </div>
      <div className="usPair">
        {page.lines?.map((line, i) => {
          const p = room.players[i];
          const first = line.split('\n')[0];
          const Icon = m.id === 'adore' ? stickerIcons[stamps.indexOf(first)] : undefined;
          return (
            <article className="usEntry" key={i}>
              <div className="usBy">
                <Avatar index={p.avatar} size={33} />
                <b>{p.name}</b>
                {Icon && <Icon size={23} />}
              </div>
              <p>{Icon ? line.slice(first.length + 1) : line}</p>
            </article>
          );
        })}
      </div>
    </>
  );
}
function Shared({ list, finished }: { list: string[]; finished: boolean }) {
  return (
    <div className="usShared">
      <h2>
        {list.length
          ? finished
            ? 'Our bucket list'
            : 'You both picked…'
          : finished
            ? 'A list for another day'
            : 'Different picks this time'}
      </h2>
      {!list.length ? (
        <p>{finished ? 'Try a new set of ideas together.' : 'Your individual choices stay private.'}</p>
      ) : (
        <ul>
          {list.map((s) => (
            <li key={s}>
              <Heart size={17} fill="currentColor" />
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
function Revealed(ctx: Context) {
  const { m, room, seat, busy, send, local } = ctx;
  const { pages, title } = m.us!;
  const game = usInfo(m.id)!;
  const last = m.round + 1 === game.rounds;
  const [index, read] = useState(0);
  const full = pages.filter((p) => !p.skipped);
  const other = room.players[1 - seat].name;
  const sealed = m.id === 'letters' || m.id === 'capsule';
  const book = m.id === 'ourstory';
  const end = m.finished;
  const collection = end && m.id !== 'bucket' && !sealed;
  const page = collection ? full[index] : pages.at(-1);
  const bundle = sealed && (last || end);
  return (
    <div className={'usReading' + (book ? ' usBook' : '')}>
      {collection && (
        <>
          <div className="usPageHead">
            <BookHeart size={30} />
            <h2>{title || game.title}</h2>
          </div>
          {full.length > 1 && (
            <div role="group" className="usTabs" aria-label="Turn the pages">
              {full.map((p, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => read(i)}
                  aria-pressed={i === index}
                  aria-label={game.unit + ' ' + (i + 1) + ' · ' + p.heading}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {sealed && (
        <div className="usPageHead">
          <Mail size={30} />
          <h2>
            {m.id === 'capsule'
              ? 'Your time capsule is sealed'
              : bundle
                ? 'Your letters are ready'
                : 'Letters exchanged'}
          </h2>
          <p>
            {bundle
              ? 'Look for the saved bookmark below. Reopen from Memories in this browser.'
              : 'Your collection saves after the third exchange. You can also save this letter now.'}{' '}
            {m.id === 'letters' &&
              (local
                ? 'Pass the device to the person named on each envelope.'
                : 'Open each letter when the moment feels right.')}
          </p>
          {m.id === 'capsule' && <strong>{m.prompt}</strong>}
        </div>
      )}
      {bundle ? (
        <EnvelopeList players={room.players} letters={pages.flatMap((p) => p.letters ?? [])} />
      ) : end && m.id === 'bucket' ? (
        <Shared list={pages.flatMap((p) => p.matches ?? [])} finished />
      ) : page ? (
        <Reading page={page} ctx={ctx} />
      ) : (
        <p>You skipped every prompt. Try a different set when you’re ready.</p>
      )}
      {!end && (
        <div className="usNext">
          {m.ready === seat ? (
            <p role="status">Waiting for {other} to continue…</p>
          ) : (
            <>
              {m.ready === 1 - seat && <p role="status">{other} is ready.</p>}
              <button
                type="button"
                className="btn purple"
                disabled={busy}
                onClick={() => send({ type: 'next' })}
              >
                <Bookmark size={18} />
                {last
                  ? book
                    ? 'Read our book'
                    : m.id === 'bucket'
                      ? 'See our bucket list'
                      : sealed
                        ? 'Finish together'
                        : 'Revisit our answers'
                  : book
                    ? 'Next chapter'
                    : m.id === 'letters'
                      ? 'Write another letter'
                      : m.id === 'bucket'
                        ? 'More ideas'
                        : m.id === 'future'
                          ? 'Travel ahead'
                          : 'Next prompt'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
export function UsGame(ctx: Context) {
  const { m, seat, room } = ctx;
  if (m.finished || m.revealed) return <Revealed {...ctx} />;
  if (m.us?.setup) return <Setup {...ctx} />;
  if (m.answers[seat] !== null)
    return (
      <Status
        ctx={ctx}
        title={m.id === 'capsule' || m.id === 'letters' ? 'Signed and sealed' : 'Your part is ready'}
        detail={'Waiting for ' + room.players[1 - seat].name + '. Take your time.'}
      />
    );
  return m.id === 'bucket' ? <WishList {...ctx} /> : <Write {...ctx} />;
}
