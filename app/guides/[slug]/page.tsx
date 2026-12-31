import { toolForGuide } from '@/lib/date-tools';
import { ToolSuggestion } from '../../tools/links';
import { RoundSuggestions } from '../../couples/links';
import { collectionsForGuide } from '@/lib/collections';
import { notFound } from 'next/navigation';
import { ListVideo } from 'lucide-react';
import { info } from '@/lib/games';
import { playlists } from '@/lib/night';
import { brandName, publisher } from '@/lib/brand';
import { absolute } from '@/lib/web-address';
import { gamePath, launchPath, playlistPath } from '@/lib/play-links';
import { guideMeta, guideAt, relatedGuides, guidePath, missingMeta, art, minutes } from '@/lib/discovery';
import { Cover, Frame, GuideLinks, Questions, Structured } from '../../discovery';

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const guide = guideAt((await params).slug);
  return guide ? guideMeta(guide) : missingMeta;
}
export default async function GuidePage({ params }: Props) {
  const guide = guideAt((await params).slug);
  if (!guide) notFound();
  const path = guidePath(guide);
  const more = relatedGuides(guide);
  return (
    <Frame
      crumbs={[
        ['Date ideas', '/guides'],
        [guide.title, path],
      ]}
    >
      <Structured
        data={{
          '@type': 'Article',
          headline: guide.title,
          description: guide.description,
          inLanguage: 'en-GB',
          author: { '@type': 'Organization', name: brandName, url: absolute('/') },
          publisher,
          mainEntityOfPage: absolute(path),
          url: absolute(path),
          image: absolute(art(guide.hero)),
        }}
      />
      <article>
        <header className="dHero dStory">
          <div>
            <h1>{guide.title}</h1>
            <p>{guide.intro}</p>
          </div>
          <Cover id={guide.hero} priority />
        </header>
        <div className="dBody">
          {guide.sections.map(({ heading, body, prompts, picks }) => {
            const list = playlists.find((p) => p.games.join(',') === picks.map((x) => x.id).join(','));
            return (
              <section key={heading}>
                <h2>{heading}</h2>
                <p>{body}</p>
                {prompts && (
                  <ul>
                    {prompts.map((prompt) => (
                      <li key={prompt}>{prompt}</li>
                    ))}
                  </ul>
                )}
                {picks.map(({ id, reason }) => (
                  <div className="dPick" key={id}>
                    <a href={gamePath(id)}>
                      <Cover id={id} />
                      <h3>{info(id).title}</h3>
                    </a>
                    <p>{reason}</p>
                    <span>
                      {minutes(id)}{' '}
                      <a className="dAction" href={launchPath(id)} aria-label={'Play ' + info(id).title}>
                        Play now
                      </a>
                    </span>
                  </div>
                ))}
                {list && (
                  <a className="dCta" href={playlistPath(list.id)}>
                    <ListVideo size={19} />
                    Play {list.title}
                  </a>
                )}
              </section>
            );
          })}
          <ToolSuggestion tool={toolForGuide(guide.slug)} />
          <Questions faq={guide.faq} />
        </div>
      </article>
      <RoundSuggestions items={collectionsForGuide(guide.slug)} />
      <section>
        <div className="dRow">
          <h2>More date ideas</h2>
          <a href="/guides">All guides</a>
        </div>
        <GuideLinks items={more} />
      </section>
    </Frame>
  );
}
