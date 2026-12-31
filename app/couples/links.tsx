import { Cover } from '../discovery';
import { collectionPath, type Collection, countCards } from '@/lib/collections';
export function RoundLinks({ items }: { items: readonly Collection[] }) {
  return (
    <div className="qLinks">
      {items.map((c) => (
        <a key={c.slug} href={collectionPath(c)}>
          <Cover id={c.game} />
          <div>
            <span>{countCards(c)} cards</span>
            <strong>{c.short}</strong>
          </div>
        </a>
      ))}
    </div>
  );
}
export function RoundSuggestions({ items }: { items: readonly Collection[] }) {
  return (
    <section>
      <div className="dRow">
        <h2>More questions for two</h2>
        <a href="/couples">All collections</a>
      </div>
      <RoundLinks items={items} />
    </section>
  );
}
