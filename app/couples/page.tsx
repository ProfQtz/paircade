import { ToolLinks } from '../tools/links';
import { Frame, IndexList } from '../discovery';
import { themes, collections, collectionPath, collectionHeading } from '@/lib/collections';
import { meta } from '@/lib/discovery';
import { RoundLinks } from './links';
export const metadata = meta(
  '/couples',
  collectionHeading,
  'Explore 500 couples questions, dilemmas and dares for first dates, long-distance calls and nights in. Browse by theme or shuffle a card to play together.',
  'rather',
);
export default function CollectionIndex() {
  return (
    <Frame crumbs={[['Couples questions', '/couples']]}>
      <IndexList name={collectionHeading} items={collections.map((c) => [c.title, collectionPath(c)])} />
      <header className="dLead qTitle">
        <h1>{collectionHeading}</h1>
        <p>
          Got five minutes or a whole evening? Open a collection and shuffle a card, or pick ten prompts on a
          theme. Take turns reading them aloud, in person or on a call.
        </p>
      </header>
      {themes.map((group) => (
        <section className="qTheme" key={group.title}>
          <h2>{group.title}</h2>
          <p>{group.description}</p>
          <RoundLinks items={group.items} />
        </section>
      ))}
      <ToolLinks ids={['questions', 'compatibility', 'notes', 'letters']} />
      <div className="dRow">
        <h2>Planning a longer date?</h2>
        <a href="/guides">Browse date night ideas</a>
      </div>
    </Frame>
  );
}
