import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import { renderToStaticMarkup as html } from 'react-dom/server';
import ToolIndex, { metadata as toolsMetadata } from '../app/tools/page';
import ToolPage, { generateMetadata as toolMetadata } from '../app/tools/[slug]/page';
import { toolsForTwo, toolPath } from '../lib/date-tools';
import CollectionIndex, { metadata as collectionMetadata } from '../app/couples/page';
import QuestionPage, { generateMetadata as questionMetadata } from '../app/couples/[slug]/page';
import { collections, collectionPath } from '../lib/collections';
import Home, { metadata as homeMetadata } from '../app/page';
import Directory, { metadata as directoryMetadata } from '../app/games/page';
import Guides, { metadata as guidesMetadata } from '../app/guides/page';
import GamePage, { generateMetadata as gameMetadata } from '../app/games/[slug]/page';
import GuidePage, { generateMetadata as guideMetadata } from '../app/guides/[slug]/page';
import { GET as sitemap } from '../app/sitemap.xml/route';
import { GET as robots } from '../app/robots.txt/route';
import { absolute, protectPrivateResponses } from '../lib/web-address';
import {
  publicPaths,
  guides,
  guidePath,
  relatedGuides,
  gameTips,
  shelves,
  relatedGames,
} from '../lib/discovery';
import { playable, gameSlug, gamePath, readLaunch, launchPath, playlistPath } from '../lib/play-links';
import { editions } from '../lib/length';
import { playlists } from '../lib/night';
import { roundsFor, samplesFor } from '../lib/game-samples';
import { tipsA } from '../lib/play-tips-a';
import { tipsB } from '../lib/play-tips-b';
const pageProps = (slug: string) => ({ params: Promise.resolve({ slug }) });

test('Sitemap and robots point only to clean public content on one origin', async () => {
  const map = sitemap();
  assert.match(map.headers.get('content-type')!, /application\/xml/);
  const urls = [...(await map.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(urls, publicPaths.map(absolute));
  assert.equal(new Set(urls).size, urls.length);
  assert.equal(urls.length, 120);
  for (const path of publicPaths)
    assert.match(path, /^\/(?:(?:games|guides|couples|tools)(?:\/[a-z0-9-]+)?)?$/);
  const instructions = await robots().text();
  assert(instructions.includes('Sitemap: ' + absolute('/sitemap.xml')));
  assert.match(instructions, /Disallow: \/api\//);
  assert(!instructions.includes('?room'));
});

test('Every public game has a single directory listing, examples, usable launch and correct recommendations', () => {
  assert.deepEqual(shelves.flatMap((g) => g.games).sort(), playable.slice().sort());
  assert.deepEqual([...Object.keys(tipsA), ...Object.keys(tipsB)].sort(), playable.slice().sort());
  for (const id of playable) {
    for (const text of Object.values(gameTips(id))) assert(text.length > 38, id);
    assert(readLaunch(launchPath(id).substring(1))?.game === id, id);
    if (editions[id]) assert(readLaunch(launchPath(id, true).substring(1))?.full);
    const more = relatedGames(id);
    assert.equal(new Set(more).size, 4);
    assert(!more.includes(id) && more.every((x) => playable.includes(x)));
    for (const s of samplesFor(id)) assert(s && !s.includes('undefined'));
  }
  for (const list of playlists)
    assert.equal(readLaunch(playlistPath(list.id).substring(1))?.playlist?.id, list.id);
  for (const hash of ['#play=tic', '#play=__proto__', '#playlist=fake', '#games', '#room=PRIVATEX'])
    assert.equal(readLaunch(hash), null);
});

test('All pages render before JavaScript, with unique metadata, structured data and working internal paths', async () => {
  const rows = [
    ['/', homeMetadata, html(Home())],
    ['/couples', collectionMetadata, html(CollectionIndex())],
    ['/tools', toolsMetadata, html(ToolIndex())],
    ['/games', directoryMetadata, html(Directory())],
    ['/guides', guidesMetadata, html(Guides())],
  ] as const;
  const pages = new Map<string, { markup: string; meta: typeof homeMetadata }>();
  for (const [path, meta, markup] of rows) pages.set(path, { markup, meta });
  for (const id of playable) {
    const props = pageProps(gameSlug(id));
    const markup = html(await GamePage(props));
    assert(markup.includes('href="' + launchPath(id) + '"'), id);
    assert(markup.includes('How to play') && markup.includes('For example'));
    pages.set(gamePath(id), { markup, meta: await gameMetadata(props) });
  }
  for (const t of toolsForTwo) {
    const props = pageProps(t.slug);
    const markup = html(await ToolPage(props));
    assert(markup.includes('WebApplication') && markup.includes(t.title), t.id);
    pages.set(toolPath(t), { markup, meta: await toolMetadata(props) });
  }
  for (const guide of guides) {
    const props = pageProps(guide.slug);
    const markup = html(await GuidePage(props));
    if (guide.slug === 'virtual-date-night-ideas')
      assert.equal(markup.match(/href="\/#playlist=/g)?.length, 3);
    pages.set(guidePath(guide), { markup, meta: await guideMetadata(props) });
  }
  for (const collection of collections) {
    const props = pageProps(collection.slug);
    const markup = html(await QuestionPage(props));
    const links = collection.sections.flatMap((s) => s.cards);
    assert.equal(markup.match(/id="prompt-[0-9]+"/g)?.length, links.length);
    assert.equal(markup.match(/<ol start=/g)?.length, collection.sections.length);
    assert(markup.includes('href="' + gamePath(collection.game) + '"'));
    pages.set(collectionPath(collection), { markup, meta: await questionMetadata(props) });
  }
  const titles = new Set(),
    descriptions = new Set(),
    links = new Map<string, string[]>();
  for (const [path, { meta, markup }] of pages) {
    assert.equal(meta.alternates?.canonical, absolute(path));
    assert.equal(meta.openGraph?.url, absolute(path));
    assert.equal(meta.openGraph?.siteName, 'Paircade by SirQuiz');
    assert.equal(meta.openGraph?.title, meta.title);
    assert.equal(meta.twitter?.title, meta.title);
    assert.match(markup, /aria-label="Paircade by SirQuiz home"/);
    assert.match(markup, /class="brandByline">by <strong>SirQuiz<\/strong>/);
    assert.match(markup, /class="brandSignature"/);
    assert(meta.openGraph?.images && meta.twitter?.images);
    assert.equal(meta.robots, 'max-image-preview:large');
    assert(
      typeof meta.title === 'string' &&
        meta.title.endsWith(' | Paircade by SirQuiz') &&
        !titles.has(meta.title),
      path,
    );
    assert(meta.description && !descriptions.has(meta.description) && meta.description.length <= 165, path);
    titles.add(meta.title);
    descriptions.add(meta.description);
    assert.equal(markup.match(/<h1[ >]/g)?.length, 1, path);
    assert.doesNotMatch(markup, /\?room=|href="\/api\//);
    const ld = [...markup.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert(ld.length, path);
    for (const m of ld) {
      const data = JSON.parse(m[1]);
      assert.equal(data['@context'], 'https://schema.org');
      if (['WebSite', 'Article', 'Game'].includes(data['@type'])) {
        assert.equal(data.publisher.name, 'SirQuiz');
        if (data['@type'] === 'WebSite') assert.equal(data.name, 'Paircade by SirQuiz');
      }
    }
    for (const m of markup.matchAll(/<img [^>]*src="([^"]+)"/g)) assert(existsSync('public' + m[1]), m[1]);
    const to: string[] = [];
    for (const m of markup.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      const href = m[1].replaceAll('&amp;', '&');
      if (href.startsWith('#')) {
        assert(href === '#top' || markup.includes('id="' + href.slice(1) + '"'), href);
        continue;
      }
      if (href.startsWith('/#')) {
        assert(readLaunch(href.slice(1)), href);
        continue;
      }
      assert(pages.has(href), href);
      to.push(href);
    }
    links.set(path, to);
  }
  const found = new Set(['/']);
  for (const page of found) for (const href of links.get(page)!) found.add(href);
  assert.deepEqual([...found].sort(), publicPaths.slice().sort());
});

test('Guide links cover every game and playlist and lead to three other relevant guides', async () => {
  const allGames = new Set<string>(),
    allLists = new Set<string>(),
    recommended = new Set<string>();
  for (const guide of guides) {
    const more = relatedGuides(guide);
    assert.equal(new Set(more).size, 3);
    const markup = html(await GuidePage(pageProps(guide.slug)));
    for (const other of more) {
      assert(other && other !== guide);
      assert(markup.includes('href="' + guidePath(other) + '"'));
      recommended.add(other.slug);
    }
    for (const [, path] of markup.matchAll(/href="([/]games[/][^"]+)"/g)) allGames.add(path);
    for (const [, path] of markup.matchAll(/href="([/]#playlist=[^"]+)"/g)) allLists.add(path);
  }
  assert.deepEqual(allGames, new Set(playable.map(gamePath)));
  assert.deepEqual(allLists, new Set(playlists.map((p) => playlistPath(p.id))));
  assert.deepEqual(recommended, new Set(guides.map((g) => g.slug)));
});

test('Unknown pages return not found and never inherit an indexable title', async () => {
  for (const slug of ['anything', 'constructor', 'tic-tac-toe', 'room']) {
    for (const page of [GamePage, GuidePage, QuestionPage, ToolPage])
      await assert.rejects(page(pageProps(slug)), /404/);
    for (const meta of [gameMetadata, guideMetadata, questionMetadata, toolMetadata])
      assert.equal((await meta(pageProps(slug))).robots, 'noindex');
  }
});
test('Invites and API replies cannot be cached and opt out of indexing', async () => {
  for (const path of [
    '/?room=FAKECODE',
    '/?utm_source=test&room=',
    '/api/room',
    '/api/capsule',
    '/api/checklist',
    '/callback',
  ]) {
    const res = protectPrivateResponses(new URL(absolute(path)), new Response('stub', { status: 403 }));
    assert.match(res.headers.get('x-robots-tag')!, /noindex/);
    assert.match(res.headers.get('cache-control')!, /no-store/);
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(res.status, 403);
    assert.equal(await res.text(), 'stub');
  }
  for (const path of publicPaths) {
    const res = protectPrivateResponses(
      new URL(absolute(path)),
      new Response('', { headers: { 'content-type': 'text/html' } }),
    );
    assert(!res.headers.has('x-robots-tag'));
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  }
});

test('Ready-to-read rounds show 105 distinct playable prompts without spoiling answers', () => {
  const seen = new Set<string>();
  for (const id of ['quiz', 'know', 'likely', 'dare', 'rather'] as const) {
    const cards = roundsFor(id)!.groups.flatMap((g) => g.cards);
    assert.equal(cards.length, id === 'quiz' ? 25 : 20);
    for (const text of cards) {
      assert(text && !text.includes('undefined') && !seen.has(text), text);
      seen.add(text);
    }
  }
  assert.equal(seen.size, 105);
});
