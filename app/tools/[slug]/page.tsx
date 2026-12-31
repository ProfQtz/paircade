import { notFound } from 'next/navigation';
import { toolAt, toolPath, type ToolId } from '@/lib/date-tools';
import { absolute } from '@/lib/web-address';
import { art, meta, guideAt, guidePath, missingMeta } from '@/lib/discovery';
import { collectionFor, collectionPath } from '@/lib/collections';
import { publisher } from '@/lib/brand';
import { Frame, GameLinks, Structured, Questions } from '../../discovery';
import { ToolLinks } from '../links';
import { Letters, Notes, Compatibility, QuestionsPicker } from '../connection';
import { DateIdeas, DateWheel, DateBingo } from '../planning';
import { BucketList } from '../bucket';
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const t = toolAt((await params).slug);
  return t ? meta(toolPath(t), t.title, t.description, t.hero) : missingMeta;
}
const renderTool: Record<ToolId, React.ComponentType> = {
  ideas: DateIdeas,
  compatibility: Compatibility,
  letters: Letters,
  notes: Notes,
  wheel: DateWheel,
  bingo: DateBingo,
  bucket: BucketList,
  questions: QuestionsPicker,
};
export default async function ToolPage({ params }: Props) {
  const t = toolAt((await params).slug);
  if (!t) notFound();
  const Tool = renderTool[t.id],
    collection = collectionFor(t.rounds)!;
  return (
    <Frame
      crumbs={[
        ['Date night tools', '/tools'],
        [t.label, toolPath(t)],
      ]}
    >
      <Structured
        data={{
          '@type': 'WebApplication',
          name: t.title,
          description: t.description,
          publisher,
          applicationCategory: 'EntertainmentApplication',
          operatingSystem: 'Web browser',
          url: absolute(toolPath(t)),
          image: absolute(art(t.hero)),
          inLanguage: 'en-GB',
        }}
      />
      <article className="dtArticle">
        <header className="dtHeading">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </header>
        <div className="dtWorkbench">
          <Tool key={t.slug} />
        </div>
        <section className="dtAdvice">
          <h2>Trying it together</h2>
          <Questions faq={t.tips.map(([question, answer]) => ({ question, answer }))} />
          <ul>
            {t.guides.map((slug) => {
              const g = guideAt(slug)!;
              return (
                <li key={slug}>
                  <a href={guidePath(g)}>{g.title}</a>
                </li>
              );
            })}
            <li>
              <a href={collectionPath(collection)}>{collection.title}</a>
            </li>
          </ul>
        </section>
      </article>
      <section className="dtRelated">
        <div className="dRow">
          <h2>Games to try together</h2>
          <a href="/games">All games</a>
        </div>
        <GameLinks games={t.games} />
      </section>
      <section>
        <div className="dRow">
          <h2>More for your date</h2>
          <a href="/tools">All tools</a>
        </div>
        <ToolLinks ids={t.more} />
      </section>
    </Frame>
  );
}
