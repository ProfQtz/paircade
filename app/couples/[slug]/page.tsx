import { toolById } from '@/lib/date-tools';
import { ToolSuggestion } from '../../tools/links';
import { notFound } from 'next/navigation';
import { BookOpen, ListOrdered, Gamepad2 } from 'lucide-react';
import { collectionAt, collectionPath, relatedCollections, countCards } from '@/lib/collections';
import { makeCards } from '@/lib/prompt-picker';
import { brandName, publisher } from '@/lib/brand';
import { absolute } from '@/lib/web-address';
import { art, meta, missingMeta, relatedGuide, guidePath } from '@/lib/discovery';
import { info } from '@/lib/games';
import { gamePath } from '@/lib/play-links';
import { Frame, Structured, Questions, Cover } from '../../discovery';
import { Picker } from '../picker';
import { RoundSuggestions } from '../links';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const c = collectionAt((await params).slug);
  if (!c) return missingMeta;
  const details = meta(collectionPath(c), c.title, c.description, c.game);
  return { ...details, openGraph: { ...details.openGraph, type: 'article' as const } };
}
export default async function QuestionPage({ params }: Props) {
  const c = collectionAt((await params).slug);
  if (!c) notFound();
  const path = collectionPath(c),
    game = info(c.game),
    guide = relatedGuide(c.game);
  const cards = makeCards(c.sections);
  const groups = c.sections.map((section, i) => ({
    ...section,
    start: 1 + c.sections.slice(0, i).reduce((n, s) => n + s.cards.length, 0),
    anchor: 'round-' + (i + 1),
  }));
  return (
    <Frame
      crumbs={[
        ['Couples questions', '/couples'],
        [c.short, path],
      ]}
    >
      <Structured
        data={{
          '@type': 'Article',
          headline: c.title,
          description: c.description,
          inLanguage: 'en-GB',
          author: { '@type': 'Organization', name: brandName, url: absolute('/') },
          publisher,
          mainEntityOfPage: absolute(path),
          url: absolute(path),
          image: absolute(art(c.game)),
          articleSection: groups.map((g) => g.heading),
        }}
      />
      <article>
        <div className="qHero">
          <header>
            <h1>{c.title}</h1>
            <p>{c.intro}</p>
            <a href="#topics">
              <ListOrdered size={18} aria-hidden />
              Browse all {countCards(c)} cards
            </a>
          </header>
          <Picker key={c.slug} cards={cards} split={c.game === 'dare'} />
        </div>
        <div className="qArticle">
          <aside>
            <nav className="qToc" id="topics" aria-label="Jump to a theme">
              <h2>Pick a theme</h2>
              {groups.map((g) => (
                <a key={g.anchor} href={'#' + g.anchor}>
                  <span>
                    {g.start}–{g.start + g.cards.length - 1}
                  </span>
                  {g.heading}
                </a>
              ))}
            </nav>
          </aside>
          <div className="qLists">
            <div className="qHow">
              <h2>How to play</h2>
              <p>{c.how}</p>
            </div>
            {groups.map((g) => (
              <section key={g.anchor} id={g.anchor}>
                <h2>{g.heading}</h2>
                <p>{g.hint}</p>
                <ol start={g.start}>
                  {g.cards.map((card, i) => (
                    <li key={card} id={'prompt-' + (i + g.start)}>
                      {card}
                    </li>
                  ))}
                </ol>
                <a href="#topics" className="qReturn">
                  Back to themes
                </a>
              </section>
            ))}
            <ToolSuggestion
              tool={toolById(
                ['quiz', 'know', 'flags'].includes(c.game)
                  ? 'compatibility'
                  : c.game === 'together'
                    ? 'ideas'
                    : 'questions',
              )}
            />
            <h2>Playing together</h2>
            <Questions faq={c.faq} />
            <div className="qExtras">
              <a href={gamePath(c.game)}>
                <Cover id={c.game} />
                <span>
                  <small>
                    <Gamepad2 size={18} />
                    Related game
                  </small>
                  <strong>{game.title}</strong>
                </span>
              </a>
              <a href={guidePath(guide)}>
                <span>
                  <small>
                    <BookOpen size={17} />
                    Date idea
                  </small>
                  <strong>{guide.title}</strong>
                </span>
              </a>
            </div>
          </div>
        </div>
      </article>
      <RoundSuggestions items={relatedCollections(c.game)} />
    </Frame>
  );
}
