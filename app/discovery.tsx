import {
  MessagesSquare,
  WandSparkles,
  BookHeart,
  Clock3,
  Gamepad2,
  ChevronRight,
  Play,
  UsersRound,
} from 'lucide-react';
import { brandName, productName } from '@/lib/brand';
import { Signature, Wordmark } from './brand';
import { absolute } from '@/lib/web-address';
import { info, type GameId } from '@/lib/games';
import { gamePath, launchPath } from '@/lib/play-links';
import { art, guidePath, minutes, type Guide } from '@/lib/discovery';

type Crumb = [string, string];
const root: Crumb = [productName, '/'];
export function Structured({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c'),
      }}
    />
  );
}
export function IndexList({ name, items }: { name: string; items: Crumb[] }) {
  return (
    <Structured
      data={{
        '@type': 'ItemList',
        name,
        itemListElement: items.map(([label, path], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: label,
          url: absolute(path),
        })),
      }}
    />
  );
}
export function Frame({ crumbs, children }: { crumbs: Crumb[]; children: React.ReactNode }) {
  const trail = [root, ...crumbs];
  return (
    <div className="discover" id="top">
      <header className="siteHead">
        <div className="wrap headRow">
          <a className="brand" href="/" aria-label={brandName + ' home'}>
            <Wordmark />
          </a>
          <nav aria-label={'Explore ' + productName}>
            <a href="/games">
              <Gamepad2 size={20} /> Games
            </a>
            <a className="qNav" href="/couples">
              <MessagesSquare size={20} /> Questions
            </a>
            <a className="dtNav" href="/tools">
              <WandSparkles size={19} /> Tools
            </a>
            <a href="/guides" className="dGuideNav">
              <BookHeart size={20} /> Date ideas
            </a>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <Structured
          data={{
            '@type': 'BreadcrumbList',
            itemListElement: trail.map(([name, path], i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name,
              item: absolute(path),
            })),
          }}
        />
        <nav className="dCrumbs" aria-label="Breadcrumb">
          {trail.map(([label, path], i) =>
            i === trail.length - 1 ? (
              <span key={path} aria-current="page">
                {label}
              </span>
            ) : (
              <a key={path} href={path}>
                {label}
                <ChevronRight size={15} aria-hidden="true" />
              </a>
            ),
          )}
        </nav>
        {children}
      </main>
      <footer className="wrap">
        <a href="/">
          <Signature />
        </a>
        <a className="qFooter" href="/tools">
          Date night tools
        </a>
        <a className="qFooter" href="/guides">
          Date ideas
        </a>
        <a className="qFooter" href="/couples">
          Questions for couples
        </a>
      </footer>
    </div>
  );
}
export function Cover({ id, priority = false }: { id: GameId; priority?: boolean }) {
  return (
    <img
      src={art(id)}
      srcSet={'/art/small/' + id + '.webp 368w, ' + art(id) + ' 623w'}
      sizes={
        priority
          ? '(max-width: 760px) 92vw, 520px'
          : '(max-width: 620px) 43vw, (max-width: 940px) 40vw, 360px'
      }
      width="623"
      height="308"
      alt=""
      fetchPriority={priority ? 'high' : undefined}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
export function GameLinks({ games }: { games: GameId[] }) {
  return (
    <div className="dGames">
      {games.map((id) => (
        <a key={id} href={gamePath(id)}>
          <Cover id={id} />
          <div>
            <strong>{info(id).title}</strong>
            <span>
              <Clock3 size={15} />
              {minutes(id)}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
export function GuideLinks({ items }: { items: readonly Guide[] }) {
  return (
    <div className="dGuides">
      {items.map((g) => (
        <a key={g.slug} href={guidePath(g)}>
          <Cover id={g.hero} />
          <h3>{g.title}</h3>
        </a>
      ))}
    </div>
  );
}
export function GameLaunch({ id }: { id: GameId }) {
  return (
    <a className="dCta" href={launchPath(id)}>
      <Play size={18} fill="currentColor" />
      Play together
    </a>
  );
}
export function GameDetails({ id, count }: { id: GameId; count?: string }) {
  return (
    <div className="dDetails">
      <span>
        <UsersRound size={17} />2 players
      </span>
      <span>
        <Clock3 size={16} />
        {minutes(id)}
      </span>
      {count && <span>{count}</span>}
    </div>
  );
}
export function Questions({ faq }: { faq: readonly { question: string; answer: React.ReactNode }[] }) {
  return (
    <div className="dFAQ">
      {faq.map(({ question, answer }) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
