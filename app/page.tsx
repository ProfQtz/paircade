import { brandName, productName, publisher } from '@/lib/brand';
import { ToolLinks } from './tools/links';
import { RoundLinks } from './couples/links';
import { featuredCollections, totalCards } from '@/lib/collections';
import ArcadeHome from './arcade-home';
import { GuideLinks, Questions, Structured } from './discovery';
import { guideAt, homeMeta, art } from '@/lib/discovery';
import { absolute } from '@/lib/web-address';
import { gamePath } from '@/lib/play-links';

export const metadata = homeMeta;
const questions = [
  {
    question: 'How do we play together from different places?',
    answer: (
      <>
        Choose a game, create a room and send your partner the invite link. They can also select Join room and
        enter the eight-character code. Rooms have space for just the two of you.
      </>
    ),
  },
  {
    question: 'What can we play on one phone?',
    answer: (
      <>
        Try <a href={gamePath('four')}>Four in a Row</a> on the table between you, or take turns drawing half
        a creature in <a href={gamePath('pixel')}>Pixel Pals</a>. Pick your game and choose Play on one
        device.
      </>
    ),
  },
  {
    question: 'Which game should we start a video date with?',
    answer: (
      <>
        Keep your call open and try a round of <a href={gamePath('sprint')}>Sketch Sprint</a>. Draw an inside
        joke for your partner to guess. For a quieter start, try{' '}
        <a href={gamePath('rather')}>Would You Rather</a> or write each other{' '}
        <a href={gamePath('notes')}>Love Notes</a>.
      </>
    ),
  },
  {
    question: 'Can we plan a whole date night?',
    answer: (
      <>
        Pick a three-game playlist at the top of the arcade. Swap any game before you start, or follow one of
        our <a href="/guides/virtual-date-night-ideas">virtual date night plans</a>.
      </>
    ),
  },
];
export default function Home() {
  return (
    <ArcadeHome>
      <Structured
        data={{
          '@type': 'WebSite',
          name: brandName,
          alternateName: productName,
          publisher,
          url: absolute('/'),
          description: homeMeta.description,
          image: absolute(art('sunset')),
          inLanguage: 'en-GB',
        }}
      />
      <section className="homeGuide">
        <div className="dRow">
          <h2>Date night tools</h2>
          <a href="/tools">All eight tools</a>
        </div>
        <ToolLinks ids={['ideas', 'compatibility', 'wheel', 'letters']} />
        <div className="dRow">
          <h2>Date night ideas</h2>
          <a href="/guides">All guides</a>
        </div>
        <GuideLinks
          items={[
            'long-distance-games',
            'virtual-date-night-ideas',
            'games-on-one-phone',
            'games-to-play-over-text',
            'competitive-games-for-couples',
            'indoor-date-night-ideas',
          ].map((slug) => guideAt(slug)!)}
        />
        <div className="dRow">
          <h2>Questions for couples</h2>
          <a href="/couples">Explore all {totalCards} cards</a>
        </div>
        <RoundLinks items={featuredCollections} />
        <div className="dRow">
          <h2>Playing together</h2>
          <a href="/games">Game rules and tips</a>
        </div>
        <Questions faq={questions} />
      </section>
    </ArcadeHome>
  );
}
