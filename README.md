# Paircade by SirQuiz

A two-player date-night arcade built with React, Vinext, and Cloudflare D1.

## Playing

- Choose a game or create a room first. Share the invite URL or the eight-character code with one other player. The site audience must include both people.
- A room seat belongs to the browser tab that created or joined it. A refresh in that tab restores the room. After losing a tab, reopen the invite and request to rejoin. Tell your partner the six digits within two minutes. Approval replaces the missing seat’s token, and the previous tab loses access. A new visitor can claim an open second seat with the code. Only send it to the intended player.
- Both players confirm each reveal before the online game advances. Both players approve a rematch, a playlist change or leaving a completed result or playlist recap. Either player can end the room.
- Choose a three-game date playlist and swap any title before starting. Open the playlist title in play to see its progress or skip a game. The trophy opens a room scoreboard with wins, draws, shared games and up to 40 recent results. Skipped games never count.
- For shared-device play, choose a game and select **Play on one device**. The tab keeps a session-only copy of the current game, including private answers, for refresh recovery with a 12-hour expiry check. Closing the resume prompt, tapping the logo or joining an online room keeps that paused date. Choose Start fresh, replace it with a new one-device date or end the local room to clear it. No room data is sent to D1 for this mode.

## Arcade games

**All games** has 66 cards in date-night order. **Top 10** shows the first ten editorial picks. Each card offers one launch choice per matching game, even when two modes fit a filter.

- Choose **Sketch Sprint** for live guessing or its **Draw & Guess** mode for four choices without a timer. Choose **Couples Quiz Show** for a head-to-head quiz or **Do You Know Me?** for eight cooperative questions. Search by either title.
- **Finish your date** offers **Love Notes** and **Date Night Draft** after a standalone result or playlist recap. Online, both players approve the next activity. Save the recap first. Both activities are also available below the catalogue and in the playlist editor.
- The six retired cards stay in the game registry so saved rooms, older playlists, artwork and memories still work. New playlists can choose from 66 games, two short modes and two date activities.

### New games

- **Lost Together** offers 24 illustrated destinations, private guesses and distance scoring. **Word Rush** has 72 grids, timed simultaneous play online and private turns on one device. The atlas and word data credits are in `public/data-credits.txt`.
- **Inside Joke** turns picture clues into an album. **Mystery Match** is a deduction game with hidden cats. **Gin Rummy** scores melds, layoffs and knocks.
- **Gem Rivals** shares a board for cascades. **Block Battle** sends obstacles across two boards. **Fruit Fusion** lets you work together to run a juice stand.
- **Cup Clash**, **Hoop Rivals**, **Bowling Night** and **Cannon Chaos** support aiming and shot replays.

### New modes

Open **New modes** for all 28 games with two lengths. These are the default choices in the arcade. Select the second option on a game to play the original. **Long games** opens the original directly. The playlist editor can switch eligible games between the two versions. Competitive Couple keeps the original Dice Dash.

- **Dream House** keeps both partners’ design choices. Earn hearts for guessing each other’s taste. In **Date Auction**, win the most bids to put your favourite on the list. **Bucket List Bingo** plays one card with a different setting offered on the rematch.
- **Starlight Speedway** resolves secret choices together over three tracks. In **Dice Dash**, choose how many rolls to risk on the same dice. **Couples Cup** gives a bonus for reversing a loss on lap two.
- In **Story Swap** pick the next word as the other person writes, with optional lines to edit. **Show & Tell** offers two finds, optional spoken guesses and a text alternative. **Emoji Charades** gives two points for an unprompted guess or one with a hint.
- **Paws & Paths**, **Bullseye Bay** and **Fossil Fever** sample four trails, four ranges and three sites. **Deep Sea Duo** gives both players a say in where to dive next. **Dots & Boxes** has six starting edges. In **Sundae Stack** a perfect drop gives your partner more room.
- **Pocket Pet** visits last four days. Choose **Save for next date** at the end to keep one dragon in the current browser. Bring it back at the start of another short visit. Clearing site storage removes this copy.

### More games

The **Rivals to Allies** playlist starts with Penalty Shootout, then pairs you up for Balloon Hangman and Minesweeper Duo. Find them alongside Dominoes under **New games**.

- **Penalty Shootout** gives each partner up to five shots at goal, alternating as keeper. Aim, time a kick and predict where to dive. Ties go to sudden death with a maximum of ten shots each.
- **Balloon Hangman** has eight secret phrases. Choose from 192 suggestions or write an inside joke and a clue. Each wrong guess or hint costs a balloon. Save up to 48 balloons together.
- **Dominoes** plays three hands with a double-six set. Match either end of the chain, draw until you can play and aim to leave your partner holding the most dots.
- **Minesweeper Duo** has three boards, from 6×6 to 8×8. Take turns opening safe patches and marking mines with flags. Each board offers one free hint and three shared hearts.

Try the **30-Minute Date** playlist for a word race, a darts match and a three-hand card game.

- **Crazy Eights** uses a traditional 52-card deck. Play by rank or suit, choose any suit with an eight and empty your hand to score.
- **Darts 301** has a moving release marker and a choice of targets. Finish on exactly zero or lead after twelve visits each.
- **Category Rush** gives both players a minute for five categories. A starred answer doubles its score. Shared answers cancel. On one device, each partner gets a private minute. Online, the clock starts once both players are ready. Cross out answers that miss the prompt before continuing.
- **Checkers** uses English draughts rules, including forced captures and multiple jumps.

The **Arcade Night** playlist pairs live drawing with two competitive games and takes about 42 minutes.

- **Sketch Sprint** has 318 secret words and phrases, with an option to draw your own. Over ten 75-second rounds, guess in real time, earn speed bonuses and save drawings to Memories. On one screen only the artist looks at the choices. Once they pick, both players can watch and the other person can type. The original multiple-choice Draw & Guess remains available.
- **Pocket Pool** is a race to pot five colours. Aim by tapping the table or use the sliders. A scratch gives any balls potted on that shot to the other player.
- **Sonar Showdown** lets each player position three boats, then use two sonar scans while hunting for the other fleet.
- **Chess** is untimed and supports castling, en passant, promotions, move history, checkmate, draws, resignation and colour swaps on rematches.

## Longer dates

Use **Long games** for twenty-three games estimated at 20 minutes or more. The **One Hour Date** playlist combines Draw & Guess, Midnight Express and Couples Quiz Show. All twenty-three games can also be swapped into any playlist.

- **Deep Sea Duo** puts two players in one submarine. Find a creature, collect pearls and make it back with air to spare on eight dives.
- **Secret Signals** has ten spaceship missions. One player reads the instructions while the other operates a different console. Describe what you see by voice, with room chat or by passing the device.
- **Bullseye Bay** is a windy archery contest. Shoot three arrows each at eight seaside ranges, with a double-scoring golden arrow each round.
- **Bucket List Bingo** deals two 4×4 cards across 24 turns. Pick dates, predict each other’s choices, score lines and save a list of ideas to try. Immediate rematches bring a new set of 32 ideas.
- **Moonlight Manor** is a mystery in eight cases. Search three locations, combine six clues and deduce the guest, room and object together.
- **Starlight Speedway** is a head-to-head racing series. Change lanes and choose when to drift or use nitro over two laps on each of eight circuits.
- **Comic Chemistry** turns you into co-authors of an eight-panel comic. Pick a story, set the scene, guess the other cat’s expression and write a reply. Use suggested lines or invent your own. Save the finished strip in Memories and make a PNG postcard.
- **Critter Clash** has six woodland battles. Play secret animal cards to compete for the berries in three clearings per battle.
- **Pocket Pet** is a two-week dragon adventure. Hatch, name and care for a dragon together over 14 in-game days. Save the illustrated portrait to Memories.
- **Fossil Fever** is a head-to-head race for museum sets over six dig sites. Take a surface fossil, double a find or drill down to a buried one.
- **Paws & Paths** is a co-op puzzle game with twelve trails. Hold gates open for one another, collect bonus stars and get both cats home. Hints, undo and retries are free.
- **Date Auction** has 12 themed rounds. Split seven coins between three dates, then make your own pick and predict your partner’s. Copy the shortlist or save it to Memories. A rematch draws 36 fresh ideas.
- **Putt Pals** has twelve mini-golf holes. Aim by tapping a spot or using the angle slider. Try bank shots and change power for sand or bumpers.
- **Cosy Café** has eight shifts. Plan your baskets, take turns filling orders and buy upgrades with your partner.
- **Dream House** is a shared home you furnish one room at a time. Your finished illustration and twenty design choices can be saved to the album and exported as a postcard.
- **Couples Cup** has four laps of five events each. Play privately and reveal scores together. Timed events start locally on each device to avoid network delays. Refreshing during an unsubmitted attempt restarts that attempt.
- **Midnight Express** has eight train puzzles. Alternate who enters the solution, ask for up to two hints, or let the conductor solve a chapter.
- **Garden Rivals** has three seasons of twelve turns. Score flower combinations and majorities and time your watering bonus.
- **Castaway Cove** has twelve days of joint decisions. Pick a route and an action each day, then save the travel journal and one of four endings.
- **Couples Quiz Show** draws five questions per theme. Predict each other’s answers, spend up to three double-point stars and compare category scores. An immediate rematch avoids all 25 previous questions.

## Date night memories

Use **Filters** in the arcade to search titles or combine a five-minute limit, head-to-head play and games that need no typing. **Surprise me** draws from the current results.

- Choose **Save to memories** after any completed game or on supported reveals. For Draw & Guess, save each sketch when the answer is revealed. The completed game card shows the final score.
- Save a playlist recap after the last game or a date recap from the trophy menu. The latter includes total scores and the last 40 completed games.
- Open **Memories** on the home screen to search, favourite, rename, caption or remove cards. Choose **Make postcard** to download a PNG. A game or playlist card can start a new session with the same selection.

Only explicit saves go into the album. Each card copies the displayed results or creative content and player names and avatars. The album uses IndexedDB in this browser profile, separate from room data. Other people using the same browser profile can see it. Ending a room keeps the cards. Clearing site data or ending private browsing may remove them. A downloaded PNG stays separate from the album. The album and PNGs do not contain room codes, seat tokens, unrevealed answers or chat.

## Data and testing

The room API stores two seat tokens, nicknames, cat avatars, current match, revision, playlist, scores, any pending return request and up to 50 messages in a single D1 row. Unrevealed picks, drawing targets, future questions and face-down cards are removed from the other player's response. Mutations use a version check. Idle rooms become inaccessible after 12 hours, with expired rows cleared in batches during room creation. Ending a room deletes its active row immediately. User preferences and favourites are local to the browser.

Run `node --import tsx --test tests/*.test.ts tests/paired-rooms.test.mjs` on Node 22.15+ or 24 for game tests including two-seat room API checks with in-memory SQLite and `node_modules/.bin/tsc --noEmit` for type checking. Local previews need the D1 migration below. The client, styles and room service are in `app/`. The shared engine is in `lib/games.ts`, `lib/extras.ts`, `lib/party.ts`, `lib/stars.ts`, `lib/arcade.ts`, `lib/rink.ts` and `lib/colour.ts`. The prompt decks are in `lib/prompts.ts`, `lib/extra-decks.ts`, `lib/date-deck.ts`, `lib/date-prompts3.ts`, `lib/ranking3.ts`, `lib/social.ts` and `lib/trailers.ts`.

## Framework development notes

## Prerequisites

- Node.js `>=22.13.0`
- Portable: Windows, macOS, or Linux; no Bash required
- Managed Linux: managed Linux runtime with Bash, `flock`, `curl`, `sha256sum`, and GNU `timeout`
- Git and `tar` (including Windows `tar.exe`) are required for publishing; portable publication does not require Bash

## Sites Lifecycle

The Sites initializer copies the shared starter and selects managed-linux only when `SITES_MANAGED_LINUX_CONTAINER=1`; otherwise it selects portable. It saves the selection only in ignored `.sites-runtime/execution-profile.json`. Both profiles copy/configure first, then use the plugin's separate `install-dependencies.mjs` step to measure installation independently. Edit source under `app/` and follow the Sites skill for installation, preview, builds, and publishing.

Run `node <plugin-root>/scripts/configure-execution-profile.mjs` only when the profile is unknown for the current checkout and environment. Profile changes do not alter tracked source or require reinstalling otherwise-valid dependencies; restart an existing preview to use the new selection. Do not commit or upload `.sites-runtime/`.

This starter does not use `wrangler.jsonc`.

Publish archives outside the source checkout or under its ignored `outputs/` directory. Local `.env*`, `.dev.vars*`, TypeScript build state, and tool runtime directories are ignored; keep the hosting manifest, migrations, and authored scripts in source control.

`install:ci` runs `npm ci` once against the shared lockfile, disables parent-workspace discovery, and includes required dev/optional dependencies despite production/omit settings. Sharp defaults to prebuilt binaries unless explicitly configured otherwise. Do not overlap installers.

- **Portable:** Preserve host HOME, npm cache, registry, proxy, temporary paths, retry/concurrency settings, and lifecycle-script policy. Use `--prefer-offline --no-audit --no-fund`.
- **Managed Linux:** Use the existing project-local HOME/cache/tmp setup and Linux install lock, tarball preflight, and timeout. Restore the image-seeded npm cache only when its lockfile hash matches; retain network fallback. Builds keep their existing timeout. These helpers are not invoked by the portable profile.

`scripts/sites-env.mjs` preserves the caller's HOME, npm cache, proxy, XDG, and temporary-directory configuration while defaulting Wrangler and Miniflare state to the checkout. If npm reports an unwritable cache, select a writable path with `npm_config_cache` for that install. The `dev` and `start` scripts also keep Wrangler logs inside the checkout. Generated `.sites-runtime/` and `.wrangler/` directories are disposable and ignored by Git.

On portable, `npm run dev` uses `vinext dev` with HMR, starting at port 5173. Vinext records the running server in ignored `.vinext/` state, rejects an ordinary duplicate launch, and recovers stale state after a stopped process; exactly simultaneous starts can race. Pass `--port <port>` or `--hostname <host>` after `npm run dev --` when needed; keep portable previews on loopback.

For managed Linux browser QA, follow the Sites skill's managed preview reference. The daemon runs the project's Vite dev script with `--host 0.0.0.0 --port 4173 --strictPort`; use the CLI's returned URL. The ignored local profile survives the daemon's cleared environment.

The portable profile simulates ChatGPT sign-in only for loopback development requests. Visit `/signin-with-chatgpt?return_to=/` to sign in as `local_seedy` (`seedy@sites.test`, display name `Seedy`) and `/signout-with-chatgpt?return_to=/` to sign out. The development cookie preserves that identity across server restarts. Mock auth is disabled in the managed-linux profile and is not included in production builds; hosted authentication remains dispatch-owned.

The Worker uses `vinext/server/fetch-handler`, including Vinext's config-aware image handling. After building, `npm start` runs that Worker locally through Wrangler on `127.0.0.1`, sharing `.wrangler/state` with dev preview and local D1 migrations; it does not deploy the site or simulate sign-in. Use the URL printed by the server. Pass `npm start -- --port <port>` to select a different built-preview port.

Local previews use Miniflare's placeholder `Request.cf` metadata without a network lookup. Set `CLOUDFLARE_CF_FETCH_ENABLED=true` to opt into fetching preview metadata; this setting does not change hosted request metadata.

Local tool usage metrics are disabled by default. Set `WRANGLER_SEND_METRICS=true` to opt in.

## Included Shape

- edit site code under `app/`
- `app/chatgpt-auth.ts` provides optional dispatch-owned ChatGPT sign-in helpers
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `worker/index.ts` is the production Worker entrypoint and preserves request-scoped connector bindings
- `scripts/vite/` contains the maintained Vite integrations and the vendored Sites plugin license
- `scripts/connector-preview/` contains the local connector preview Worker and session helpers
- the remaining `scripts/` files select execution profiles and run installation, development, and builds; the plugin's helpers orchestrate the Sites lifecycle
- `dist/` contains generated deployment output; `.vinext/`, `.wrangler/`, and `.sites-runtime/` contain ignored local tool state
- `db/index.ts` reads the D1 binding from the Cloudflare Worker environment
- `db/schema.ts` starts intentionally empty
- `@cloudflare/workers-types` provides Worker types; `cloudflare-env.d.ts` declares optional `DB`/`BUCKET` bindings—update these declarations if binding names change
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

Signed-in visitors receive both `oai-authenticated-user-id` and `oai-authenticated-user-email`. Private Sites require every visitor to sign in; public Sites may also have anonymous visitors, for whom neither header is present.

The user ID is stable for the same user on the same Site and different across Sites. Use it as the durable user key; use email and name for display or contact purposes.

SIWC-authenticated workspace sites may also receive `oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty `name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by `oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const userId = requestHeaders.get("oai-authenticated-user-id");
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use the returned `userId` as the stable user key for user-owned records; do not use email as a durable identifier.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send anonymous visitors through Sign in with ChatGPT.
- In a Server Component, start sign-in with `<a href={chatGPTSignInPath(returnTo)} target="_top">`. The auth helper module is server-only; do not import it into a Client Component.
- Do not use `fetch`, XHR, a client-side router, or a framework link that can prefetch the sign-in route. SIWC must start as a top-level navigation.
- Never request the AuthAPI authorization endpoint directly. The dispatch-owned `/signin-with-chatgpt` route must start the SIWC flow.
- Use `chatGPTSignOutPath(returnTo)` for browser sign-out links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the OAuth cookies, and identity header injection. Do not implement app routes for those reserved paths. Routes that do not import and call the helper remain anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the Sites hosting platform's access policy controls for workspace-wide restrictions, or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write actions tied to the current ChatGPT user. Leave public content anonymous.

## Local D1 migrations

For a D1-backed local preview, generate SQL with `npm run db:generate`. Build once through the Sites skill's build entrypoint (or `npm run build` for standalone use) to generate `dist/server/wrangler.json`, rebuilding if bindings change. From the project root, apply each pending migration in order:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_example.sql
```

Replace the filename with the pending migration and `DB` with your D1 binding name if different. Use `.wrangler/state`, not `.wrangler/state/v3`; Wrangler adds the versioned directories. Do not replay migrations already applied locally. This updates only the preview database; publishing applies production migrations separately.

## Diagnostic Commands

- `npm run install:ci`: perform the one locked dependency install
- `npm run dev`: start the Vite/Vinext development server
- `npm run build`: build the deployable Sites artifact
- `npm run start`: preview the built Worker locally with D1/R2 support
- `npm run db:generate`: generate Drizzle migrations after schema changes

When using the Sites plugin, follow its skill instructions for installation, builds, and publishing. These npm commands remain available for standalone use.

The portable build runs Vinext directly without a host `timeout` command. The managed-linux build uses `scripts/build-verified.sh` and its existing `SITES_BUILD_TIMEOUT` setting.

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
