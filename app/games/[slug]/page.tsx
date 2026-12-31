import { toolForGame } from '@/lib/date-tools';
import { ToolSuggestion } from '../../tools/links';
import { collectionFor, collectionPath } from '@/lib/collections';
import { notFound } from 'next/navigation';
import { Lightbulb, Sparkles } from 'lucide-react';
import { info } from '@/lib/games';
import { editions } from '@/lib/length';
import { gameAt, gamePath, launchPath } from '@/lib/play-links';
import { publisher } from '@/lib/brand';
import { absolute } from '@/lib/web-address';
import { roundsFor, samplesFor } from '@/lib/game-samples';
import { gameTips, gameMeta, art, relatedGames, relatedGuide, guidePath, missingMeta } from '@/lib/discovery';
import { deckSize } from '../../deck-picker';
import { Cover, Frame, GameDetails, GameLaunch, GameLinks, Structured } from '../../discovery';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const id = gameAt((await params).slug);
  return id ? gameMeta(id) : missingMeta;
}
export default async function GamePage({ params }: Props) {
  const id = gameAt((await params).slug);
  if (!id) notFound();
  const collection = collectionFor(id);
  const tool = toolForGame(id);
  const game = info(id),
    tips = gameTips(id),
    edition = editions[id];
  const path = gamePath(id),
    guide = relatedGuide(id),
    samples = samplesFor(id),
    rounds = roundsFor(id);
  return (
    <Frame
      crumbs={[
        ['Games', '/games'],
        [game.title, path],
      ]}
    >
      <Structured
        data={{
          '@type': 'Game',
          name: game.title,
          publisher,
          description: tips.intro,
          url: absolute(path),
          image: absolute(art(id)),
          numberOfPlayers: { '@type': 'QuantitativeValue', value: 2 },
          inLanguage: 'en-GB',
          potentialAction: { '@type': 'PlayAction', target: absolute(launchPath(id)) },
        }}
      />
      <article>
        <section className="dHero">
          <div>
            <GameDetails id={id} count={deckSize(id)} />
            <h1>{game.title}</h1>
            <p>{tips.intro}</p>
            <GameLaunch id={id} />
            <small>Invite your partner or play on one device.</small>
          </div>
          <Cover id={id} priority />
        </section>
        <div className="dRead">
          <div>
            <section className="dHow">
              <h2>How to play</h2>
              {edition ? (
                [
                  [edition.name, edition.min, edition.rules],
                  [edition.classic, game.min, game.rules],
                ].map(([label, min, rules], i) => (
                  <div className="dMode" key={label}>
                    <h3>
                      {label} <span>{min} min</span>
                    </h3>
                    <p>{rules}</p>
                    <a className="dAction" href={launchPath(id, !!i)}>
                      Play {label}
                    </a>
                  </div>
                ))
              ) : (
                <p>{game.rules}</p>
              )}
            </section>
            {rounds && (
              <section className="dSamples">
                <h2>{rounds.title}</h2>
                <p>Pick a theme below and take turns reading aloud. Start the game for a shuffled round.</p>
                {rounds.groups.map(({ name, cards }, i) => (
                  <details open={i === 0} key={name}>
                    <summary>{name}</summary>
                    <ol>
                      {cards.map((card) => (
                        <li key={card}>{card}</li>
                      ))}
                    </ol>
                  </details>
                ))}
                <GameLaunch id={id} />
              </section>
            )}
            {samples.length > 0 && (
              <section className="dSamples">
                <h2>Try these together</h2>
                <ul>
                  {samples.map((sample) => (
                    <li key={sample}>{sample}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <aside>
            <div className="dNote">
              <h3>
                <Lightbulb size={21} />A tip for two
              </h3>
              <p>{tips.tip}</p>
              <h3>
                <Sparkles size={20} />
                For example
              </h3>
              <p>{tips.example}</p>
            </div>
            {tool && <ToolSuggestion tool={tool} />}
            {collection && (
              <a className="qReadMore" href={collectionPath(collection)}>
                <span>Keep talking</span>
                <strong>{collection.title}</strong>
              </a>
            )}
            <a href={guidePath(guide)} className="dFeature">
              <Cover id={guide.hero} />
              <div>
                <span>Date idea</span>
                <strong>{guide.title}</strong>
              </div>
            </a>
          </aside>
        </div>
      </article>
      <section>
        <div className="dRow">
          <h2>Play next</h2>
          <a href="/games">All games</a>
        </div>
        <GameLinks games={relatedGames(id)} />
      </section>
    </Frame>
  );
}
