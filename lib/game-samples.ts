import type { GameId } from './games';
import { likely, know, rather } from './prompts';
import { quizDeck, quizThemes } from './quiz';
import { packsFor } from './packs';
import { notes, truths, dares } from './date-prompts3';
import { flags, showTell } from './social';
import { usPrompts } from './us-prompts';
import { bucketIdeas, openWhen, capsulePrompts, futurePrompts, chapters } from './us-decks';

// Read-only samples from the same decks as the arcade. Leave rotation history alone.
function samples<T>(cards: readonly T[]) {
  return [cards[0], cards[Math.floor(cards.length / 3)], cards[Math.floor((cards.length * 2) / 3)]];
}
export function samplesFor(id: GameId): readonly string[] {
  if (Object.hasOwn(usPrompts, id)) return samples<string>(usPrompts[id as keyof typeof usPrompts]);
  switch (id) {
    case 'notes':
      return samples(notes);
    case 'show':
      return samples(showTell);
    case 'flags':
      return samples(flags);
    case 'bucket':
      return samples(bucketIdeas);
    case 'capsule':
      return samples(capsulePrompts);
    case 'future':
      return samples(futurePrompts);
    case 'letters':
      return samples(openWhen).map((text) => 'Open when ' + text + '…');
    case 'ourstory':
      return samples(chapters).map((c) => c.prompts[0]);
    default:
      return [];
  }
}

type SetOfPrompts = { title: string; groups: { name: string; cards: string[] }[] };
export function roundsFor(id: GameId): SetOfPrompts | null {
  if (id === 'dare') {
    const draw = (cards: string[]) => Array.from({ length: 10 }, (_, i) => cards[i * 10 + 2]);
    return {
      title: '10 truths and 10 dares for couples',
      groups: [
        { name: 'Truth questions', cards: draw(truths) },
        { name: 'Playful dares', cards: draw(dares) },
      ],
    };
  }
  if (id === 'quiz')
    return {
      title: '25 couples quiz questions',
      groups: quizThemes.map((name, i) => ({
        name,
        cards: [0, 4, 15, 28, 36].map((n) => quizDeck[i][n][0]),
      })),
    };
  if (id !== 'rather' && id !== 'know' && id !== 'likely') return null;
  return {
    title: {
      rather: '20 Would You Rather questions for couples',
      know: '20 questions to test how well you know each other',
      likely: '20 Who’s More Likely To questions',
    }[id],
    groups: packsFor(id).map((pack) => ({
      name: pack.name,
      cards: [0, 3, 12, 18, 24].map((n) => {
        const index = pack.cards[n];
        if (id === 'likely') return 'Who’s more likely to ' + likely[index];
        if (id === 'know') return know[index].q;
        const [a, b] = rather[index];
        return a + ' or ' + b[0].toLowerCase() + b.slice(1) + '?';
      }),
    })),
  };
}
