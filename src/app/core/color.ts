import { t } from './i18n/i18n';

function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0'), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(rgb: number[]) {
  return (
    '#' +
    rgb
      .map((v) =>
        Math.round(Math.max(0, Math.min(255, v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

/** Mixes a colour with black (amount > 0 darkens) or white (amount < 0 lightens). */
export function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 0 : 255;
  const a = Math.abs(amount);
  return toHex(toRgb(hex).map((c) => c + (target - c) * a));
}

export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isLight = (hex: string) => luminance(hex) > 0.5;

/** A second colour for patterns when the garment has none. */
export function contrastFor(hex: string): string {
  return isLight(hex) ? shade(hex, 0.45) : shade(hex, -0.55);
}

export function pickPixel(canvas: HTMLCanvasElement, x: number, y: number): string {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const size = 5;
  const data = ctx.getImageData(Math.max(0, x - 2), Math.max(0, y - 2), size, size).data;
  let r = 0,
    g = 0,
    b = 0,
    n = 0;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    n++;
  }
  return toHex([r / n, g / n, b / n]);
}

/** [dictionary key (colors.*), reference colour], same palette as the backend. */
const NAMED: [string, string][] = [
  ['black', '#111111'],
  ['darkGrey', '#4a4a4a'],
  ['grey', '#8c8c8c'],
  ['lightGrey', '#c8c8c8'],
  ['white', '#f7f7f5'],
  ['ecru', '#efe6d2'],
  ['beige', '#d8c3a0'],
  ['camel', '#b98a4f'],
  ['brown', '#6b4423'],
  ['chocolate', '#3f2a1d'],
  ['khaki', '#a39b6a'],
  ['olive', '#5b6236'],
  ['military', '#3f4a2f'],
  ['green', '#2e8b57'],
  ['mint', '#a8e0c2'],
  ['bottleGreen', '#0f4d32'],
  ['turquoise', '#30b5b0'],
  ['navy', '#1b2a4a'],
  ['blue', '#2f5fb3'],
  ['denim', '#4a6b8f'],
  ['lightBlue', '#9cc3e6'],
  ['electricBlue', '#1f4fff'],
  ['purple', '#5e2b7e'],
  ['lilac', '#b9a2d6'],
  ['pink', '#e88aa8'],
  ['dustyPink', '#e9c2c0'],
  ['fuchsia', '#d0217a'],
  ['red', '#c62828'],
  ['burgundy', '#6d1a2a'],
  ['coral', '#f27a5e'],
  ['orange', '#ef7d1a'],
  ['mustard', '#cf9f2a'],
  ['yellow', '#f2d33b'],
  ['terracotta', '#a8492c'],
];

function lab(hex: string): [number, number, number] {
  const lin = (c: number) => {
    const v = c / 255;
    return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92;
  };
  const [r, g, b] = toRgb(hex).map(lin);
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

/** Name of the nearest named colour, in the current language. */
export function colorName(hex: string): string {
  return t(`colors.${colorKey(hex)}`);
}

export function colorKey(hex: string): string {
  const l = lab(hex);
  let best = NAMED[0][0];
  let bestD = Infinity;
  for (const [name, ref] of NAMED) {
    const r = lab(ref);
    const d = Math.hypot(l[0] - r[0], l[1] - r[1], l[2] - r[2]);
    if (d < bestD) {
      bestD = d;
      best = name;
    }
  }
  return best;
}
