import type { Match } from './games';

export function puzzles20Keepsakes(m: Match, names: string[]): { label: string; text: string }[] {
  if (!m.finished) return [];
  if (m.id === 'gems' && m.gems) {
    const { peak, chain } = m.gems;
    return names.map((label, i) => ({
      label,
      text: m.points[i] + ' points · Best swap +' + peak[i] + ' · Longest chain ' + chain[i],
    }));
  }
  if (m.id === 'blocks' && m.blocks) {
    const { lines, sent } = m.blocks;
    return names.map((label, i) => ({
      label,
      text: m.points[i] + ' points · ' + lines[i] + (lines[i] === 1 ? ' line' : ' lines') +
        ' cleared · ' + sent[i] + (sent[i] === 1 ? ' rock' : ' rocks') + ' sent',
    }));
  }
  if (m.id === 'fruit' && m.fruit) {
    const { overflow, step, limit, pressed, fusions, best } = m.fruit;
    return [
      {
        label: overflow ? 'Basket full' : 'Shift complete',
        text: step + ' of ' + limit + ' drops · ' + fusions + (fusions === 1 ? ' merge' : ' merges') +
          ' · ' + pressed + (pressed === 1 ? ' melon' : ' melons') + ' pressed',
      },
      {
        label: 'Our juice stand',
        text: m.score + ' juice' + (best ? ' · Best drop by ' + names[best.seat] + ' (+' + best.earned + ')' : ''),
      },
    ];
  }
  return [];
}
