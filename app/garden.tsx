'use client';

import { useState } from 'react';
import { Droplet, Flower2, Leaf, Sprout, Sun, Trophy } from 'lucide-react';
import {
  bedCells,
  bedOwner,
  flowers,
  gardenGain,
  gardenSize,
  nextFlower,
  seasonLength,
  seasons,
  type GardenMove,
} from '@/lib/garden';
import type { Context } from './play';

const weather = [Sprout, Sun, Leaf];
const beds = Array.from({ length: 9 }, (_, i) => i);
const address = (cell: number) => 'ABCDEF'[cell % 6] + (1 + Math.floor(cell / 6));

// Shared silhouettes keep the tray and planted flowers recognisable at phone sizes.
function Bloom({ kind }: { kind: number }) {
  const tulip = kind === 0;
  const petals = [0, 8, 5, 10][kind];
  const petal = ['#ff739a', '#fffef7', '#b696ff', '#ffcb43'][kind];
  const edge = ['#af315e', '#b88655', '#7143ad', '#cc6709'][kind];
  return (
    <svg className="grBloom" aria-hidden="true" viewBox="0 0 48 48">
      <ellipse cx="24" cy="43" rx="14" ry="3.2" fill="#1c6543" opacity=".15" />
      <g fill="#72d676" stroke="#308860" strokeWidth="2.2" strokeLinejoin="round">
        <path d="M24 42v-13" strokeWidth="4" />
        <path d="M24 43Q10 44 8 32Q20 31 24 43ZM24 43Q37 44 40 32Q28 31 24 43Z" />
      </g>
      <g stroke={edge} fill={petal} strokeWidth="1.8" strokeLinejoin="round">
        {tulip ? (
          <>
            <path d="M13 19 24 3 35 19" fill="#ffb1be" />
            <path d="M8 6Q19 9 24 16Q29 9 40 6C43 24 36 33 24 33S5 24 8 6Z" />
            <path d="M12 12 17 15" stroke="#ffc7db" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : (
          <>
            {Array.from({ length: petals }, (_, i) => (
              <ellipse
                key={i}
                transform={'rotate(' + (360 * i) / petals + ' 24 19)'}
                cx="24"
                cy="10"
                rx={kind === 2 ? 9 : 5.3}
                ry="8.5"
              />
            ))}
            <circle cx="24" cy="19" r="10" fill={kind === 3 ? '#ffae61' : '#ffe36f'} />
          </>
        )}
      </g>
      <g transform={tulip ? 'translate(0 3)' : undefined} fill="#512840">
        <ellipse cx="19" cy="18" rx="1.55" ry="2.1" />
        <ellipse cx="29" cy="18" rx="1.55" ry="2.1" />
        <path d="M22 21q2 3 4 0" stroke="#512840" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <circle cx="17.5" cy="21.5" r="1.5" fill="#fa8c8b" />
        <circle cx="30.5" cy="21.5" r="1.5" fill="#fa8c8b" />
      </g>
    </svg>
  );
}

export function GardenScore({ m }: Context) {
  return (
    <span className="headMini" aria-label={m.garden!.count + ' of ' + gardenSize + ' planted'}>
      <Flower2 size={17} color="#189370" /> {m.garden!.count} / {gardenSize}
    </span>
  );
}

export function GardenGame(ctx: Context) {
  return <Planting key={ctx.m.key + '-' + ctx.m.garden!.count} {...ctx} />;
}

function Planting({ m, room, send, local, seat, busy }: Context) {
  const g = m.garden!;
  const [flower, choose] = useState(-1);
  const [cell, select] = useState(-1);
  const [water, pour] = useState(false);
  const { turn, finished, winner } = m;
  const active = !finished && (local || turn === seat);
  const canSelect = active && !busy;
  const season = Math.floor(Math.min(g.count, gardenSize - 1) / seasonLength);
  const Weather = weather[season];
  const left = seasonLength - (g.count % seasonLength);
  const name = (i: number) => room.players[i].name;
  const status = finished
    ? winner === -1
      ? 'A perfect tie!'
      : name(winner) + ' wins!'
    : !local && seat === turn
      ? 'Your turn'
      : name(turn) + '’s turn';
  const move: GardenMove = { type: 'garden', cell, flower, water };
  const gain = cell >= 0 && flower >= 0 ? gardenGain(g, turn, move) : null;
  const owners = beds.map((bed) => bedOwner(g, bed));
  const scoreLine = gain
    ? [
        '+1 plant',
        gain.outline && '+3 gold',
        gain.matches && '+' + gain.matches + ' match',
        gain.bed && '+5 bed',
        water && '×2 water',
      ]
        .filter(Boolean)
        .join(' · ')
    : null;
  const instructions = !active
    ? 'Watch your partner plan a move.'
    : flower < 0
      ? cell < 0
        ? 'Pick a flower, then tap an empty patch.'
        : 'Pick a flower to plant in ' + address(cell) + '.'
      : 'Tap an empty patch to preview points.';
  return (
    <div className={'grGame grSeason' + season}>
      <div className="grTop">
        <div className="grSeason">
          {finished ? (
            <>
              <Trophy size={17} /> Garden complete
            </>
          ) : (
            <>
              <Weather size={17} /> {seasons[season]} · {left} {left === 1 ? 'turn' : 'turns'} left
            </>
          )}
        </div>
        <h2 role="status">{status}</h2>
        <div className="grScores">
          {room.players.map((p, i) => (
            <div key={i} className={'grOwner' + i + ((finished ? winner : turn) === i ? ' grActive' : '')}>
              <i className="grMark" />
              <strong>{p.name}</strong>
              {!finished && g.water[i] && (
                <Droplet size={14} fill="#85d9ff" color="#2677bd" aria-label="Water ready" />
              )}
              {g.last && i !== turn && <small aria-label="Last move">+{g.last.points}</small>}
              <b>{m.points[i]}</b>
            </div>
          ))}
        </div>
      </div>
      {!finished && (
        <div className="grTray">
          <div className="grMarket" role="group" aria-label="Flower tray">
            {g.market.map((f) => (
              <button key={f} aria-pressed={flower === f} disabled={!canSelect} onClick={() => choose(f)}>
                <Bloom kind={f} />
                {flowers[f]}
              </button>
            ))}
            <span title="This flower replaces your pick" aria-label={'Next up, ' + flowers[nextFlower(g)]}>
              <Bloom kind={nextFlower(g)} />
              Next
            </span>
          </div>
          <p className="grHint" aria-live="polite">
            {scoreLine || instructions}
          </p>
        </div>
      )}
      <section className="grBoard" aria-label="Garden patches">
        {beds.map((bed) => (
          <div
            key={bed}
            className={'grBed grOwner' + owners[bed]}
            role="group"
            aria-label={'Bed ' + (bed + 1) + (owners[bed] < 0 ? '' : ' won by ' + name(owners[bed]))}
          >
            {bedCells(bed).map((i) => {
              const plant = g.cells[i];
              const target = g.targets[i];
              const preview = i === cell && flower >= 0;
              const label = plant
                ? flowers[plant.flower] + ', ' + name(plant.owner)
                : target >= 0
                  ? 'golden ' + flowers[target] + ' patch'
                  : 'empty patch';
              const style = plant
                ? ' grPlanted grOwner' + plant.owner
                : target >= 0
                  ? ' grGold' + (target === flower ? ' grFit' : '')
                  : '';
              return (
                <button
                  key={i}
                  disabled={!!plant || !canSelect}
                  aria-label={address(i) + ', ' + label}
                  aria-pressed={cell === i}
                  onClick={() => select(i)}
                  className={'grCell' + style + (g.last?.cell === i ? ' grLast' : '')}
                >
                  {plant ? (
                    <>
                      <Bloom kind={plant.flower} />
                      <i className="grMark" />
                    </>
                  ) : preview ? (
                    <Bloom kind={flower} />
                  ) : target >= 0 ? (
                    <Bloom kind={target} />
                  ) : (
                    <span>+</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </section>
      {finished ? (
        <section className="grFinal" aria-label="Garden highlights">
          {room.players.map((p, i) => {
            const won = owners.filter((owner) => owner === i).length;
            return (
              <div key={i}>
                <strong>{p.name}</strong>
                <p>
                  {won} {won === 1 ? 'bed' : 'beds'} won · Best move +{g.best[i]}
                </p>
              </div>
            );
          })}
        </section>
      ) : (
        <div className="grControls">
          <div className="grActions">
            <button
              className={left <= 2 ? 'grWater grLastChance' : 'grWater'}
              disabled={!canSelect || !g.water[turn]}
              aria-pressed={water}
              onClick={() => pour(!water)}
            >
              <Droplet size={17} fill={water ? '#acdcff' : 'none'} />
              {g.water[turn] ? 'Water ×2' : 'Used'}
            </button>
            <button className="btn purple" disabled={!canSelect || !gain} onClick={() => send(move)}>
              {active ? (gain ? 'Plant · +' + gain.total : 'Plant') : 'Waiting…'}
            </button>
          </div>
          <p className="grGuide">
            Match a gold patch <b>+3</b> or a neighbour <b>+2</b>.<br />
            Own 3 in a bed <b>+5</b>.{' '}
            {left <= 2 && g.water[turn] && active ? 'Last chance to water!' : 'Water once per season.'}
          </p>
        </div>
      )}
    </div>
  );
}
