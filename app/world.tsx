'use client';
import { useRef, useState } from 'react';
import { Earth, Lightbulb, MapPin, Minus, Plus, Scan, Trophy, Check, ZoomIn } from 'lucide-react';
import type { Pin } from '@/lib/world';
import type { Context } from './play';
import { NextStep } from './expanded';
import { Avatar, Modal } from './bits';

export function WorldScore({ m }: Context) {
  return (
    <span className="headMini">
      <MapPin size={16} />
      {m.points.join(' – ')}
    </span>
  );
}

const within = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
const project = ({ lon, lat }: Pin) => ({ x: (lon + 180) / 360, y: (84 - lat) / 144 });
const inverse = (x: number, y: number): Pin => ({
  lon: within(x * 360 - 180, -180, 180),
  lat: within(84 - y * 144, -60, 84),
});
const formatPin = (p: Pin) =>
  Math.abs(p.lat).toFixed(1) +
  '°' +
  (p.lat >= 0 ? 'N' : 'S') +
  ' · ' +
  Math.abs(p.lon).toFixed(1) +
  '°' +
  (p.lon >= 0 ? 'E' : 'W');

function Atlas({
  pick,
  place,
  pins,
  goal,
}: {
  pick: Pin | null;
  place?: (p: Pin) => void;
  pins: (Pin | null)[];
  goal?: Pin;
}) {
  const [z, zoom] = useState(1),
    [centre, focus] = useState({ x: 0.5, y: 0.5 });
  const pan = useRef<{ x: number; y: number; pointer: number; start: typeof centre; moved: boolean } | null>(
    null,
  );
  const clamp = (v: number, k = z) => within(v, 0.5 / k, 1 - 0.5 / k);
  const scale = (k: number) => {
    const p = pick ?? goal;
    const c = p && k > z ? project(p) : centre;
    zoom(k);
    focus({ x: clamp(c.x, k), y: clamp(c.y, k) });
  };
  const marker = (p: Pin | null, color: string, key: string) => {
    if (!p) return null;
    const { x, y } = project(p);
    const top = 0.5 + (y - centre.y) * z;
    // Fan out close guesses from their exact coordinates, keeping the two
    // numbers visible when both players pick the landmark or the same city.
    const near = (other?: Pin | null) => {
      if (!other) return false;
      const q = project(other);
      return Math.abs(q.x - x) * z < 0.08 && Math.abs(q.y - y) * z < 0.16;
    };
    const i = Number(key) - 1;
    const other = pins[1 - i];
    let angle = 0;
    if (goal && (i === 0 || i === 1) && (near(other) || near(goal))) {
      const neighbour = near(other) ? other! : goal;
      angle = p.lon < neighbour.lon || (p.lon === neighbour.lon && i === 0) ? -72 : 72;
    }
    if (top < 0.2) angle = 180 - angle;
    return (
      <span
        key={key}
        className={'ltMarker ' + color}
        style={{
          left: (0.5 + (x - centre.x) * z) * 100 + '%',
          top: top * 100 + '%',
          transform: 'translate(-50%, -91%) rotate(' + angle + 'deg)',
        }}
      >
        <MapPin fill="currentColor" stroke="#fff" size={32} strokeWidth={1.7} />
        <b style={{ transform: 'rotate(' + -angle + 'deg)' }}>{key}</b>
      </span>
    );
  };
  return (
    <div className="ltAtlas">
      <button
        type="button"
        className={'ltOcean' + (z > 1 ? ' ltCanPan' : '')}
        aria-label={
          place
            ? 'World map. Tap to drop a pin. Use arrow keys to adjust.'
            : goal
              ? 'World map showing both guesses and the destination. Zoom in to compare.'
              : 'World map showing your locked pin.'
        }
        onPointerDown={(e) => {
          if (pan.current || e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pan.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId, start: centre, moved: false };
        }}
        onPointerMove={(e) => {
          const d = pan.current;
          if (!d || d.pointer !== e.pointerId || z === 1) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          if (Math.hypot(dx, dy) > 6) d.moved = true;
          if (d.moved)
            focus({
              x: clamp(d.start.x - dx / e.currentTarget.clientWidth / z),
              y: clamp(d.start.y - dy / e.currentTarget.clientHeight / z),
            });
        }}
        onPointerUp={(e) => {
          const d = pan.current;
          if (!d || d.pointer !== e.pointerId) return;
          pan.current = null;
          if (d.moved || !place) return;
          const r = e.currentTarget.getBoundingClientRect();
          place(
            inverse(
              centre.x + ((e.clientX - r.left) / r.width - 0.5) / z,
              centre.y + ((e.clientY - r.top) / r.height - 0.5) / z,
            ),
          );
        }}
        onLostPointerCapture={(e) => {
          if (pan.current?.pointer === e.pointerId) pan.current = null;
        }}
        onClick={(e) => {
          if (e.detail === 0) place?.(inverse(centre.x, centre.y));
        }}
        onKeyDown={(e) => {
          if (!e.key.startsWith('Arrow')) return;
          e.preventDefault();
          const p = pick && place ? project(pick) : centre;
          const x = within(
            p.x + (Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) / (64 * z),
            0,
            1,
          );
          const y = within(
            p.y + (Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')) / (32 * z),
            0,
            1,
          );
          focus({ x: clamp(x), y: clamp(y) });
          place?.(inverse(x, y));
        }}
      >
        <img
          alt=""
          src="/travel/atlas.svg"
          draggable={false}
          style={{
            width: z * 100 + '%',
            height: z * 100 + '%',
            left: (0.5 - centre.x * z) * 100 + '%',
            top: (0.5 - centre.y * z) * 100 + '%',
          }}
        />
        {pins.map((p, i) => marker(p, 'ltPin' + i, String(i + 1)))}
        {marker(pick, 'ltPick', '')}
        {goal && marker(goal, 'ltGoal', '★')}
      </button>
      <div className="ltTools">
        <span aria-live="polite">
          {pick
            ? formatPin(pick)
            : goal
              ? '★ Destination'
              : z === 1
                ? 'Tap to place a pin'
                : 'Drag to move the map'}
        </span>
        <button disabled={z === 1} aria-label="Show whole map" onClick={() => scale(1)}>
          <Scan size={19} />
        </button>
        <button disabled={z === 1} aria-label="Zoom out" onClick={() => scale(z / 2)}>
          <Minus size={19} />
        </button>
        <b>{z}×</b>
        <button disabled={z === 16} aria-label="Zoom in" onClick={() => scale(z * 2)}>
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
}
export function WorldGame(ctx: Context) {
  const { m, room, seat, local, busy, send } = ctx;
  const s = m.world!,
    stop = s.log[m.round],
    own = s.pins[seat];
  const [pin, pick] = useState<Pin | null>(null),
    [hint, open] = useState(false),
    [show, preview] = useState(false);
  const src = '/travel/' + s.image + '.webp';
  if (m.finished)
    return (
      <div className="ltFinal">
        <Trophy color="#bb6507" fill="#ffca33" size={38} />
        <h2>{m.winner < 0 ? 'A perfect tie!' : room.players[m.winner].name + ' wins!'}</h2>
        <p>
          Our trip · {s.log.length} destinations · {m.points.join(' – ')} points
        </p>
        <div>
          {s.log.map((t) => (
            <article key={t.image}>
              <img alt="" src={'/travel/' + t.image + '.webp'} />
              <b>{t.name}</b>
              <span>{t.scores.join(' – ')} pts</span>
            </article>
          ))}
        </div>
      </div>
    );
  return (
    <div className={'ltGame' + (stop ? ' ltRevealed' : '')}>
      <div className="ltPhoto">
        <button aria-label="Enlarge postcard" onClick={() => preview(true)}>
          <img src={src} alt={s.scene} draggable={false} />
          <span>
            <ZoomIn size={20} />
          </span>
        </button>
        {stop ? (
          <p className="ltDate">{stop.date}</p>
        ) : (
          <button className="ltHint" aria-expanded={hint} onClick={() => open(!hint)}>
            <Lightbulb size={18} />
            {hint ? s.hint : 'Show a clue'}
          </button>
        )}
      </div>
      <section className="ltColumn">
        {stop ? (
          <h2>{stop.name}</h2>
        ) : (
          <div className="ltPrompt">
            <span>
              <Avatar index={room.players[seat].avatar} size={30} />
              {local ? room.players[seat].name : 'Your guess'}
            </span>
            <h2>Where are we?</h2>
          </div>
        )}
        <Atlas
          key={stop ? 'reveal' : 'pick'}
          pick={stop ? null : (own ?? pin)}
          place={own || stop ? undefined : pick}
          pins={stop ? s.pins : []}
          goal={stop?.goal}
        />
        {stop ? (
          <>
            <div className="ltGuesses">
              {room.players.map((p, i) => (
                <div key={i}>
                  <b className={'ltPin' + i}>{i + 1}</b>
                  <span>{p.name}</span>
                  <small>{stop.distances[i].toLocaleString('en-GB')} km away</small>
                  <strong>+{stop.scores[i]}</strong>
                </div>
              ))}
            </div>
            <NextStep {...ctx} />
          </>
        ) : own ? (
          <div className="ltLocked" role="status">
            <Check size={20} />
            Pin saved. Waiting for {room.players[1 - seat].name}…
          </div>
        ) : (
          <button
            className="btn purple"
            disabled={!pin || busy}
            onClick={() => {
              if (pin) send({ type: 'world', round: m.round, pin });
            }}
          >
            <Earth size={19} />
            Lock in pin
          </button>
        )}
      </section>
      {show && (
        <Modal title="Postcard" close={() => preview(false)} extra="ltZoom">
          <img src={src} alt={s.scene} />
          <button className="btn purple wide" onClick={() => preview(false)}>
            Back to map
          </button>
        </Modal>
      )}
    </div>
  );
}
