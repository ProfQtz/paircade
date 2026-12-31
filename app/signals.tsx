'use client';
import {
  Heart,
  Sun,
  Moon,
  Star,
  Zap,
  PawPrint,
  Fish,
  Leaf,
  Cloud,
  Lightbulb,
  Undo2,
  LockKeyhole,
  Radio,
  Orbit,
  BookOpen,
  Rocket,
  Send,
  RotateCcw,
} from 'lucide-react';
import { avatarColours } from './bits';
import { NextStep } from './expanded';
import type { Context } from './play';
import { signalNames, flights, type SignalsMove } from '@/lib/signals';

const glyphs = [Sun, Heart, Zap, Moon, PawPrint, Leaf, Fish, Star, Cloud];
const glow = [
  '#ffc14f',
  '#ff7ba6',
  '#ff9c3a',
  '#bd9aff',
  '#ff94bb',
  '#68ddb7',
  '#70d8ff',
  '#ffdc51',
  '#b0cfff',
];
function Glyph({ id, size = 26 }: { id: number; size?: number }) {
  const Icon = glyphs[id];
  return <Icon size={size} color="#322450" fill={glow[id]} aria-hidden="true" />;
}
export function SignalsScore({ m }: Context) {
  return (
    <span className="headMini">
      <Star size={17} color="#a3640b" fill="#ffdc51" />
      {m.score} / 30
    </span>
  );
}
function Astronaut({ avatar }: { avatar: number }) {
  const [, fur, rim, blush] = avatarColours[avatar];
  return (
    <g stroke="#28214d" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <rect x="-19" y="18" width="38" height="35" rx="14" fill="#e8efff" />
      <ellipse cx="-21" cy="33" rx="7" ry="10" transform="rotate(29 -21 33)" fill="#f7fcff" />
      <ellipse cx="22" cy="31" rx="7" ry="11" transform="rotate(57 22 31)" fill="#f7fcff" />
      <path d="M-5 37q-5-8 5-5 10-3 5 5l-5 4z" fill="#ff7b98" strokeWidth="1.7" />
      <path d="M-23-14v-18" />
      <circle cx="-23" cy="-32" r="4.5" fill="#ffe482" />
      <circle r="30" fill="#e3f8ff" />
      <rect x="-33" y="-5" width="9" height="17" rx="4" fill="#bb95f5" />
      <circle r="25" fill="#6655ab" />
      <g stroke={rim} strokeWidth="2.2">
        <path d="M-17-1l1-15 10 7q6-2 12 0l10-7 1 15c9 27-43 27-34 0z" fill={fur} />
        <path stroke={blush} d="M-13 7h3M10 7h3" strokeWidth="3" />
        <path stroke={avatar === 0 ? '#fffad4' : rim} fill="none" d="M-7 2v2M7 2v2M-3 8q1 2 3 0 2 2 3 0" />
      </g>
      <path d="M-15-12q7-10 18-8" stroke="#fff" opacity=".65" strokeWidth="4" fill="none" />
    </g>
  );
}
function WindowArt({ m, room }: Context) {
  const hue = (m.round * 32 + 12) % 360;
  return (
    <svg className="sigWindow" viewBox="0 0 412 96" aria-hidden="true">
      <defs>
        <linearGradient id="sigSky" x2="0" y2="1">
          <stop stopColor="#201950" />
          <stop offset=".78" stopColor="#654da4" />
          <stop offset="1" stopColor="#bf79c4" />
        </linearGradient>
        <radialGradient id="sigAura">
          <stop stopColor="#ffdab0" stopOpacity=".59" />
          <stop offset="1" stopColor="#ffdab0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 0H412V96H0Z" fill="url(#sigSky)" />
      {Array.from({ length: 32 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 173 + 8) % 411}
          cy={(i * 41 + 4) % 87}
          r={i % 2 ? 1 : 1.6}
          fill={i % 3 ? '#eeeaff' : '#8cecff'}
        />
      ))}
      {[18, 115, 155, 252, 303, 390].map((x, i) => (
        <path
          key={i}
          transform={'translate(' + x + ' ' + (24 + ((i * 33) % 49)) + ')'}
          d="M0-7 2-2 6 0 2 2 0 7 -2 2 -6 0 -2-2Z"
          fill={i % 2 ? '#ffda87' : '#fff'}
        />
      ))}
      <ellipse cx="206" cy="48" rx="80" ry="62" fill="url(#sigAura)" />
      <g className="sigOrb">
        <g transform={'translate(206 45) rotate(' + (m.round % 2 ? 19 : -17) + ')'}>
          {m.round === 9 ? (
            <path
              d="M0 31 C-17 19-41 1-31-17Q-18-36 0-19Q19-36 31-17C41 1 17 19 0 31Z"
              fill="#ff749b"
              stroke="#ffdae0"
              strokeWidth="3"
            />
          ) : (
            <>
              <circle r="29" fill={'hsl(' + hue + ' 90% 76%)'} stroke="#ffe3cc" strokeWidth="2.5" />
              <path
                d="M-22-16q22 11 45 2M-26-6Q0 5 26 0M-18 17q14 5 34 2"
                fill="none"
                stroke="#764084"
                opacity=".3"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M-15-17q6-5 13-5"
                strokeWidth="4"
                stroke="#fff"
                opacity=".7"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}
          <path
            d="M-30-7C-99 9 87 22 30-7"
            fill="none"
            stroke="#ffe88c"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </g>
      <path d="M-5 94Q20 61 74 81T180 96M420 86Q397 67 338 82T214 96" fill="#8d85d0" />
      {room.players.map((player, i) => (
        <g transform={i ? 'translate(349 46) scale(-1 1) rotate(9)' : 'translate(63 46) rotate(9)'} key={i}>
          <Astronaut avatar={player.avatar} />
        </g>
      ))}
      <path d="M0 92Q115 76 206 90Q298 76 412 92V99H0Z" fill="#31245c" />
    </svg>
  );
}

function Sequence({ m }: Context) {
  const { picks, count, hints } = m.signals!;
  return (
    <ol className="sigSequence" aria-label="Current signal">
      {Array.from({ length: count }, (_, i) => (
        <li
          key={i}
          className={i < hints ? 'sigFixed' : ''}
          aria-label={
            picks[i] === undefined
              ? 'Empty slot ' + (i + 1)
              : signalNames[picks[i]] + (i < hints ? ', locked' : '')
          }
        >
          {picks[i] === undefined ? i + 1 : <Glyph id={picks[i]} size={24} />}
          {i < hints && <LockKeyhole size={12} />}
        </li>
      ))}
    </ol>
  );
}

export function SignalsGame(ctx: Context) {
  const { room, m, seat, local, busy, send } = ctx,
    s = m.signals!,
    mission = flights[m.round];
  const reader = seat === s.reader,
    briefing = m.turn === s.reader,
    other = room.players[1 - seat].name;
  const go = (action: SignalsMove['action'], symbol?: number) =>
    send({ type: 'signals', action, round: m.round, step: s.step, symbol });
  const complete = s.picks.length === s.count;
  const stars = Math.max(1, 3 - s.hints - s.misses);
  if (m.finished)
    return (
      <div className="sigStage sigFinal" role="status">
        <WindowArt {...ctx} />
        <h2>Picnic in the stars</h2>
        <p>
          You flew {s.log.filter((e) => e.stars).length} of 10 missions without autopilot and earned {m.score}{' '}
          stars.
        </p>
        <ol className="sigLog">
          {s.log.map((e, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              <div>
                <b>{e.title}</b>
                <small>{room.players[e.reader].name} read the manual</small>
              </div>
              <strong>
                {e.stars} <Star size={15} fill="#ffda65" color="#9e6a13" />
              </strong>
            </li>
          ))}
        </ol>
      </div>
    );
  if (m.revealed) {
    const win = s.log[m.round];
    return (
      <div className="sigStage">
        <WindowArt {...ctx} />
        <h2 role="status">{m.correct ? 'Signal received!' : 'Autopilot engaged'}</h2>
        <strong className="sigAward">
          <Star size={18} fill="#ffda65" color="#9e6a13" />
          {win.stars} {win.stars === 1 ? 'star' : 'stars'} together
        </strong>
        <Sequence {...ctx} />
        <p>{mission.line}</p>
        <aside className="sigAsk">
          <Heart size={18} color="#ce437e" fill="#ffafcb" />
          {mission.ask}
        </aside>
        <NextStep {...ctx} />
      </div>
    );
  }
  return (
    <div className="sigStage">
      {reader && <WindowArt {...ctx} />}
      <div className="sigRoles">
        <span>
          {reader ? <BookOpen size={17} /> : <Rocket size={17} />}
          {room.players[seat].name} · {reader ? 'Reader' : 'Pilot'}
        </span>
        <b>
          <Star size={15} fill="#ffda65" color="#9e6a13" />
          {stars} left
        </b>
      </div>
      <h2>{mission.title}</h2>
      <p className="sigRule">{mission.rule}</p>
      {reader ? (
        <>
          <div className="sigManual">
            <h3>
              <Radio size={18} />
              Flight manual
            </h3>
            {s.manual.map(({ label, icons }, i) => (
              <div className={'sigReadout' + (icons.length <= 2 ? ' sigShort' : '')} key={i}>
                <strong>{label}</strong>
                {icons.length > 0 && (
                  <div>
                    {icons.map((id) => (
                      <span key={id}>
                        <Glyph id={id} />
                        {signalNames[id]}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          {briefing ? (
            <>
              <p className="sigCaption">
                {local
                  ? 'Describe the manual to ' + other + '. Keep your screen hidden, then pass the controls.'
                  : 'Tell ' +
                    other +
                    ' the instructions on your call or in room chat. Only you see the manual.'}
              </p>
              <button type="button" disabled={busy} className="btn purple" onClick={() => go('brief')}>
                <Rocket size={18} />
                {local ? 'Pass to pilot' : 'Unlock pilot panel'}
              </button>
            </>
          ) : (
            <>
              <p className="sigCaption" role="status">
                {other} is piloting. Keep talking them through it.
              </p>
              <Sequence {...ctx} />
              {s.wrong && <p className="sigWrong">Signal missed. Check the instructions together.</p>}
            </>
          )}
        </>
      ) : (
        <>
          <div className="sigDeck">
            <div className="sigLights">
              <Radio size={17} />
              <span>{briefing ? 'Panel locked' : 'Flight controls'}</span>
              <i />
              <i />
              <i />
            </div>
            <div className="sigGrid" role="group" aria-label="Pilot controls">
              {s.panel.map((icon, i) => {
                const index = s.picks.indexOf(icon);
                return (
                  <button
                    key={icon}
                    disabled={busy || briefing || index >= 0 || complete}
                    onClick={() => go('pick', icon)}
                    style={{ backgroundColor: glow[icon] }}
                    aria-label={
                      signalNames[icon] +
                      ', row ' +
                      (Math.floor(i / 3) + 1) +
                      ', column ' +
                      ((i % 3) + 1) +
                      (s.power.length ? ', power ' + s.power[i] : '') +
                      (index >= 0 ? ', chosen ' + (index + 1) : '')
                    }
                    aria-pressed={index >= 0}
                  >
                    <Glyph id={icon} />
                    {signalNames[icon]}
                    {s.power.length > 0 && <b>{s.power[i]}</b>}
                    {index >= 0 && <em>{index + 1}</em>}
                  </button>
                );
              })}
            </div>
            <Sequence {...ctx} />
          </div>
          {briefing ? (
            <p className="sigCaption" role="status">
              Listen to {other}. They’ll unlock the panel after the briefing.
            </p>
          ) : (
            <>
              {s.wrong && (
                <p className="sigWrong" role="alert">
                  Missed signal. Check the order and try again.
                </p>
              )}
              {!s.wrong && s.hints > 0 && (
                <p className="sigCaption" role="status">
                  First {s.hints === 1 ? 'symbol is' : 'two symbols are'} locked in correctly.
                </p>
              )}
              <div className="sigActions">
                <button
                  className="btn pale"
                  onClick={() => go('undo')}
                  disabled={busy || s.picks.length <= s.hints}
                >
                  <Undo2 size={16} />
                  Undo
                </button>
                <button className="btn purple" onClick={() => go('check')} disabled={busy || !complete}>
                  <Send size={16} />
                  Send signal
                </button>
              </div>
              <div className="sigTools">
                {local && (
                  <button className="textButton" onClick={() => go('repeat')} disabled={busy}>
                    <RotateCcw size={15} />
                    Ask reader
                  </button>
                )}
                {s.hints < 2 ? (
                  <button className="textButton" onClick={() => go('hint')} disabled={busy}>
                    <Lightbulb size={16} />
                    {s.picks.length > s.hints ? 'Restart + hint' : 'Hint'}
                    {stars > 1 ? ' (−1)' : ''}
                  </button>
                ) : (
                  <button className="textButton" onClick={() => go('solve')} disabled={busy}>
                    <Orbit size={16} />
                    Autopilot (0)
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
