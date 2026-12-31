import { directoryMeta, shelves } from '@/lib/discovery';
import { gamePath, slugify } from '@/lib/play-links';
import { info } from '@/lib/games';
import { Frame, GameLinks, IndexList } from '../discovery';
export const metadata = directoryMeta;
export default function GameDirectory() {
  return (
    <Frame crumbs={[['Games', '/games']]}>
      <IndexList
        name="Two-player games"
        items={shelves.flatMap((group) => group.games).map((id) => [info(id).title, gamePath(id)])}
      />
      <div className="dLead">
        <h1>Two-player games</h1>
        <p>
          Choose a game to see the rules, try an example and start playing. You can share a screen or invite
          your partner online.
        </p>
        <nav className="dChips" aria-label="Jump to a game category">
          {shelves.map(({ title }) => (
            <a key={title} href={'#' + slugify(title)}>
              {title}
            </a>
          ))}
        </nav>
      </div>
      {shelves.map(({ title, games }) => (
        <section className="dSection" key={title} id={slugify(title)}>
          <div className="dRow">
            <h2>{title}</h2>
            <a href="#top">Back to top</a>
          </div>
          <GameLinks games={games} />
        </section>
      ))}
    </Frame>
  );
}
