'use client';
import { brandFilePrefix } from '@/lib/brand';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Check, Download, Eraser, Trash2, Undo2 } from 'lucide-react';
import { Modal, PixelStars } from './bits';
import { Locked, NextStep, Turn } from './expanded';
import type { Context } from './play';

const colours = [
  ['Eraser', '#ffffff'],
  ['Ink', '#302340'],
  ['Raspberry', '#ed3667'],
  ['Bubblegum', '#ff86b4'],
  ['Tangerine', '#fd8b3a'],
  ['Lemon', '#ffd640'],
  ['Grass', '#7fcb51'],
  ['Mint', '#25caa8'],
  ['Sky', '#65ccfb'],
  ['Bluebell', '#5362dc'],
  ['Lilac', '#ad75ec'],
  ['White', '#ffffff'],
];
const code = '0123456789AB';
const blank = '0'.repeat(96);
const background = '#eee9ff';
type Stroke = { id: number; from: number; ink: string; before: string };

function PixelEditor(ctx: Context) {
  const { m, seat, busy, send } = ctx;
  const top = m.turn === seat;
  const [ink, select] = useState('1');
  const [picture, show] = useState(blank);
  const [cursor, focus] = useState(0);
  const [undo, save] = useState<string[]>([]);
  const live = useRef(blank);
  const drawing = useRef<Stroke | null>(null);

  function update(next: string) {
    live.current = next;
    show(next);
  }
  function remember(before: string) {
    if (before !== live.current) save((past) => [...past.slice(-99), before]);
  }
  function cellAt(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * 12);
    const y = Math.floor(((e.clientY - box.top) / box.height) * 8);
    return x < 0 || x > 11 || y < 0 || y > 7 ? -1 : y * 12 + x;
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const stroke = drawing.current;
    if (!stroke || e.pointerId !== stroke.id) return;
    const at = cellAt(e);
    if (at < 0) {
      stroke.from = -1;
      return;
    }
    const from = stroke.from < 0 ? at : stroke.from;
    const x = from % 12,
      y = Math.floor(from / 12);
    const dx = (at % 12) - x,
      dy = Math.floor(at / 12) - y;
    const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
    const pixels = [...live.current];
    for (let i = 0; i <= steps; i++) {
      pixels[Math.round(y + (dy * i) / steps) * 12 + Math.round(x + (dx * i) / steps)] = stroke.ink;
    }
    stroke.from = at;
    update(pixels.join(''));
    focus(at);
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (busy || !e.isPrimary || e.button !== 0 || drawing.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = { id: e.pointerId, from: -1, ink, before: live.current };
    move(e);
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    if (drawing.current?.id !== e.pointerId) return;
    remember(drawing.current.before);
    drawing.current = null;
  }
  function keyboard(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = {
      ArrowLeft: i - 1,
      ArrowRight: i + 1,
      ArrowUp: i - 12,
      ArrowDown: i + 12,
      Home: i - (i % 12),
      End: i - (i % 12) + 11,
    }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    if (
      n < 0 ||
      n >= 96 ||
      (e.key === 'ArrowRight' && i % 12 === 11) ||
      (e.key === 'ArrowLeft' && i % 12 === 0)
    )
      return;
    focus(n);
    (e.currentTarget.parentElement?.children[n] as HTMLButtonElement)?.focus();
  }
  function single(i: number) {
    const before = live.current;
    update(before.slice(0, i) + ink + before.slice(i + 1));
    remember(before);
  }
  return (
    <div className="palEditor">
      <Turn ctx={ctx}>{top ? 'Draw the top half' : 'Draw the bottom half'}</Turn>
      <h2>{m.options[seat]}</h2>
      <p className="palHint">Join the two halves at the four pink marks.</p>
      <div
        className={'palCanvas ' + (top ? 'palTop' : 'palBase')}
        role="group"
        aria-label="Pixel canvas, 12 columns and 8 rows. Use arrow keys to move and Space to paint."
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        {[...picture].map((v, i) => {
          const join = (top ? i >= 84 : i < 12) && i % 12 >= 4 && i % 12 <= 7;
          return (
            <button
              key={i}
              type="button"
              tabIndex={cursor === i ? 0 : -1}
              disabled={busy}
              aria-label={
                'Row ' +
                (1 + Math.floor(i / 12)) +
                ', column ' +
                (1 + (i % 12)) +
                ', ' +
                (v === '0' ? 'blank' : colours[code.indexOf(v)][0]) +
                (join ? ', joining edge' : '')
              }
              className={join ? 'palJoin' : ''}
              style={{ backgroundColor: v === '0' ? background : colours[code.indexOf(v)][1] }}
              onClick={(e) => {
                if (e.detail === 0) single(i);
              }}
              onFocus={() => focus(i)}
              onKeyDown={(e) => keyboard(e, i)}
            />
          );
        })}
      </div>
      <div className="palPaints" role="group" aria-label="Paint colours">
        {colours.map(([label, colour], i) => (
          <button
            type="button"
            key={label}
            title={label}
            aria-label={label}
            aria-pressed={ink === code[i]}
            onClick={() => select(code[i])}
            style={{ backgroundColor: colour }}
          >
            {!i ? (
              <Eraser size={18} />
            ) : (
              ink === code[i] && (
                <Check size={17} color={[1, 2, 9, 10].includes(i) ? 'white' : '#302340'} />
              )
            )}
          </button>
        ))}
      </div>
      <div className="palActions">
        <button
          className="textButton"
          disabled={!undo.length || busy}
          onClick={() => {
            update(undo.at(-1)!);
            save(undo.slice(0, -1));
          }}
        >
          <Undo2 size={17} />
          Undo
        </button>
        <button
          className="textButton"
          disabled={picture === blank || busy}
          onClick={() => {
            update(blank);
            remember(picture);
          }}
        >
          <Trash2 size={17} />
          Clear
        </button>
        <button
          className="btn purple"
          disabled={picture === blank || busy}
          onClick={() => send({ type: 'answer', answer: picture })}
        >
          <Check size={18} />
          Lock in
        </button>
      </div>
    </div>
  );
}

function renderPNG(picture: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 14 * 64;
  canvas.height = 18 * 64;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = background;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  [...picture].forEach((p, i) => {
    if (p === '0') return;
    pen.fillStyle = colours[code.indexOf(p)][1];
    pen.fillRect((1 + (i % 12)) * 64, (1 + Math.floor(i / 12)) * 64, 64, 64);
  });
  return canvas.toDataURL('image/png');
}

function Artwork({ picture, number }: { picture: string; number: number }) {
  const [image, preview] = useState('');
  return (
    <div className="palArt">
      <svg
        viewBox="-1 -1 14 18"
        role="img"
        aria-label={'Your pixel pal, round ' + number}
        shapeRendering="crispEdges"
      >
        {[...picture].map((p, i) =>
          p === '0' ? null : (
            <rect
              key={i}
              x={i % 12}
              y={Math.floor(i / 12)}
              width="1"
              height="1"
              fill={colours[code.indexOf(p)][1]}
            />
          ),
        )}
      </svg>
      <button
        className="textButton"
        aria-label={'Save pixel pal ' + number + ' as PNG'}
        onClick={() => preview(renderPNG(picture))}
      >
        <Download size={17} />
        Save PNG
      </button>
      {image && (
        <Modal title="Save your pixel pal" extra="pixelDownload" close={() => preview('')}>
          <h2>Your pixel pal</h2>
          <img alt={'Pixel pal ' + number + ' in PNG format'} src={image} width={896} height={1152} />
          <a className="btn purple" href={image} download={brandFilePrefix + 'Pixel-Pal-' + number + '.png'}>
            <Download size={17} />
            Download PNG
          </a>
          <p>On a phone, you can also press and hold the picture to save it.</p>
        </Modal>
      )}
    </div>
  );
}

export function PixelPals(ctx: Context) {
  const { m, seat, room } = ctx;
  if (m.finished)
    return (
      <div className="palAlbum">
        <h2>
          Our pixel pals
          <PixelStars />
        </h2>
        <p>Save your creations before you play again.</p>
        <div className="palGallery">
          {m.history.map((picture, i) => (
            <Artwork picture={picture} key={i} number={i + 1} />
          ))}
        </div>
      </div>
    );
  if (m.revealed)
    return (
      <div className="palReveal">
        <h2 role="status">
          Meet your pixel pal!
          <PixelStars />
        </h2>
        <Artwork picture={m.history.at(-1)!} number={m.round + 1} />
        <div className="palCredits">
          {[m.turn, 1 - m.turn].map((i, k) => (
            <p key={i}>
              <b>{room.players[i].name}</b> · {k ? 'Bottom' : 'Top'}
              <strong>{m.options[i]}</strong>
            </p>
          ))}
        </div>
        <NextStep {...ctx} />
      </div>
    );
  if (m.answers[seat] !== null)
    return <Locked ctx={ctx}>Waiting for {room.players[1 - seat].name} to finish drawing…</Locked>;
  return <PixelEditor key={m.key + '-' + m.round + '-' + seat} {...ctx} />;
}
