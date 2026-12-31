'use client';
import { useState } from 'react';
import { Check, ChevronDown, LockKeyhole, Trophy, Zap } from 'lucide-react';
import {
  clearings,
  clashAward,
  clashPower,
  critters,
  glens,
  glenOf,
  turnInGlen,
  turnsPerGlen,
} from '@/lib/clash';
import type { Context } from './play';
import { NextStep } from './expanded';

const fur = ['#ff8d42', '#fff5e6', '#c48655', '#ae94e5', '#b9825a', '#8ae275', '#c7bbef', '#ffc15f'];
const tint = ['#ffe8d0', '#ffe3ed', '#ffedd1', '#ede3ff', '#d6f6ff', '#e1fad4', '#e4e9ff', '#fff1bb'];
const sky = ['#abedff', '#ffdf90', '#c2d4ff', '#ffbcae', '#cbedff', '#958be1'];

function Berry() {
  return (
    <svg
      className="critBerry"
      aria-hidden="true"
      viewBox="0 0 24 24"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path fill="#fa4377" stroke="#95154b" d="M12 21Q4 22 3 14Q2 6 12 6Q22 6 21 14Q20 22 12 21Z" />
      <path d="M13 7Q19 7 20 1Q12 0 13 7ZM12 7L9 2" fill="#66de73" stroke="#176143" />
      <path d="M7 13Q7 10 10 10" stroke="#fff" fill="none" strokeWidth="2" />
    </svg>
  );
}

function Critter({ card: c }: { card: number }) {
  const edge = '#3a2541',
    skin = fur[c];
  return (
    <svg
      className="critAnimal"
      aria-hidden="true"
      viewBox="0 0 88 78"
      stroke={edge}
      strokeWidth="3.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="44" cy="70" rx="31" ry="5" fill={edge} opacity=".12" stroke="none" />
      {[false, true].map((mirror) => (
        <g key={Number(mirror)} transform={mirror ? 'translate(88 0) scale(-1 1)' : undefined}>
          {c === 1 ? (
            <>
              <path d="M23 35C4 -1 27 -11 35 29" fill={skin} />
              <path d="M26 25L21 12" stroke="#ff9baa" strokeWidth="5" />
            </>
          ) : c === 5 ? (
            <circle cx="24" cy="25" r="15" fill={skin} />
          ) : [2, 4, 6].includes(c) ? (
            <>
              <circle cx="20" cy="24" r={c === 6 ? 16 : c === 2 ? 13 : 10} fill={skin} />
              <circle cx="20" cy="24" r={c === 6 ? 10 : 6} fill="#f48e9f" stroke="none" />
            </>
          ) : (
            <>
              <path d="M13 39L11 8Q12 4 16 6L38 22" fill={skin} />
              <path d="M18 29L17 14L31 24" fill={c === 0 ? '#825054' : '#f78f9d'} stroke="none" />
            </>
          )}
        </g>
      ))}
      <path d="M12 45C12 26 26 18 44 18C62 18 76 26 76 45Q81 69 44 69Q7 69 12 45Z" fill={skin} />
      {c === 0 && (
        <path d="M14 46Q30 43 44 53Q58 43 74 46Q77 67 44 67Q11 67 14 46" fill="#fff4de" stroke="none" />
      )}
      {c === 5 && <path d="M16 29Q24 13 37 26L51 26Q63 13 72 29L67 37H21Z" fill={skin} stroke="none" />}
      {c === 7 && <path d="M35 22L37 29M44 21V31M53 22L51 29" stroke="#bf6635" strokeWidth="5" />}
      {[2, 4, 6].includes(c) && <ellipse cx="44" cy="53" rx="14" ry="10" fill="#fff3dc" stroke="none" />}
      {[false, true].map((mirror) => (
        <g key={Number(mirror)} transform={mirror ? 'translate(88 0) scale(-1 1)' : undefined}>
          {c === 3 && <circle cx="28" cy="40" r="15" fill="#fff3e5" stroke="#694d92" strokeWidth="2" />}
          {c === 5 && <circle cx="24" cy="29" r="9" fill="#fff" stroke="none" />}
          <ellipse cx="23" cy={c === 5 ? 42 : 51} rx="6" ry="3.5" fill="#ff879e" stroke="none" />
          {c === 7 ? (
            <path d="M23 45Q27 36 32 45" fill="none" />
          ) : (
            <g transform={c === 5 ? 'translate(-4 -13)' : undefined}>
              <ellipse cx="28" cy="42" rx="4.6" ry="6.4" stroke="none" fill={edge} />
              <circle cx="27" cy="40" r="1.9" fill="white" stroke="none" />
            </g>
          )}
          {(c === 4 || c === 7 || c === 6) && <path d="M16 50L7 47M16 55L6 57" strokeWidth="2.4" />}
        </g>
      ))}
      {c === 3 ? (
        <path d="M38 48L44 45L50 48L44 55Z" fill="#ffc757" strokeWidth="2.2" />
      ) : c === 5 ? (
        <path d="M33 43Q44 57 55 43Z" fill="#ee7288" strokeWidth="2.6" />
      ) : (
        <>
          <path
            d="M40 48Q44 46 48 48Q44 55 40 48Z"
            fill={c === 1 || c === 6 ? '#ff82aa' : edge}
            strokeWidth="1.8"
          />
          <path d="M44 51Q41 59 36 54M44 51Q47 59 52 54" fill="none" strokeWidth="2.6" />
        </>
      )}
    </svg>
  );
}

function Clearing({ i, glen }: { i: number; glen: number }) {
  return (
    <svg viewBox="0 0 144 60" className="critScenery" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="144" height="60" fill={sky[glen]} />
      <circle cx="112" cy="20" r="12" fill={glen === 5 ? '#fffadb' : '#fff1a6'} />
      {glen === 5 ? (
        <path d="M17 11h3v3h-3zM37 23h4v4h-4zM90 17h3v3h-3zM127 36h2v2h-2z" fill="#fff" />
      ) : (
        <path d="M11 24Q14 17 22 18Q25 4 37 9Q43 11 43 16Q55 14 57 24Z" fill="#fff" opacity=".88" />
      )}
      <path
        d="M0 47Q29 20 64 35T144 23V60H0Z"
        fill={i === 2 ? '#948acc' : glen === 4 ? '#b3cfe5' : '#79ca91'}
      />
      {i === 2 ? (
        <>
          <path d="M0 60L34 23L54 45L84 8L127 60Z" fill="#6c67ad" />
          <path d="M59 39L84 8L111 41L92 34L85 41L74 31ZM18 41L34 23L47 38L37 34L31 40L25 36Z" fill="#fff" />
          <path d="M0 60L21 46L53 58L79 39L96 46L125 23L144 44V60Z" fill="#ad9af1" />
        </>
      ) : i === 1 ? (
        <>
          <path d="M0 41L20 36L96 43L144 34V60H0Z" fill="#3db6d8" />
          <path
            d="M12 48H38M48 53H84M93 46H119M111 55H134"
            stroke="#b1f6ff"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M0 38Q24 42 27 60H0ZM144 36Q120 38 116 60H144Z" fill="#419e7c" />
        </>
      ) : (
        <>
          <path d="M0 44Q45 35 83 45T144 48V60H0Z" fill="#a8df6d" />
          {[
            [14, 48, 0.9],
            [40, 55, 1.3],
            [78, 56, 0.7],
            [110, 51, 1.1],
            [134, 55, 0.7],
          ].map(([x, y, k]) => (
            <g key={x} transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
              <path d="M0 5V-8" stroke="#6b493b" strokeWidth="4" />
              <path d="M0 -37L-11 -18H-6L-16 -2H16L6 -18H11Z" fill={glen === 3 ? '#dd6c44' : '#218a71'} />
              <path d="M0 -37L-10 -20L-2 -23L6 -19L4 -24L9 -21Z" fill={glen === 4 ? '#fff' : '#52b48b'} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

export function ClashScore({ room, m }: Context) {
  return (
    <span
      className="headMini critScore"
      aria-label={room.players.map((p, i) => p.name + ' ' + m.points[i] + ' berries').join(', ')}
    >
      <Berry />
      <b className="critOne">{m.points[0]}</b>–<b className="critTwo">{m.points[1]}</b>
    </span>
  );
}

function Finish({ m, room }: Context) {
  return (
    <div className="critWrap critEnd">
      <div className="critTrophy">
        <Critter card={0} />
        <Trophy size={43} color="#af660b" fill="#ffcf4b" />
        <Critter card={1} />
      </div>
      <h2 role="status">{m.winner === -1 ? 'It’s a tie!' : room.players[m.winner].name + ' wins!'}</h2>
      <p>{m.points.join(' – ')} berries across six glens</p>
      <div className="critTable">
        <div>
          <b>Glen</b>
          {room.players.map((p, i) => (
            <b key={i}>{p.name}</b>
          ))}
        </div>
        {m.clash!.log.map(({ title, points }, j) => (
          <div key={j}>
            <span>{title}</span>
            {points.map((n, i) => (
              <b key={i} className={n > points[1 - i] ? 'critWon' : ''}>
                {n}
              </b>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Reveal(ctx: Context) {
  const { m, room } = ctx,
    s = m.clash!,
    done = turnInGlen(m) === turnsPerGlen - 1;
  return (
    <>
      <div className="critDuo" role="status">
        {s.last.map(({ card, spot, reason, gain }, i) => (
          <div key={i} className={i ? 'critTwo' : 'critOne'}>
            <b>{room.players[i].name}</b>
            <Critter card={card} />
            <strong>
              {critters[card].name} · {clearings[spot]} +{gain[spot]}
            </strong>
            <span>{reason}</span>
            {done && (
              <b className="critTotal">
                <Berry /> +{s.log.at(-1)!.points[i]} berries
              </b>
            )}
          </div>
        ))}
      </div>
      {done ? (
        <p className="critQuestion">{s.question}</p>
      ) : (
        <p className="critGuide">
          {turnsPerGlen - 1 - turnInGlen(m) === 1
            ? 'One more turn'
            : turnsPerGlen - 1 - turnInGlen(m) + ' more turns'}{' '}
          before the berries are awarded.
        </p>
      )}
      <NextStep {...ctx} />
    </>
  );
}

export function ClashGame(ctx: Context) {
  const { room, m, busy, send, seat, local } = ctx,
    s = m.clash!,
    glen = glenOf(m),
    turn = turnInGlen(m);
  const [card, chooseCard] = useState(-1),
    [spot, chooseSpot] = useState(-1);
  if (m.finished) return <Finish {...ctx} />;
  const locked = m.answers[seat] !== null;
  const active = !locked && !m.revealed && !busy;
  const done = m.revealed && turn === turnsPerGlen - 1;
  const named = (i: number) => room.players[i].name;
  const ready = card >= 0 && spot >= 0;
  const preview = (i: number) => {
    if (card < 0 || locked) return '';
    const meet = clashPower(m, seat, { card, spot: i }, i).gain[i];
    const solo = clashPower(m, seat, { card, spot: i }, (i + 1) % 3).gain[i];
    return meet === solo ? '+' + meet : '+' + Math.min(meet, solo) + ' or +' + Math.max(meet, solo);
  };
  return (
    <div className="critWrap">
      <div className="critHeader">
        <h2>{glens[glen][0]}</h2>
        <b>Glen {glen + 1} / 6</b>
      </div>
      <p className="critGuide">
        {done
          ? 'Glen complete! Split ties, skip empty clearings.'
          : 'Turn ' + (turn + 1) + ' of 4 · Lead each clearing in power after four turns to win its berries.'}
      </p>
      <div className="critNames">
        {room.players.map((p, i) => (
          <b key={i} className={i ? 'critTwo' : 'critOne'}>
            <Zap size={14} fill="currentColor" />
            {p.name}
          </b>
        ))}
      </div>
      <div className="critGrid">
        {clearings.map((name, i) => {
          const forecast = preview(i);
          return (
            <button
              key={name}
              className="critTile"
              disabled={!active}
              aria-pressed={m.revealed ? undefined : i === spot}
              onClick={() => chooseSpot(i)}
              aria-label={
                name +
                ', ' +
                s.rewards[i] +
                ' berries. ' +
                room.players
                  .map(
                    (p, j) =>
                      p.name +
                      ' ' +
                      s.powers[j][i] +
                      ' power' +
                      (done ? ', won ' + clashAward(s, j, i) + ' berries' : ''),
                  )
                  .join(', ') +
                (forecast ? '. Add ' + forecast : '')
              }
            >
              <span className="critPicture">
                <Clearing i={i} glen={glen} />
                <span className="critReward">
                  <Berry />
                  {s.rewards[i]}
                </span>
              </span>
              <strong>{name}</strong>
              <span className="critPowers">
                {s.powers.map((p, j) => (
                  <b key={j} className={j ? 'critTwo' : 'critOne'}>
                    {p[i]}
                    {done && clashAward(s, j, i) > 0 && (
                      <small>
                        <Berry />+{clashAward(s, j, i)}
                      </small>
                    )}
                  </b>
                ))}
              </span>
              {forecast && <span className="critForecast">{forecast}</span>}
            </button>
          );
        })}
      </div>
      {m.revealed ? (
        <Reveal {...ctx} />
      ) : locked ? (
        <p className="critWaiting" role="status">
          <LockKeyhole size={18} />
          Card locked. Waiting for {named(1 - seat)}…
        </p>
      ) : (
        <>
          <p role="status" className="critLead">
            {local ? <b>{named(seat)} · </b> : null}
            {card < 0
              ? spot < 0
                ? 'Pick a critter and a clearing.'
                : 'Choose a critter for ' + clearings[spot] + '.'
              : spot < 0
                ? 'Choose a clearing for your ' + critters[card].name + '.'
                : critters[card].name + ' at ' + clearings[spot] + ' ' + preview(spot)}
          </p>
          <div className="critGrid">
            {s.hands[seat].map((c) => (
              <button
                key={c}
                className="critCard"
                style={{ backgroundColor: tint[c] }}
                aria-pressed={card === c}
                aria-label={critters[c].name + ', ' + critters[c].power + ' power. ' + critters[c].tip}
                disabled={busy}
                onClick={() => chooseCard(c)}
              >
                <span className="critBadge">
                  <Zap size={12} fill="#ffd447" />
                  {critters[c].power}
                </span>
                <Critter card={c} />
                <strong>{critters[c].name}</strong>
                <span>{critters[c].rule}</span>
                {c === card && (
                  <i>
                    <Check size={14} />
                  </i>
                )}
              </button>
            ))}
          </div>
          <p className="critTip">{card >= 0 ? critters[card].tip : 'Each critter can play once per glen.'}</p>
          <button
            className="btn purple"
            disabled={!ready || busy}
            onClick={() => send({ type: 'answer', answer: '' + card + spot })}
          >
            <LockKeyhole size={16} />
            Lock in
          </button>
          <details className="critRival">
            <summary>
              {named(1 - seat)}’s remaining cards
              <ChevronDown size={17} />
            </summary>
            {s.hands[1 - seat].map((c) => (
              <div key={c}>
                <Critter card={c} />
                <span>
                  <b>
                    {critters[c].name} · {critters[c].power}
                  </b>{' '}
                  {critters[c].tip}
                </span>
              </div>
            ))}
          </details>
        </>
      )}
    </div>
  );
}
