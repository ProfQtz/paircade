import { isUs } from '@/lib/us-info';
import { usCount } from '@/lib/just-us';
import type { GameId } from '@/lib/games';
import { packsFor, packCounts } from '@/lib/packs';
import { sync, draw } from '@/lib/prompts';
import { quizQuestions } from '@/lib/quiz';
import { truths, dares, notes } from '@/lib/date-prompts3';
import { truthTopics } from '@/lib/topics';
import { flags, showTell, forbidden } from '@/lib/social';
import { rankings } from '@/lib/ranking3';
import { scale, tales, emojiDeck } from '@/lib/extra-decks';
import { bingoIdeaCount } from '@/lib/bingo';
import { houseRooms } from '@/lib/house';
import { sales } from '@/lib/auction';
import { dateDeck } from '@/lib/date-deck';
import { trailers } from '@/lib/trailers';
import { stories } from '@/lib/comic';
import { prompts } from '@/lib/rush';
import { wordSets } from '@/lib/sprint';

const decks: Partial<Record<GameId, string>> = {
  quiz: quizQuestions.length + ' questions',
  sync: sync.length + ' prompts',
  draw: draw.length + ' prompts',
  sprint: wordSets.flat().length + ' prompts',
  dare: truths.length + ' truths + ' + dares.length + ' dares',
  notes: notes.length + ' prompts',
  rank: rankings.length + ' rankings',
  flags: flags.length + ' scenarios',
  show: showTell.length + ' prompts',
  forbidden: forbidden.length + ' words',
  scale: scale.length + ' scales',
  emoji: emojiDeck.length + ' puzzles',
  story: tales.length + ' story starters',
  truths: truthTopics.length + ' topic ideas',
  bingo: bingoIdeaCount + ' date ideas',
  house: houseRooms.flatMap((s) => s.prompts).length + ' questions',
  auction: sales.flatMap((s) => s[2]).length + ' dates',
  date: dateDeck.flatMap((s) => s.options).length + ' date ideas',
  movie: trailers.length + ' scripts',
  comic: stories.length + ' stories',
  rush: prompts.flat().length + ' categories',
};
export const deckSize = (id: GameId) =>
  isUs(id)
    ? usCount(id) + (id === 'bucket' ? ' ideas' : id === 'letters' ? ' occasions' : ' prompts')
    : packCounts[id]
      ? packCounts[id] + ' questions'
      : decks[id];
export function DeckPicker({
  id,
  value,
  onChange,
  busy,
}: {
  id: GameId;
  value: string;
  onChange: (v: string) => void;
  busy: boolean;
}) {
  const packs = packsFor(id);
  if (!packs.length) return null;
  return (
    <label className="deckPicker">
      <span>Question pack</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={busy}>
        <option value="">Mix all · {packCounts[id]}</option>
        {packs.map((p) => (
          <option key={p.name} value={p.name}>
            {p.name} · {p.cards.length}
          </option>
        ))}
      </select>
    </label>
  );
}
