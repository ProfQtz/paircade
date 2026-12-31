'use client';
import { Bell, Check, Coffee, Heart, ShoppingBasket, Star, Store } from 'lucide-react';
import {
  cafeActions,
  cafeGoal,
  cafeMenu,
  cafeReward,
  cafeShifts,
  cafeTitle,
  earlyLimit,
  fullBonus,
  ingredients,
  shiftTurns,
  upgrades,
  type CafeMove,
} from '@/lib/cafe';
import { Avatar } from './bits';
import { NextStep } from './expanded';
import type { Context } from './play';

export function CafeScore({ m }: Context) {
  return (
    <span className="headMini" aria-label={m.score + ' hearts, goal ' + cafeGoal}>
      <Heart size={16} fill="#fa628d" color="#ca3b68" />
      {m.score}
      {m.score >= cafeGoal ? <Check size={16} color="#19775d" aria-label="Goal reached" /> : ' / ' + cafeGoal}
    </span>
  );
}

function Ingredient({ id, missing = false }: { id: number; missing?: boolean }) {
  const name = ingredients[id];
  return (
    <span className={missing ? 'ccUnit ccMissing' : 'ccUnit'} title={name + (missing ? ' needed' : '')}>
      <svg
        viewBox="0 0 32 32"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {id === 0 ? (
          <g stroke="#316493">
            <path fill="#dbf8ff" d="M10 3h12v4l4 5v16H6V12l4-5z" />
            <path fill="#85cfff" d="M6 12h14v16H6zm14 0-4-5h6l4 5v16h-6z" />
            <path d="M10 7h12m-2 5h6" fill="none" />
            <path d="M13 15q-7 9 0 9t0-9" fill="white" stroke="none" />
          </g>
        ) : id === 1 ? (
          <g stroke="#633228">
            <ellipse cx="16" cy="16" rx="10" ry="14" transform="rotate(35 16 16)" fill="#b36c48" />
            <path d="M23 5C11 8 22 24 9 27" fill="none" strokeWidth="3" />
            <path d="M8 13q1-4 5-5" fill="none" stroke="#ffd29d" />
          </g>
        ) : id === 2 ? (
          <g stroke="#a32a51">
            <path d="M16 8C2 3 0 17 13 28q3 3 6 0C32 17 30 3 16 8Z" fill="#ff6686" />
            <path d="m16 6 4-4 1 4 5-1-4 6-6-2-5 3-5-7 6 1V2z" fill="#8fd56f" stroke="#36814a" />
            <path d="m10 16 1 1m5-3v1m5 1-1 1m-4 4v1" stroke="#ffe5b5" strokeWidth="2.6" />
          </g>
        ) : id === 3 ? (
          <g stroke="#64365b" transform="rotate(18 16 16)">
            <rect x="6" y="3" width="20" height="26" rx="2" fill="#975c4b" />
            <path d="M16 3v15M6 10h20" fill="none" />
            <path d="M6 17q5-5 12 0t8 0v12H6z" fill="#ca92ec" />
            <path d="M11 21h9" stroke="#ffdfa6" strokeWidth="3" />
          </g>
        ) : (
          <g stroke="#955125">
            <path d="M3 22q-1-18 13-12 14-6 13 12-3-5-8-3l-5 2-5-2q-5-2-8 3z" fill="#ffbc67" />
            <path d="M6 15q1-10 10-5 9-5 10 5l-6 6h-8z" fill="#ffab4a" />
            <path d="M10 10Q16 2 22 10l-3 11h-6z" fill="#ffd674" />
            <path d="M14 12h3" stroke="#fff3bf" />
          </g>
        )}
      </svg>
    </span>
  );
}

function Perks({ names }: { names: string[] }) {
  if (!names.length) return null;
  return (
    <details className="ccUpgrades">
      <summary>Our upgrades · {names.length}</summary>
      {names.map((n) => (
        <p key={n}>
          <strong>{n}</strong> · {upgrades.flat().find((u) => u.name === n)!.effect}
        </p>
      ))}
    </details>
  );
}
export function CafeGame(ctx: Context) {
  const { m, room, local, seat, send, busy } = ctx;
  const s = m.cafe!,
    summary = s.log.at(-1);
  if (m.finished)
    return (
      <div className="ccWrap ccReceipt" role="status">
        <img src="/art/cafe.webp" alt="" width="220" height="109" />
        <h2>{cafeTitle(m.score)}</h2>
        <strong>
          {s.served} of 40 orders · {m.score} hearts
        </strong>
        <p>
          {m.score >= cafeGoal
            ? 'You earned a spot in the town guide!'
            : 'Try another opening week to earn 100 hearts.'}
        </p>
        <div className="ccHistory">
          {s.log.map((e, i) => (
            <div key={i}>
              <span>{e.title}</span>
              <b>{e.served}/5</b>
              <Heart size={15} fill="#ff83a7" color="#cf4067" />
              {e.hearts}
            </div>
          ))}
        </div>
        <Perks names={s.perks} />
      </div>
    );
  if (m.revealed && summary)
    return (
      <div className="ccWrap ccReceipt">
        <div className="ccBanner">
          <Coffee size={19} />
          {summary.title}
        </div>
        <h2 role="status">{summary.served === 5 ? 'Full house!' : 'That’s closing time!'}</h2>
        <div className="ccBill">
          <strong>{summary.served} of 5 orders served</strong>
          <span>{s.rush ? 'Gold order served early' : 'Gold bonus missed'}</span>
          {summary.served === 5 && <span>Full house bonus · +{fullBonus(s)}</span>}
          <b>
            Shift total <Heart size={18} color="#cf4067" fill="#fa7399" />
            {summary.hearts}
          </b>
        </div>
        <div className="ccPrompt">
          <strong>Coffee break</strong>
          <p>{s.breakPrompt}</p>
        </div>
        <NextStep {...ctx} />
      </div>
    );
  const barista = room.players[m.turn],
    mine = local || seat === m.turn;
  const actions = cafeActions(m);
  const choose = (action: CafeMove['action'], index: number) =>
    send({ type: 'cafe', step: s.step, action, index });
  const early = s.moves < earlyLimit && !s.rush;
  return (
    <div className="ccWrap">
      <div className="ccBanner">
        <Store size={17} />
        {cafeShifts[m.round][0]}
        <b>{s.upgrade ? 'Upgrade' : 'Turn ' + (s.moves + 1) + ' / ' + shiftTurns}</b>
      </div>
      <div className="ccTurn" role="status">
        <Avatar index={barista.avatar} size={26} />
        <strong>{mine && !local ? 'Your turn' : barista.name + '’s turn'}</strong>
        {s.last && <small>{s.last}</small>}
      </div>
      {s.upgrade ? (
        <div className="ccPerk">
          <Store size={40} color="#9d5b32" fill="#ffe2a7" />
          <h2>Time for an upgrade</h2>
          <p>Choose a free perk together. It stays until closing night.</p>
          {upgrades[s.perks.length].map((u, i) => (
            <button key={i} onClick={() => choose('perk', i)} disabled={busy || !mine}>
              <Star size={23} color="#b07519" fill="#ffd76d" />
              <div>
                <strong>{u.name}</strong>
                <p>{u.effect}</p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <>
          <p className="ccGuide">
            {s.moves === shiftTurns - 1
              ? 'Last turn! Serve one more order.'
              : mine
                ? 'Serve a ready order or take one basket.'
                : 'Plan together while ' + barista.name + ' chooses.'}
          </p>
          <div className="ccPantry" role="group" aria-label="Shared pantry">
            {s.pantry.map((qty, i) => (
              <div key={i}>
                <div>
                  <Ingredient id={i} />
                  <b>{qty}</b>
                </div>
                {ingredients[i]}
              </div>
            ))}
          </div>
          <div className="ccLabel">
            <strong>Orders</strong>
            <span>
              {early ? (
                <>
                  <Bell size={14} /> Gold +{s.perks.includes('Brass bell') ? 5 : 2} by turn {earlyLimit}
                </>
              ) : s.rush ? (
                'Gold bonus earned'
              ) : (
                'Full house +' + fullBonus(s)
              )}
            </span>
          </div>
          <div className="ccOrders">
            {s.menu.map((t, i) => {
              const { name, needs } = cafeMenu[t.id],
                ready = actions.some((a) => a.action === 'serve' && a.index === i);
              const hot = early && s.gold === i;
              const reward = cafeReward(s, i);
              const missing = needs.filter((n) => s.pantry[n] < 1);
              const label = t.served
                ? name + ' served'
                : (hot ? 'Gold order, ' : '') +
                  name +
                  ', ' +
                  needs.map((v) => ingredients[v]).join(', ') +
                  ', ' +
                  reward +
                  ' hearts, ' +
                  (ready ? 'ready' : 'needs ' + missing.map((n) => ingredients[n]).join(', '));
              return (
                <button
                  key={i}
                  className={(ready ? 'ccReady ' : t.served ? 'ccServed ' : '') + (hot ? 'ccRush' : '')}
                  disabled={!mine || busy || !ready}
                  aria-label={label}
                  onClick={() => choose('serve', i)}
                >
                  <span>
                    {hot && <Bell size={13} />} {name}
                  </span>
                  {t.served ? (
                    <b>
                      <Check size={17} />
                      Served
                    </b>
                  ) : (
                    <>
                      <span className="ccLine">
                        {needs.map((n) => (
                          <Ingredient key={n} id={n} missing={s.pantry[n] === 0} />
                        ))}
                      </span>
                      <span className="ccPay">
                        <Heart size={13} fill="currentColor" />
                        {reward}
                      </span>
                      <b>{ready ? 'Serve' : 'Prep'}</b>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {s.moves < shiftTurns - 1 && (
            <>
              <div className="ccLabel">
                <strong>Restock</strong>
                <small>One basket per turn</small>
              </div>
              <div className="ccBaskets">
                {s.baskets.map((b, i) => (
                  <button
                    key={i}
                    disabled={busy || !mine || b.taken}
                    className={b.taken ? 'ccUsed' : ''}
                    onClick={() => choose('take', i)}
                    aria-label={
                      'Basket ' +
                      (i + 1) +
                      ', ' +
                      (b.taken ? 'taken' : b.items.map((n) => ingredients[n]).join(', '))
                    }
                  >
                    {b.taken ? (
                      <>
                        <Check size={16} /> Taken
                      </>
                    ) : (
                      <>
                        <ShoppingBasket size={17} />
                        <span className="ccLine">
                          {b.items.map((n, j) => (
                            <Ingredient key={j} id={n} />
                          ))}
                        </span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="ccNote">
            Red rings show missing ingredients. Serve all five for +{fullBonus(s)} hearts.
          </p>
        </>
      )}
      <Perks names={s.perks} />
    </div>
  );
}
