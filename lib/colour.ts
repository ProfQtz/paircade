import { check } from './common';

export function colourCode(value: string) {
  check(typeof value === 'string' && /^\d{1,3},\d{1,3},\d{1,3}$/.test(value), 'Mix your colour first.');
  const [h, s, l] = value.split(',').map(Number);
  check(h < 360 && s <= 100 && l <= 100, 'Keep the sliders within range.');
  return [h, s, l];
}
function rgb(code: string) {
  const [h, s, l] = colourCode(code);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
}
// Compare the actual mixed colours, so e.g. 359° and 1° match closely.
export function similarity(target: string, guess: string) {
  const a = rgb(target),
    b = rgb(guess);
  const delta = Math.sqrt(a.reduce((sum, x, i) => sum + (x - b[i]) ** 2, 0) / 3);
  return Math.round(100 * (1 - delta));
}
