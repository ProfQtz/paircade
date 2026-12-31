import { toolsForTwo, toolPath } from '@/lib/date-tools';
import { meta } from '@/lib/discovery';
import { Frame, IndexList, Cover } from '../discovery';

const heading = 'Date Night Tools for Couples';
export const metadata = meta(
  '/tools',
  heading,
  'Plan a date, spin a wheel, take a compatibility quiz or write each other a love note. Explore eight interactive tools for couples at home or apart.',
  'date',
);
export default function ToolIndex() {
  return (
    <Frame crumbs={[[heading, '/tools']]}>
      <IndexList name={heading} items={toolsForTwo.map((t) => [t.title, toolPath(t)])} />
      <header className="dLead dtHeading">
        <h1>{heading}</h1>
        <p>One decision for tonight or a list for the next few years. Pick a tool to get started.</p>
      </header>
      <div className="dtIndex">
        {toolsForTwo.map((t, i) => (
          <a key={t.id} href={toolPath(t)}>
            <Cover id={t.hero} priority={i === 0} />
            <div>
              <small>{t.badge}</small>
              <h2>{t.label}</h2>
              <p>{t.intro}</p>
            </div>
          </a>
        ))}
      </div>
      <div className="dRow">
        <h2>Looking for a game?</h2>
        <a href="/games">Browse all games</a>
      </div>
    </Frame>
  );
}
