'use client';
import { roundCount } from '@/lib/length';
import { useState } from 'react';
import { Camera, Star, RotateCcw, Undo2, Radar, LifeBuoy, Waves } from 'lucide-react';
import { diveStars, diveHint, diveTargets, water, pearlCount, sites, type DiveMove } from '@/lib/dive';
import { NextStep } from './expanded';
import type { Context } from './play';

const ink = '#20244c';
const accents = ['#ff8948', '#89ec99', '#ff9dcc', '#9bb0ff', '#ffcf62', '#ffe88b', '#ff899d', '#77cdf9'];
function Creature({ id }: { id: number }) {
  const eye = (x: number, y: number) => (
    <g transform={'translate(' + x + ' ' + y + ')'} stroke="none">
      <circle r="2.6" fill={ink} />
      <circle cx="-.7" cy="-.9" r=".8" fill="white" />
    </g>
  );
  return (
    <svg
      viewBox="0 0 60 60"
      aria-hidden="true"
      fill={accents[id]}
      stroke={ink}
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {id === 1 ? (
        <>
          <path d="M18 16Q8 4 6 9T13 25L15 36Q3 46 7 50T23 42L30 42Q41 55 44 49T39 35V22Q50 10 44 8T30 15Z" />
          <ellipse cx="24" cy="30" rx="18" ry="16" fill="#39b595" />
          <path
            d="m18 20 10 1 6 11-6 8-12-1-3-10zM18 20l-2-4m12 5 5-4m-17 22-4 1m1-11-6-1"
            fill="#bcf584"
            strokeWidth="1.8"
          />
          <circle cx="45" cy="30" r="11" />
          {eye(42, 28)}
          {eye(50, 28)}
          <path d="M43 34q3 3 5 0" fill="none" />
        </>
      ) : id === 2 ? (
        <>
          <path d="M14 29q-9 26 0 20t8-11q-3 24 5 14l4-14q4 20 9 14t-2-16q8 22 12 9l-5-14" fill="#c08df5" />
          <path d="M7 33C9-3 51-3 53 33Q49 42 42 35Q36 42 30 35Q24 42 18 35Q12 42 7 33Z" />
          <path d="M15 21q3-9 13-10" fill="none" stroke="white" strokeWidth="3" />
          {eye(21, 26)}
          {eye(39, 26)}
          <path d="M27 29q3 4 6 0" fill="none" />
        </>
      ) : id === 3 ? (
        <>
          <path d="M29 36q3 14 20 18" fill="none" />
          <path d="M4 9Q6 33 19 38Q31 47 43 37Q55 25 56 9Q46 20 37 15L36 9L30 14L24 9L23 15Q16 20 4 9Z" />
          <path d="M16 26Q29 37 44 26Q39 39 30 40Q22 39 16 26" fill="#defbfc" stroke="none" />
          {eye(20, 23)}
          {eye(40, 23)}
          <path d="M27 26Q30 30 33 26" fill="none" />
        </>
      ) : id === 4 ? (
        <>
          <path d="m20 24-10-4 6-6-5-5 11 1 5-6 4 10M23 29q-16-4-15 9l11 4" fill="#ff995a" />
          <path d="M36 18C35-4 7 13 18 29L27 40Q40 52 28 52C17 52 22 42 26 47C24 38 10 47 18 54C33 64 52 45 33 30L48 28L50 20Z" />
          {eye(30, 18)}
          <path d="M28 28q3 3 5-1M30 34l-4 4m9 0-4 5" fill="none" />
        </>
      ) : id === 6 ? (
        <>
          <path
            d="M17 33C-3 24 16 56 6 47Q6 58 21 48Q24 60 30 49Q34 60 40 48Q55 59 54 46Q44 56 52 33Z"
            fill="#ff657f"
          />
          <ellipse cx="30" cy="25" rx="20" ry="19" />
          <path d="m18 19q1-5 7-6" fill="none" stroke="#ffdce2" strokeWidth="4" />
          {eye(22, 26)}
          {eye(38, 26)}
          <circle cx="30" cy="33" r="3.8" fill="#ffc0b9" />
        </>
      ) : (
        <>
          <path
            d="M18 30Q-4 6 7 30Q-4 54 18 30ZM20 19Q22 -2 35 17"
            fill={id === 0 ? '#ff722b' : accents[id]}
          />
          {id === 5 && (
            <path d="M15 22 9 13 21 16 21 6 29 12 36 5 41 14 52 10 50 20 58 25 54 34 58 45 47 46 45 54 33 50 26 56 23 47 12 50 16 40" />
          )}
          <ellipse cx="34" cy="30" rx="21.5" ry={id === 5 ? 20 : 15} />
          {id === 0 ? (
            <path
              d="M24 17Q30 30 24 43L32 45Q39 31 32 15ZM16 22Q20 30 16 38L19 40Q24 28 19 20Z"
              fill="white"
              strokeWidth="1.8"
            />
          ) : (
            <>
              <path d="M17 36Q36 45 54 34Q39 57 17 36" fill="white" stroke="none" />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle
                  key={i}
                  cx={19 + i * 4.5}
                  cy={22 + (i % 2) * 4}
                  r="1.8"
                  fill={id === 5 ? '#ce872e' : 'white'}
                  stroke="none"
                />
              ))}
            </>
          )}
          {eye(43, 27)}
          <path d="M42 33q3 4 6 0" fill="none" />
        </>
      )}
    </svg>
  );
}
function Tile({ tile, round }: { tile: string; round: number }) {
  if (tile === 'A') return <Creature id={round} />;
  if (tile === '.') return <i className="dsBubble" />;
  return (
    <svg
      viewBox="0 0 60 60"
      aria-hidden="true"
      stroke={ink}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tile === 'B' ? (
        <>
          <path d="M30 10v19" />
          <path d="M30 6q8-6 18 2l-2 11q-9-6-16 0z" fill="#ff5f78" />
          <path d="M12 44q18-45 36 0" fill="white" />
          <path d="M19 31Q30 14 41 31Z" fill="#ff5269" />
          <rect x="9" y="40" width="42" height="10" rx="5" fill="#ff5269" />
          <path d="M7 50q6 6 12 0t12 0t12 0t12 0" stroke="#afffff" fill="none" />
        </>
      ) : tile === '#' ? (
        <>
          <path d="M2 46 9 25 17 20 24 7 40 8 47 23 52 24 58 46 48 55 19 55Z" fill="#4d6087" />
          <path d="M10 25 17 20 24 7 40 8 33 25 25 33Z" fill="#8894ac" stroke="none" />
          <path d="M6 46l16-9 10 14 4-16 11-11" strokeWidth="4" fill="none" stroke="#394470" />
          <path
            d="M14 41q0-13-7-19m7 12q8-3 7-9m-8 6q-7 2-8-1"
            fill="none"
            stroke="#f58080"
            strokeWidth="4"
          />
        </>
      ) : tile === '~' ? (
        <>
          <path
            d="M5 51Q18 43 9 34Q1 24 12 10Q11 21 23 26Q16 12 33 4Q28 22 37 28Q53 25 45 11Q62 23 49 39L54 51Z"
            fill="#33d2a2"
          />
          <path
            d="M15 51Q27 43 17 30M27 51Q38 37 28 23M42 52Q40 42 47 33"
            fill="none"
            stroke="#13866e"
            strokeWidth="3"
          />
          <rect x="29" y="29" width="29" height="25" rx="10" fill="#ffdb8d" />
          <text x="43" y="48" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink} stroke="none">
            2
          </text>
        </>
      ) : tile === 'T' ? (
        <>
          <path d="M24 15V5h12v10" fill="#fce078" />
          <rect x="13" y="13" width="34" height="41" rx="10" fill="#c5fffa" />
          <path d="M14 24h32m-32 20h32" stroke="#14a3b7" strokeWidth="3" />
          <text x="30" y="41" textAnchor="middle" fontSize="20" fontWeight="900" stroke="none" fill={ink}>
            +5
          </text>
        </>
      ) : (
        <>
          <path d="M10 36Q0 19 13 17Q12 9 22 12Q30 2 38 12Q48 9 47 17Q60 19 50 36Z" fill="#ff93bb" />
          <circle cx="30" cy="30" r="13.5" fill="#ffe4aa" />
          <circle cx="30" cy="28" r="10" stroke="none" fill="#fff8db" />
          <circle cx="26" cy="24" r="4" stroke="none" fill="white" />
          <path d="M5 35q26 10 50 0Q33 67 5 35Z" fill="#ffa3ce" />
          <path d="m42 13 5-9 3 8 8 3-9 3-3 8-2-8-7-3Z" stroke="none" fill="#fff394" />
        </>
      )}
    </svg>
  );
}
function Sub() {
  return (
    <svg
      viewBox="0 0 66 60"
      aria-hidden="true"
      stroke={ink}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M28 20V6H40V12H35V20Z" fill="#ffcd4b" />
      <path d="M16 30 4 21v27l12-8" fill="#ff817a" />
      <rect x="9" y="17" width="53" height="34" rx="17" fill="#ffcc43" />
      <path d="M17 43h36q-15 13-36 0" stroke="none" fill="#ff9356" />
      <circle cx="43" cy="33" r="11.5" fill="#75e8ff" />
      <circle cx="40" cy="29" r="4" fill="white" stroke="none" />
      <path d="M18 29h7m-7 6h7" />
    </svg>
  );
}
export function DiveScore({ m }: Context) {
  return (
    <span className="headMini">
      <Star fill="#ffdd70" color="#9d5d12" size={17} />
      {m.score} / {roundCount(m) * 3}
    </span>
  );
}
export function DiveGame(ctx: Context) {
  const { m, seat, busy, local, room, send } = ctx,
    s = m.dive!,
    siteId = s.site ?? m.round,
    site = sites[siteId];
  const [ping, setPing] = useState(-1);
  const active = local || seat === m.turn;
  if (m.finished)
    return (
      <div className="dsStage">
        <h2>Our ocean album</h2>
        <p>
          You photographed {s.log.filter((x) => x.stars).length} of {roundCount(m)} animals and brought home{' '}
          {s.log.reduce((n, x) => n + x.pearls, 0)} pearls.
        </p>
        <div className="dsAlbum">
          {s.log.map((x, i) => (
            <div key={i} className={x.stars ? '' : 'dsMiss'}>
              <Creature id={x.site ?? i} />
              <strong>{x.stars ? x.animal : 'No photo'}</strong>
              <span>{x.title}</span>
              <b>{x.stars} / 3 stars</b>
            </div>
          ))}
        </div>
      </div>
    );
  if (s.shortlist) {
    const remove = s.shortlist.length === 3;
    const who = !local && active ? 'You' : room.players[m.turn].name;
    return (
      <div className="dsStage">
        <h2>{remove ? 'Which reef can wait?' : 'Where shall we dive?'}</h2>
        <p role="status">
          {who}{' '}
          {remove
            ? 'can skip one reef. ' + room.players[1 - m.turn].name + ' gets the final pick.'
            : 'can choose your next underwater adventure.'}
        </p>
        <div className="dsRoutes">
          {s.shortlist.map((id) => (
            <button
              key={id}
              disabled={busy || !active}
              onClick={() => send({ type: 'dive', step: s.step, action: 'route', cell: id })}
            >
              <Creature id={id} />
              <span>
                {sites[id].title}
                <small>
                  {sites[id].animal} · {id < 3 ? 'Relaxed' : id < 6 ? 'Tricky' : 'Expert'}
                </small>
              </span>
              <b>{remove ? 'Skip' : 'Dive'}</b>
            </button>
          ))}
        </div>
        <small>
          {m.round === 1
            ? 'You’ll swap roles for the final dive.'
            : 'Last dive! Which photo would complete your album?'}
        </small>
      </div>
    );
  }
  const stars = m.revealed ? s.log[m.round].stars : diveStars(s.found);
  if (m.revealed)
    return (
      <div className="dsStage">
        <h2>{stars ? site.animal + ' spotted!' : 'Safely back on deck'}</h2>
        <div className="dsPortrait">
          {stars ? <Creature id={siteId} /> : <Sub />}
          <b>{stars} / 3 stars</b>
        </div>
        <p>
          {stars ? site.note : 'A rescue boat towed you home. You’ll get another chance on the next trip.'}
        </p>
        <p className="dsTalk">{s.question}</p>
        <NextStep {...ctx} />
      </div>
    );
  const moves = diveTargets(s),
    hint = diveHint(s),
    home = !!stars && s.map[s.at] === 'B';
  const blocked = !hint.stars;
  const sendMove = (action: DiveMove['action'], cell?: number) =>
    send({ type: 'dive', step: s.step, action, cell });
  const waiting = busy || !active;
  const prior = s.undo.at(-1);
  const gained = prior ? s.found & ~prior.found : 0;
  const text = blocked
    ? 'Not enough air to finish. Undo or retry for free.'
    : ping === s.step
      ? 'Follow the gold square for a ' + hint.stars + '-star route.'
      : home
        ? stars === 3
          ? 'All aboard! Surface for all three stars.'
          : hint.stars > stars
            ? 'Surface now or collect another pearl.'
            : 'Ready to surface. No spare air for more pearls.'
        : gained === 8
          ? 'Tank collected! Five extra air for the journey.'
          : gained === 1
            ? 'Photo taken! Bring it back to the red buoy.'
            : gained
              ? 'Pearl collected! ' +
                (stars ? 'Return to the red buoy.' : 'Now find the ' + site.animal.toLowerCase() + '.')
              : !s.undo.length
                ? 'Tap a lit square. Find the ' + site.animal.toLowerCase() + ' and bring its photo home.'
                : !stars
                  ? 'Reach the ' + site.animal.toLowerCase() + ', then return to the red buoy.'
                  : 'Photo taken! Head back to the red buoy.';

  return (
    <div className="dsStage">
      <div className="dsTop">
        <h3>{site.title}</h3>
        <span className={s.air <= 4 ? 'dsWarning' : ''}>
          <Waves size={17} /> {s.air} air
        </span>
      </div>
      <div
        className="dsGauge"
        role="meter"
        aria-label="Air remaining"
        aria-valuemin={0}
        aria-valuemax={Math.max(s.air, s.start)}
        aria-valuenow={s.air}
      >
        <div style={{ width: Math.min(100, (s.air * 100) / s.start) + '%' }} />
      </div>
      <div className="dsInfo" aria-live="polite">
        <b>{active && !local ? 'Your turn' : room.players[m.turn].name + ' at the helm'}</b>
        <span>
          <Camera size={17} /> <span className="dsSilent">Photos </span>
          {stars ? 1 : 0}/1
        </span>
        <span>
          <Tile tile="1" round={0} />
          <span className="dsSilent">Pearls </span>
          {pearlCount(s.found)}/2
        </span>
      </div>
      <div className={'dsPool dsZone' + Math.floor(siteId / 2)}>
        <div className="dsGrid" aria-label="Dive map" role="group">
          {[...s.map].map((_, i) => {
            const tile = water(s.map, s, i),
              stop = moves.find((q) => q.at === i),
              lit = stop !== undefined,
              here = i === s.at;
            const label =
              tile === 'A'
                ? site.animal
                : tile === 'B'
                  ? 'Buoy'
                  : tile === 'T'
                    ? 'Air tank'
                    : tile === '#'
                      ? 'Rocks'
                      : tile === '~'
                        ? 'Kelp'
                        : tile === '.'
                          ? 'Water'
                          : 'Pearl';
            const highlight = ping === s.step && i === hint.cell;
            return (
              <button
                type="button"
                key={i}
                className={here ? 'dsHere' : highlight ? 'dsPing' : lit ? 'dsTarget' : ''}
                disabled={waiting || !lit}
                aria-label={
                  (here ? 'Submarine at ' : lit ? 'Sail to ' : '') +
                  label +
                  ', row ' +
                  (Math.floor(i / 5) + 1) +
                  ', column ' +
                  ((i % 5) + 1) +
                  (stop ? ', ' + stop.air + ' air left' : '') +
                  (highlight ? ', sonar suggestion' : '')
                }
                onClick={() => sendMove('sail', i)}
              >
                {!here && <Tile round={siteId} tile={tile} />}
                {here && tile === 'B' && (
                  <span className="dsFlag">
                    <Tile tile="B" round={0} />
                  </span>
                )}
              </button>
            );
          })}
          <div
            className="dsSub"
            style={{ left: (s.at % 5) * 20 + '%', top: Math.floor(s.at / 5) * 20 + '%' }}
          >
            <Sub />
          </div>
        </div>
      </div>
      <p role="status">{text}</p>
      {(home || blocked) && (
        <button
          type="button"
          className={'btn ' + (blocked ? 'pale' : 'purple')}
          disabled={waiting}
          onClick={() => sendMove('surface')}
        >
          <LifeBuoy size={18} />
          {blocked ? 'Rescue · 0 stars' : 'Surface · ' + stars + (stars === 1 ? ' star' : ' stars')}
        </button>
      )}
      <div className="dsControls">
        <button disabled={!s.undo.length || waiting} onClick={() => sendMove('undo')}>
          <Undo2 size={16} />
          Undo
        </button>
        <button
          disabled={blocked || hint.cell < 0}
          aria-pressed={ping === s.step}
          onClick={() => setPing(ping === s.step ? -1 : s.step)}
        >
          <Radar size={17} />
          Sonar
        </button>
        <button disabled={!s.undo.length || waiting} onClick={() => sendMove('restart')}>
          <RotateCcw size={16} />
          Retry
        </button>
      </div>
      <small>
        Lit squares cost 1 air{s.map.includes('~') ? ' · Kelp costs 2' : ''}
        {s.map.includes('T') ? ' · Tanks give 5 once' : ''}
      </small>
    </div>
  );
}
