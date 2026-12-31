'use client';
import { roundCount } from '@/lib/length';
import { useState } from 'react';
import { Apple, Check, Heart, Moon, Sparkles, Volleyball } from 'lucide-react';
import {
  careCard,
  carePreview,
  petCloset,
  petEvents,
  targetHearts,
  petCarry,
  validPet,
  type PetCarry,
  petLook,
  petPossible,
  petMeters,
  petTitle,
  petTraits,
  type PetLook,
  type PetState,
} from '@/lib/pet';
import type { Context } from './play';
import { Avatar } from './bits';
import { NextStep } from './expanded';

const palettes = [
  ['#81e4cb', '#46c0b1', '#e0fff0', '#185257'],
  ['#ffb195', '#ed7876', '#ffedcc', '#743854'],
  ['#95cdff', '#7496e7', '#e4faff', '#344680'],
];
const mirror = (i: number) => (i ? 'translate(360 0) scale(-1 1)' : undefined);

export function PetPicture({ look }: { look: PetLook }) {
  const { outfit, age, trait } = look;
  const [skin, shade, light, edge] = palettes[outfit[0] ?? 0];
  const [, neck, eyes, hat] = outfit;
  const scale = [1, 0.74, 0.85, 0.94, 1][age];
  const weather = ['#b6efff', '#ffdab7', '#e0d8ff'][trait];
  const gold = '#ffce58',
    brown = '#703c37',
    ink = '#332744';
  return (
    <svg
      className="ppDragon"
      viewBox="0 0 360 224"
      role="img"
      aria-label={
        age ? outfit.map((v, i) => petCloset[i][v]).join(', ') + ' dragon' : 'A speckled dragon egg'
      }
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="360" height="224" rx="22" fill={weather} />
      <circle cx="295" cy="48" r="26" fill="#fff7bd" />
      {trait === 2 && <circle cx="306" cy="38" r="23" fill={weather} />}
      <path
        fill="white"
        d="M12 58Q8 45 25 45C27 22 66 20 71 43Q93 38 96 58ZM262 85Q252 73 271 70C276 50 300 51 306 69Q329 68 332 85Z"
      />
      {[
        [110, 40],
        [249, 34],
        [38, 85],
        [318, 104],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={'translate(' + x + ' ' + y + ')'}
          fill="#fff"
          d="M0-9 2-2 8 0 2 2 0 9-2 2-8 0-2-2Z"
        />
      ))}
      <path d="M0 135Q50 86 132 142Q167 153 214 131Q293 95 360 125V179H0Z" fill="#8fcebf" />
      <path d="M0 146Q83 124 180 155Q284 173 360 139V202Q360 224 338 224H22Q0 224 0 202Z" fill="#b5eaa2" />
      {[
        [24, 177],
        [68, 209],
        [75, 142],
        [323, 192],
        [294, 157],
        [343, 148],
      ].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
          <path d="M-11 2Q-8 11 0 9Q9 10 11 2Q5 1 0 6Q-4 0-11 2" fill="#69bb82" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} transform={'rotate(' + a + ')'} cy="-5" r="4" fill={i % 2 ? '#fff' : '#ff96b0'} />
          ))}
          <circle r="3.4" fill="#ffcb51" />
        </g>
      ))}
      <ellipse cx="182" cy="193" rx={age ? 86 * scale : 70} ry="13" fill="#75be86" />
      {!age ? (
        <g strokeWidth="3.6" stroke={edge}>
          <path d="M121 136C121 97 150 39 180 39S239 97 239 136C239 212 121 212 121 136Z" fill="#fff7d0" />
          <g stroke="none" fill={skin}>
            <ellipse cx="164" cy="80" rx="12" ry="16" transform="rotate(24 164 80)" />
            <circle cx="210" cy="103" r="14" />
            <circle cx="148" cy="148" r="15" />
            <circle cx="203" cy="165" r="9" />
          </g>
          <path d="M125 111L150 123 170 112 186 129 198 123" fill="none" />
          <path
            d="M95 78 108 88M90 100H102M265 78 252 88M270 100H258"
            fill="none"
            stroke="white"
            strokeWidth="6"
          />
        </g>
      ) : (
        <g
          transform={'translate(180 196) scale(' + scale + ') translate(-180 -196)'}
          strokeWidth="3"
          stroke={edge}
        >
          <g className="ppSway">
            <path d="M192 171 Q255 191 272 156L265 151L286 138Q291 196 220 192H196Z" fill={shade} />
            <path d="M267 154 269 134 277 139 289 129 288 149Z" fill={gold} stroke={brown} />
            {[0, 1].map((i) => (
              <g key={i} transform={mirror(i)}>
                <g transform={'translate(149 146) scale(' + (0.44 + 0.15 * age) + ') translate(-149 -146)'}>
                  <path
                    d="M147 160 Q125 95 73 99Q88 115 76 137Q103 138 107 158Q134 152 147 171Z"
                    fill={skin}
                  />
                  <path
                    d="M84 108 Q122 124 141 159 Q121 147 110 151 Q109 131 86 131Q91 122 84 108"
                    fill="#ffc085"
                    strokeWidth="2.5"
                  />
                  <path d="M110 151Q113 133 101 120" fill="none" strokeWidth="2" />
                </g>
              </g>
            ))}
            <path d="M140 118Q111 189 167 193H193Q249 187 220 118Z" fill={skin} />
            <ellipse cx="180" cy="163" rx="30" ry="27" fill="#fff0b5" stroke="none" />
            <path d="M163 177Q180 181 197 177" fill="none" stroke="#edc782" strokeWidth="2" />
            {[0, 1].map((i) => (
              <g key={i} transform={mirror(i)}>
                <ellipse cx="144" cy="182" rx="20" ry="15" fill={skin} transform="rotate(17 144 182)" />
                <ellipse cx="141" cy="183" rx="11" ry="7" fill={light} stroke="none" />
                <path d="M137 142Q127 157 143 166Q158 173 154 151" fill={skin} />
              </g>
            ))}
            {neck === 0 && (
              <path
                d="M142 128H218Q217 148 178 147L156 172 140 161 149 143Z"
                stroke="#a52a56"
                fill="#ff749a"
              />
            )}
            {neck === 1 && (
              <g stroke="#3e3683" fill="#9191ff">
                <path d="M180 142Q145 108 155 157Q168 158 180 146Q212 172 204 131Q199 124 180 142" />
                <circle cx="180" cy="143" r="7" fill="#c4c2ff" />
              </g>
            )}
            {neck === 2 && (
              <g stroke={brown}>
                <path d="M145 134Q180 154 215 134" strokeWidth="7" fill="none" />
                <path
                  fill={gold}
                  d="M180 136 185 146 196 147 188 155 190 166 180 161 170 166 172 155 164 147 175 146Z"
                />
              </g>
            )}
            <g transform={age === 1 ? 'translate(180 130) scale(1.09) translate(-180 -130)' : undefined}>
              {[0, 1].map((i) => (
                <g key={i} transform={mirror(i)}>
                  <path d="M124 100Q86 103 94 66Q109 65 128 76" fill={shade} />
                  <path d="M129 65Q101 25 126 24Q138 44 151 49Z" fill={gold} stroke={brown} />
                </g>
              ))}
              <path fill={skin} d="M115 87C115 24 245 24 245 87Q262 145 180 137Q98 145 115 87Z" />
              <path fill={light} stroke="none" d="M124 79Q131 45 177 44Q142 51 124 79" />
              <g stroke="none" fill={shade}>
                <ellipse cx="180" cy="62" rx="6" ry="8" />
                <circle cx="165" cy="65" r="4" />
                <circle cx="195" cy="65" r="4" />
              </g>
              <g className="ppBlink">
                {[0, 1].map((i) => (
                  <g key={i} transform={mirror(i)} stroke="none">
                    <ellipse fill={ink} cx="149" cy="93" rx="10" ry="12" />
                    <circle fill="white" cx="146" cy="89" r="4" />
                    <circle fill="white" cx="153" cy="98" r="2" />
                    <ellipse fill="#ff9fae" cx="132" cy="111" rx="10" ry="5" />
                  </g>
                ))}
              </g>
              <path d="M169 109Q180 116 191 109Q181 134 169 109Z" fill="#ff91a0" stroke={ink} />
              {eyes === 1 ? (
                <g transform="translate(224 62)" stroke="#b05a22" strokeWidth="2">
                  {[0, 72, 144, 216, 288].map((i) => (
                    <circle key={i} cy="-10" r="7" transform={'rotate(' + i + ')'} fill="white" />
                  ))}
                  <circle r="7" fill={gold} />
                </g>
              ) : (
                eyes !== undefined && (
                  <g
                    stroke={eyes === 2 ? '#af355e' : '#544063'}
                    fill={eyes === 2 ? '#ffbccc' : '#7870a8'}
                    fillOpacity=".25"
                    strokeWidth="4"
                  >
                    <path d="M168 93Q180 87 192 93M130 92L116 87M230 92L244 87" fill="none" />
                    <circle cx="149" cy="93" r="19" />
                    <circle cx="211" cy="93" r="19" />
                  </g>
                )
              )}
              {hat === 0 && (
                <g stroke={brown}>
                  <path fill={gold} d="M156 46 148 17 168 27 180 8 192 27 212 17 204 46Z" />
                  <circle cx="180" cy="33" r="5" fill="#f66d98" strokeWidth="2" />
                </g>
              )}
              {hat === 1 && (
                <g stroke="#634087">
                  <path fill="#da9aff" d="M158 45 180 8 202 45Z" />
                  <path d="M168 35 189 28" stroke="white" strokeWidth="6" />
                  <circle cx="180" cy="9" r="7" fill={gold} />
                </g>
              )}
              {hat === 2 && (
                <path d="M180 41V29Q149 30 149 10Q174 7 180 27Q187 7 209 10Q208 30 180 29" fill="#a0e769" />
              )}
            </g>
          </g>
        </g>
      )}
    </svg>
  );
}

export function PetScore({ m }: Context) {
  const petGoal = targetHearts(m);
  return (
    <span className="headMini" aria-label={m.score + ' hearts, goal ' + petGoal}>
      <Heart size={16} fill="#fa628d" color="#ca3b68" />
      {m.score}
      {m.score >= petGoal ? (
        <Check size={16} color="#19775d" aria-label="Goal reached" />
      ) : m.finished ? null : (
        ' / ' + petGoal
      )}
    </span>
  );
}
const icons = [Apple, Volleyball, Moon];
function Units({ values, plus = false }: { values: number[]; plus?: boolean }) {
  return (
    <span className="petUnits">
      {values.map((n, i) => {
        const Icon = icons[i];
        return n > 0 ? (
          <span
            key={i}
            role="img"
            className={'petTint' + i}
            aria-label={petMeters[i] + ' ' + (plus ? '+' : '') + n}
          >
            <Icon size={16} />
            {plus ? '+' : ''}
            {n}
          </span>
        ) : null;
      })}
      {plus && !values.some(Boolean) && <small>Full</small>}
    </span>
  );
}
function Meters({ s }: { s: PetState }) {
  return (
    <div className="petMeters">
      {petMeters.map((label, i) => {
        const Icon = icons[i],
          current = s.stats[i],
          cost = s.task >= 0 ? s.costs[s.task][i] : 0;
        return (
          <div key={i} className={'petTint' + i}>
            <div>
              <Icon size={16} />
              {label} <b>{current}</b>
            </div>
            <span className="petFill">
              {Array.from({ length: 6 }, (_, j) => (
                <i key={j} className={j < current ? 'petFilled' : ''} />
              ))}
            </span>
            {s.task >= 0 && <small>{current >= cost ? 'Ready' : 'Need ' + (cost - current)}</small>}
          </div>
        );
      })}
    </div>
  );
}
function Hatch({
  s,
  disabled,
  pick,
}: {
  s: PetState;
  disabled: boolean;
  pick: (v: number, n?: string) => void;
}) {
  const [name, set] = useState('');
  const [colour, tint] = useState(0);
  return (
    <form
      className="petHatch"
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled) pick(colour, name);
      }}
    >
      <label htmlFor="petName">Name your dragon</label>
      <input
        id="petName"
        value={name}
        maxLength={18}
        placeholder={s.name}
        onChange={(e) => set(e.target.value)}
        disabled={disabled}
        autoComplete="off"
      />
      <div className="petSwatches">
        {petCloset[0].map((label, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={colour === i}
            onClick={() => tint(i)}
            disabled={disabled}
          >
            <i style={{ background: palettes[i][0] }} />
            {label}
          </button>
        ))}
      </div>
      <button className="btn purple" disabled={disabled}>
        <Sparkles size={18} />
        Hatch {name.trim() || s.name}
      </button>
    </form>
  );
}
function Temperament({ s, gained }: { s: PetState; gained?: number }) {
  return (
    <div className="petTraits" aria-label="Personality">
      {petTraits.map((name, i) => (
        <span key={i} className={i === gained ? 'petGrowth' : ''}>
          {name} <b>{s.traits[i]}</b>
          {i === gained && (
            <small className="petPlus" aria-label="up by one">
              ↑
            </small>
          )}
        </span>
      ))}
    </div>
  );
}

function DailyChoices({
  s,
  disabled,
  pick,
}: {
  s: PetState;
  disabled: boolean;
  pick: (v: number, n?: string) => void;
}) {
  const outing = petEvents[s.event],
    planning = s.phase === 'outing',
    care = s.phase === 'first' ? 0 : 1;
  return (
    <>
      <Meters s={s} />
      {planning ? (
        <p>Pick an outing. You’ll each get a turn to top up the meters before you go.</p>
      ) : (
        <p>
          <b>{outing.tasks[s.task].action}</b>{' '}
          <span className="petTarget">
            Costs <Units values={s.costs[s.task]} />
          </span>
        </p>
      )}
      <div className="petChoices">
        {planning
          ? outing.tasks.map((task, i) => (
              <button key={task.action} disabled={disabled || !petPossible(s, i)} onClick={() => pick(i)}>
                <span>
                  <strong>{task.action}</strong>
                  <small>
                    {petPossible(s, i)
                      ? petTraits[task.trait] + ' · ' + (i + 2) + ' hearts'
                      : 'Out of reach today'}
                  </small>
                </span>
                <Units values={s.costs[i]} />
              </button>
            ))
          : s.hands[care].map((id, i) => {
              const gains = carePreview(s, id).gains;
              return (
                <button key={id} disabled={disabled} onClick={() => pick(i)}>
                  <span>
                    <strong>{careCard(id).name}</strong>
                  </span>
                  <Units values={gains} plus />
                </button>
              );
            })}
      </div>
      {!planning && (
        <p className="petGuide">
          {care === 0
            ? 'Pick a care card. Your partner gets the last turn.'
            : 'Last turn! Cover the cost or stay home for 1 heart.'}
        </p>
      )}
      {planning && <p className="petGuide">Pay the amounts shown. Keep the rest for the next day.</p>}
      {(planning || care === 0) && (
        <details className="petPreview" key={s.phase}>
          <summary>{planning ? 'Plan together · See both hands' : 'See the last three cards'}</summary>
          {s.hands.map(
            (hand, index) =>
              (planning || index === 1) && (
                <div key={index}>
                  <b>{index === 0 ? 'First care turn' : 'Last care turn'}</b>
                  {hand.map((id) => (
                    <div key={id}>
                      {careCard(id).name}
                      <Units values={careCard(id).gains} plus />
                    </div>
                  ))}
                </div>
              ),
          )}
          <p>Each meter holds up to six.</p>
        </details>
      )}
    </>
  );
}
const petKey = 'pc:pocket-pet:visit:1';
function readPet(): PetCarry | null {
  try {
    const saved = JSON.parse(localStorage.getItem(petKey) ?? 'null');
    return validPet(saved) ? saved : null;
  } catch {
    return null;
  }
}

function WelcomeBack({ ctx }: { ctx: Context }) {
  const [saved] = useState(readPet);
  if (!saved)
    return ctx.local ? null : (
      <p>Hatch a dragon here, or ask your partner to bring a saved dragon from their browser.</p>
    );
  const days = saved.traits.reduce((a, b) => a + b, 0);
  return (
    <div className="petVisit">
      <strong>
        {saved.name} · {days} days together
      </strong>
      <p>Bring your dragon, outfits and {saved.hearts} hearts into this room, or start with a new egg.</p>
      <button
        className="btn pale"
        disabled={ctx.busy}
        onClick={() => ctx.send({ type: 'pet', step: ctx.m.pet!.step, pick: 0, resume: saved })}
      >
        Bring {saved.name}
      </button>
    </div>
  );
}

function SaveDragon({ s }: { s: PetState }) {
  const [prior] = useState(readPet);
  const [status, update] = useState<'ready' | 'saved' | 'error'>('ready');
  const saved = petCarry(s);
  const days = saved.traits.reduce((a, b) => a + b, 0);
  const save = () => {
    try {
      localStorage.setItem(petKey, JSON.stringify(saved));
      update('saved');
    } catch {
      update('error');
    }
  };
  return (
    <div className="petVisit">
      <strong>
        {days} days together · {saved.hearts} lifetime hearts
      </strong>
      {status === 'saved' ? (
        <p role="status">
          Saved in this browser. Choose “Bring {saved.name}” at the start of your next short visit.
        </p>
      ) : (
        <>
          <p>
            {status === 'error'
              ? 'Couldn’t save here. Check your browser storage and try again.'
              : prior && (!s.previousHearts || prior.name !== s.name)
                ? 'This will replace ' + prior.name + ' in this browser.'
                : 'Keep your dragon’s name, outfit and personality in this browser.'}
          </p>
          <button type="button" className="btn pale" onClick={save}>
            Save for next date
          </button>
        </>
      )}
    </div>
  );
}
export function PetGame(ctx: Context) {
  const { m, seat, local, room, busy, send } = ctx,
    s = m.pet!,
    look = petLook(s),
    daily = petEvents[s.event],
    person = room.players[m.turn],
    mine = local || seat === m.turn;
  const petGoal = targetHearts(m);
  const pick = (value: number, name?: string) => send({ type: 'pet', step: s.step, pick: value, name });
  const gift = s.phase === 'gift',
    hatch = gift && look.age === 0;
  const day = s.log.at(-1);
  const title = m.finished
    ? s.name + ' · ' + petTitle(s)
    : gift
      ? ['A tiny egg!', 'First flight', 'Growing wings', 'All grown up!'][look.age]
      : daily.title;
  const caption = m.finished
    ? 'Our dragon'
    : hatch
      ? 'Hatching day'
      : gift
        ? 'New accessory'
        : s.name + ' · ' + ['', 'Hatchling', 'Fledgling', 'Young dragon', 'Adult'][look.age];
  return (
    <div className="petWrap">
      <div className="petCaption">{caption}</div>
      <h2>{title}</h2>
      <div className={'petStage' + (gift || m.finished ? ' petLarge' : '')}>
        <PetPicture look={look} />
      </div>
      {m.finished ? (
        <div className="petEnd" role="status">
          <strong>
            {m.score} of {roundCount(m) * 3} hearts ·{' '}
            {m.score >= petGoal ? 'Goal reached!' : 'Goal was ' + petGoal}
          </strong>
          <p>
            {
              [
                'Gentle enough to carry a sleeping bee all the way home.',
                'Always the first to leap, always looking back for you.',
                'Never leaves a question or a cupboard unopened.',
              ][look.trait]
            }
          </p>
          <Temperament s={s} />
          {m.quick && <SaveDragon s={s} />}
          <details className="petLog">
            <summary>Our {s.log.length} days together</summary>
            {s.log.map((l, i) => (
              <div key={i}>
                <span>
                  {i + 1}. {l.activity}
                </span>
                <b>+{l.hearts}</b>
              </div>
            ))}
          </details>
        </div>
      ) : m.revealed && day ? (
        <>
          <strong className="petAward" role="status">
            <Heart size={17} fill="#ff93b2" />+{day.hearts} · {day.activity}
          </strong>
          <p>
            {day.hearts > 1
              ? daily.tasks[s.task].story
              : 'We stayed in for cuddles and kept all our supplies.'}
          </p>
          <Temperament s={s} gained={day.hearts === 1 ? 0 : daily.tasks[s.task].trait} />
          <div className="petAsk">
            <strong>Before bed</strong>
            <p>{daily.ask}</p>
          </div>
          <NextStep {...ctx} />
        </>
      ) : (
        <>
          {m.quick && hatch && <WelcomeBack ctx={ctx} />}
          <div className="petTurn" role="status">
            <Avatar index={person.avatar} size={26} />
            <b>{!local && mine ? 'Your turn' : person.name + '’s turn'}</b>
            {s.phase === 'second' && <small>After {s.last.toLowerCase()}</small>}
          </div>
          {hatch ? (
            <Hatch s={s} pick={pick} disabled={busy || !mine} />
          ) : gift ? (
            <>
              <p>Choose a present for {s.name} to wear.</p>
              <div className="petGifts">
                {petCloset[look.age].map((label, i) => (
                  <button key={i} disabled={busy || !mine} onClick={() => pick(i)}>
                    <PetPicture look={{ ...look, age: look.age + 1, outfit: [...look.outfit, i] }} />
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <DailyChoices s={s} pick={pick} disabled={busy || !mine} />
          )}
        </>
      )}
    </div>
  );
}
