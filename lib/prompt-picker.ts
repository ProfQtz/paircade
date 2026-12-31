export type Prompt = { number: number; group: string; text: string };
export type DrawState = { shown: number[]; history: number[] };
export function makeCards(groups: readonly { heading: string; cards: readonly string[] }[]): Prompt[] {
  let number = 0;
  return groups.flatMap((group) =>
    group.cards.map((text) => ({ number: ++number, group: group.heading, text })),
  );
}
export function pickNext(state: DrawState, pool: readonly number[], random: number): DrawState {
  if (!pool.length) return state;
  const fresh = pool.filter((n) => !state.shown.includes(n));
  const current = state.history[state.history.length - 1];
  const options = fresh.length ? fresh : pool.filter((n) => n !== current);
  const next = options[Math.floor(random * options.length)] ?? pool[0];
  // Reset only the exhausted pool. Switching between truth and dare keeps the
  // other pile intact, and going back never makes old cards eligible again.
  const shown = fresh.length ? state.shown : state.shown.filter((n) => !pool.includes(n));
  return { shown: [...shown, next], history: [...state.history.slice(-99), next] };
}
