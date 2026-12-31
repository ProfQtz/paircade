import type { Match } from './games';
import { stickers } from './inside';

// Summaries only. Discards, decks, unrevealed answers and draft clues stay out of saved cards.
export function hidden20Keepsakes(m: Match, names: string[]): { label: string; text: string }[] {
  if (!m.finished) return [];
  if (m.id === 'inside' && m.inside) {
    return m.inside.book.map(({ clue, targets, guesses, by, gain }) => ({
      label: names[by] + ' · “' + clue + '” · +' + gain + ' ♥',
      text: targets
        .map((id) => (guesses.includes(id) ? '✓ ' : '× ') + stickers[id].symbol + ' ' + stickers[id].name)
        .join('  '),
    }));
  }
  if (m.id === 'mystery' && m.mystery) {
    return m.mystery.log.map(({ by, winner, guessed, answer, questions }, i) => ({
      label: 'Case ' + (i + 1) + ' · ' + names[winner] + ' won',
      text:
        names[by] +
        ' guessed ' +
        guessed +
        (by === winner ? ' correctly' : ', but it was ' + answer) +
        ' · ' +
        questions +
        (questions === 1 ? ' question' : ' questions'),
    }));
  }
  if (m.id === 'gin' && m.gin?.result) {
    const { number, totals, result } = m.gin;
    return [
      ...totals.map(({ gins, knocks, undercuts }, i) => ({
        label: names[i] + ' · ' + m.points[i] + ' pts',
        text:
          gins +
          (gins === 1 ? ' gin' : ' gins') +
          ' · ' +
          knocks +
          (knocks === 1 ? ' winning knock' : ' winning knocks') +
          ' · ' +
          undercuts +
          (undercuts === 1 ? ' undercut' : ' undercuts'),
      })),
      {
        label: 'Final hand · ' + number,
        text:
          result.ending +
          ' · ' +
          names[result.winner] +
          ' scored ' +
          result.gain +
          ' · ' +
          result.layouts.map((l) => l.deadwood).join(' – ') +
          ' deadwood',
      },
    ];
  }
  return [];
}
