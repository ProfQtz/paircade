import { byline, productName } from './brand';
import { inks, type Stroke } from './games';
import type { Keepsake } from './keepsake';

export const pixelPalette = [
  '#eee9ff',
  '#302340',
  '#ed3667',
  '#ff86b4',
  '#fd8b3a',
  '#ffd640',
  '#7fcb51',
  '#25caa8',
  '#65ccfb',
  '#5362dc',
  '#ad75ec',
  '#fff',
] as const;

const cats = [
  ['#e7ddff', '#52406e', '#322346'],
  ['#ffcde3', '#fff4ec', '#382142'],
  ['#ffdfa3', '#ee934d', '#4e2845'],
  ['#bff1e6', '#48bda9', '#192e49'],
  ['#cbdbff', '#90a3ed', '#392248'],
  ['#ffd4c3', '#fb7394', '#512648'],
];
const fonts = {
  title: '600 60px Fredoka, sans-serif',
  name: '550 39px Fredoka, sans-serif',
  regular: '600 34px Nunito, sans-serif',
  label: '850 28px Nunito, sans-serif',
};
const width = 1080;
const centre = width / 2;
const ink = '#2c2248';
const grape = '#693ec5';
type Pen = CanvasRenderingContext2D;

function box(c: Pen, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

function cat(c: Pen, x: number, index: number) {
  const [bg, face, edge] = cats[index] || cats[0];
  box(c, x - 63, 136, 126, 126, 63, '#fff');
  box(c, x - 57, 142, 114, 114, 57, bg);
  c.save();
  c.translate(x - 48, 151);
  c.scale(4, 4);
  function path(fill: string, d: string) {
    c.fillStyle = fill;
    c.fill(new Path2D(d));
  }
  path(edge, 'M4 4h3v2h2v1h6V6h2V4h3v7h1v2h1v5h-2v2H4v-2H2v-5h1v-2h1z');
  path(face, 'M5 6h1v1h2v1h8V7h2V6h1v6h1v2h1v3h-2v2H5v-2H3v-3h1v-2h1z');
  path('#ff9abe', 'M6 8h1v1h1v1H6zm12 0h-1v1h-1v1h2zM4 15h3v1H4zm13 0h3v1h-3z');
  path(index === 0 ? '#fffad4' : edge, 'M7 12h2v3H7zm8 0h2v3h-2zm-5 4v-1h1v1h2v-1h1v1h-1v1h-2v-1z');
  if (index === 2) path('#b14d39', 'M11 9h1v2h-1zm2 0h1v2h-1z');
  c.restore();
}

function heart(c: Pen, x: number, y: number, size: number) {
  c.save();
  c.translate(x - size * 5.5, y - size * 5);
  c.scale(size, size);
  c.fillStyle = '#ff679a';
  c.fill(new Path2D('M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1Z'));
  c.fillStyle = '#ffe5ed';
  c.fillRect(2, 1, 2, 1);
  c.fillRect(1, 2, 1, 1);
  c.restore();
}

// Preserve drawn dots, round caps and eraser strokes at the original aspect ratio.
function sketch(c: Pen, lines: Stroke[], y: number) {
  box(c, 97, y - 3, 886, 556, 24, '#eee7fa');
  c.save();
  c.translate(100, y);
  c.scale(880 / 480, 880 / 480);
  c.beginPath();
  c.rect(0, 0, 480, 300);
  c.clip();
  c.fillStyle = '#fff';
  c.fillRect(0, 0, 480, 300);
  c.lineJoin = c.lineCap = 'round';
  for (const { points: p, ink: id, size } of lines) {
    c.strokeStyle = inks[id];
    c.lineWidth = size;
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.stroke();
  }
  c.restore();
}

function pal(c: Pen, picture: string, x: number, y: number, size: number) {
  box(c, x - 7 * size, y, 14 * size, 18 * size, 22, pixelPalette[0]);
  for (let i = 0; i < picture.length; i++) {
    if (picture[i] === '0') continue;
    c.fillStyle = pixelPalette[parseInt(picture[i], 12)];
    c.fillRect(x + ((i % 12) - 6) * size, y + (1 + Math.floor(i / 12)) * size, size, size);
  }
}

// Measure before allocating the output bitmap. Very long notes and game histories
// shrink uniformly to fit mobile canvas limits instead of losing their last rows.
export async function postcard(x: Keepsake, illustration?: HTMLImageElement): Promise<Blob> {
  if (document.fonts)
    await Promise.all(Object.values(fonts).map((f) => document.fonts.load(f).catch(() => [])));
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  if (!c) throw new Error('Couldn’t create the picture on this device.');
  const seg =
    typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const draw: Array<() => void> = [];
  let y = 275;
  function paragraph(
    text: string,
    font: string,
    lineHeight: number,
    color: string,
    align: 'center' | 'start' = 'center',
    span = 880,
  ) {
    if (!text) return;
    const pen = c!;
    pen.font = font;
    for (const para of text.split(/\r\n?|\n/)) {
      const rtl = /^[^\p{L}]*[\u0590-\u08ff]/u.test(para);
      function emit(line: string) {
        const top = y;
        draw.push(() => {
          pen.direction = rtl ? 'rtl' : 'ltr';
          pen.textAlign = align;
          pen.font = font;
          pen.fillStyle = color;
          pen.fillText(
            line,
            align === 'center' ? centre : centre + ((rtl ? 1 : -1) * span) / 2,
            top + lineHeight / 2,
            span,
          );
        });
        y += lineHeight;
      }
      let line = '';
      for (const word of para.match(/\s+|\S+/gu) ?? []) {
        if (pen.measureText(line + word).width <= span) {
          line += word;
          continue;
        }
        if (line.trim()) emit(line.trimEnd());
        line = word.trimStart();
        if (pen.measureText(line).width <= span) continue;
        const chars = seg ? Array.from(seg.segment(line), (s) => s.segment) : Array.from(line);
        line = '';
        for (const glyph of chars) {
          if (line && pen.measureText(line + glyph).width > span) {
            emit(line);
            line = '';
          }
          line += glyph;
        }
      }
      emit(line.trimEnd());
    }
  }
  paragraph(x.players.map((p) => p.name).join(' & '), fonts.name, 53, 'white', 'center', 840);
  const header = y + 40;
  y = header + 45;
  paragraph(x.title, fonts.title, 76, ink);
  if (x.subtitle) {
    y += 10;
    paragraph(x.subtitle, fonts.regular, 48, '#61577b');
  }
  y += 46;
  if (illustration) {
    const top = y,
      h = Math.round((880 * illustration.naturalHeight) / illustration.naturalWidth);
    draw.push(() => c.drawImage(illustration, 100, top, 880, h));
    y += h + 36;
  }
  if (x.drawing?.length) {
    const lines = x.drawing,
      top = y;
    draw.push(() => sketch(c, lines, top));
    y += 594;
  }
  if (x.pictures?.length) {
    for (let i = 0; i < x.pictures.length; i += 2) {
      const row = x.pictures.slice(i, i + 2),
        size = row.length === 1 ? 38 : 29,
        top = y;
      draw.push(() =>
        row.forEach((pic, j) => pal(c, pic, row.length === 1 ? centre : j ? 768 : 312, top, size)),
      );
      y += 18 * size + 38;
    }
  }
  for (const [i, block] of x.blocks.entries()) {
    if (i) {
      const top = y;
      draw.push(() => box(c, 108, top, 864, 2, 1, '#ece6f8'));
      y += 24;
    }
    paragraph(block.label, fonts.label, 40, grape, 'start', 864);
    if (block.label && block.text) y += 5;
    paragraph(block.text, fonts.regular, 48, ink, 'start', 864);
    y += 25;
  }
  if (x.caption) {
    const top = y + 10;
    let h = 0;
    draw.push(() => box(c, 98, top, 884, h, 24, '#f5eeff'));
    y = top + 24;
    paragraph(x.caption, fonts.regular, 48, '#533692', 'center', 790);
    h = y - top + 24;
    y += 55;
  }
  const tear = y + 7,
    height = tear + 155,
    scale = Math.min(x.frames?.length ? 2 : 1, 4096 / height);
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  c.scale(scale, scale);
  c.textBaseline = 'middle';
  const wash = c.createLinearGradient(0, 0, width, height);
  wash.addColorStop(0, '#e5d9ff');
  wash.addColorStop(1, '#ffd4e4');
  c.fillStyle = wash;
  c.fillRect(0, 0, width + 2, height + 2);
  box(c, 40, 50, 1000, height - 80, 43, '#4c32731c');
  box(c, 40, 40, 1000, height - 80, 43, '#fff');
  const sky = c.createLinearGradient(70, 40, 995, header);
  sky.addColorStop(0, '#3c1d72');
  sky.addColorStop(0.62, '#7140ce');
  sky.addColorStop(1, '#a04daa');
  box(c, 40, 40, 1000, header - 40, 43, sky);
  c.fillStyle = sky;
  c.fillRect(40, header - 45, 1000, 45);
  for (const [a, b, s] of [
    [150, 210, 6],
    [242, 169, 3],
    [329, 233, 4],
    [760, 195, 4],
    [864, 228, 6],
    [953, 172, 3],
  ]) {
    c.fillStyle = s === 6 ? '#ffdd75' : '#ffd1ec';
    c.fillRect(a - 3 * s, b - s, 7 * s, 2 * s);
    c.fillRect(a, b - 4 * s, s, 8 * s);
    c.fillRect(a - s, b - 2 * s, 3 * s, 4 * s);
  }
  heart(c, 105, 98, 4);
  c.fillStyle = 'white';
  c.font = fonts.name;
  c.fillText(productName, 141, 98);
  const bylineX = 154 + c.measureText(productName).width;
  c.font = fonts.label;
  c.fillStyle = '#eddcff';
  c.fillText(byline, bylineX, 101);
  c.fillStyle = 'white';
  c.textAlign = 'right';
  c.fillText(
    new Date(x.when).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    990,
    98,
  );
  cat(c, 459, x.players[0]?.avatar ?? 0);
  cat(c, 621, x.players[1]?.avatar ?? 1);
  heart(c, centre, 193, 2);
  for (const paint of draw) paint();
  for (let j = 0; j < 33; j++) box(c, 52 + 30 * j, tear, 16, 4, 2, '#e8e2f3');
  for (const edge of [40, 1040]) box(c, edge - 24, tear - 24, 48, 48, 24, wash);
  c.fillStyle = '#73688e';
  c.textAlign = 'center';
  c.direction = 'ltr';
  c.font = fonts.label;
  c.fillText('Made for two', centre - 18, tear + 56);
  heart(c, centre + 94, tear + 56, 2);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Couldn’t save this picture. Please try again.'));
    }, 'image/png'),
  );
}
