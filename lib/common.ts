export class GameError extends Error {}
export function check(ok: unknown, message = 'That turn has already changed.'): asserts ok {
  if (!ok) throw new GameError(message);
}

export function shuffled<T>(items: T[]) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/^(the|a|an)\s+/, '')
    .replace(/[\s\p{P}]+/gu, '');
