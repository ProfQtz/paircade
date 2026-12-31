import type { Stroke } from './games';

// Check the final picture without canvas APIs so the browser and room worker agree.
// Sample every two SVG units, inside the rounded corners and the thinnest (5-unit) pen.
// Walking backwards lets us stop at the first bit of ink untouched by later erasers.
export function hasVisibleInk(lines: Stroke[]) {
  let erased: Uint8Array | undefined;
  for (let i = lines.length - 1; i >= 0; i--) {
    const { ink, points: p, size } = lines[i];
    const erasing = ink === 7;
    if (erasing && !erased) erased = new Uint8Array(240 * 150);
    // Ignore faint antialiased edges left where the eraser meets a stroke.
    const radius = size / 2 + (erasing ? 0.5 : -0.5);
    for (let j = 2; j < p.length; j += 2) {
      const x0 = p[j - 2],
        y0 = p[j - 1],
        x1 = p[j],
        y1 = p[j + 1];
      const dx = x1 - x0,
        dy = y1 - y0;
      const squared = dx * dx + dy * dy;
      const top = Math.max(0, Math.ceil((Math.min(y0, y1) - radius - 1) / 2));
      const bottom = Math.min(149, Math.floor((Math.max(y0, y1) + radius - 1) / 2));
      for (let row = top; row <= bottom; row++) {
        const y = 2 * row + 1;
        // Only inspect this row's short section of the line, even for long diagonals.
        const a = dy ? x0 + dx * clamp((y - y0 - radius) / dy) : x0;
        const b = dy ? x0 + dx * clamp((y - y0 + radius) / dy) : x1;
        const corner = Math.max(0, 32 - Math.min(y, 300 - y));
        const inset = 32 - Math.sqrt(32 * 32 - corner * corner);
        const left = Math.ceil((Math.max(inset, Math.min(a, b) - radius) - 1) / 2);
        const right = Math.floor((Math.min(480 - inset, Math.max(a, b) + radius) - 1) / 2);
        for (let col = left; col <= right; col++) {
          const pixel = row * 240 + col;
          if (erased?.[pixel]) continue;
          // Distance to the closest point on a round-ended SVG segment, including a tap.
          const px = 2 * col + 1 - x0,
            py = y - y0;
          const t = squared ? clamp((px * dx + py * dy) / squared) : 0;
          if ((px - dx * t) ** 2 + (py - dy * t) ** 2 > radius ** 2) continue;
          if (!erasing) return true;
          erased![pixel] = 1;
        }
      }
    }
  }
  return false;
}

function clamp(n: number) {
  return Math.min(1, Math.max(0, n));
}
