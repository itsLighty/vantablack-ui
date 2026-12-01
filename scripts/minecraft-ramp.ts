/**
 * Minecraft · Ore UI colour system and the mapping used to fold any
 * colour onto it.
 *
 * Neutral colours map to the GUI's own greys (sampled from the game's widget,
 * toast, popup, slot and inventory sprites), chosen by perceived luminance.
 * Saturated colours map to the nearest of Minecraft's chat formatting colours
 * (§1–§6, §9–§e), so status colours keep their meaning in Minecraft's palette.
 */

/** Java GUI greys, darkest → lightest. Source sprite noted per step. */
export const RAMP = {
  950: '#0a0709', // deepest well
  900: '#120c10', // outline colour, header and hero base
  850: '#171014', // field top inner shadow
  800: '#1a1216', // inset surfaces: fields, search, slots
  750: '#2a1d24', // cards and panels
  700: '#392a32', // hover surface, raised control face
  600: '#45343d', // default border
  500: '#6e5c66', // strong frame, scroller
  400: '#aba092', // muted text
  300: '#dcd1bc', // secondary text
  200: '#ebe3cb', // light parchment face
  100: '#f3eed5', // light bevel stroke
  50: '#fbf9de', // primary ivory text
} as const;

export type RampStep = keyof typeof RAMP;

/** Minecraft formatting colours (chromatic ones only). */
export const MC_COLORS = {
  // Ore UI palette: vibrant fills for the dark-* tokens, pastel for text tokens.
  'dark-blue': '#2e6be5',
  'dark-green': '#387e24',
  'dark-aqua': '#2ccea6',
  'dark-red': '#c93636',
  'dark-purple': '#7345e5',
  gold: '#e1be7b',
  blue: '#89afff',
  green: '#9ddf77',
  aqua: '#89ffe1',
  red: '#ff8a8a',
  'light-purple': '#ad99e7',
  yellow: '#ebcd92',
} as const;

export type McColor = keyof typeof MC_COLORS;

/** Upper bound (inclusive) of the luminance-grey value 0–255 for each step. */
const THRESHOLDS: Array<[number, RampStep]> = [
  [9, 950],
  [24, 900],
  [33, 800],
  [44, 750],
  [60, 700],
  [86, 600],
  [120, 500],
  [150, 400],
  [185, 300],
  [215, 200],
  [240, 100],
  [255, 50],
];

/** OKLCH chroma below this counts as neutral (grey). */
const NEUTRAL_CHROMA = 0.05;

const toLinear = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (l: number) => {
  const s = l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, s)) * 255);
};

/** Grey value (0–255) with the same relative luminance as the input colour. */
export function greyValue(r: number, g: number, b: number): number {
  const y = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return toSrgb(y);
}

export function stepFor(r: number, g: number, b: number): RampStep {
  const v = greyValue(r, g, b);
  for (const [max, step] of THRESHOLDS) if (v <= max) return step;
  return 50;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number; a: number } | null {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6 && h.length !== 8) return null;
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
}

/** sRGB 0–255 → OKLab. */
export function oklab(r: number, g: number, b: number) {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

export type Mapped = { kind: 'grey'; step: RampStep; hex: string } | { kind: 'mc'; name: McColor; hex: string };

/** Fold any sRGB colour onto the Minecraft palette. */
export function mapColor(r: number, g: number, b: number): Mapped {
  const c = oklab(r, g, b);
  const chroma = Math.hypot(c.a, c.b);
  if (chroma < NEUTRAL_CHROMA) {
    const step = stepFor(r, g, b);
    return { kind: 'grey', step, hex: RAMP[step] };
  }
  // Map by hue family (OKLCH hue), then pick the bright or dark formatting
  // colour by lightness. Keeps meaning: emerald → green, amber → gold, …
  const hue = ((Math.atan2(c.b, c.a) * 180) / Math.PI + 360) % 360;
  const L = c.L;
  let best: McColor;
  if (hue < 40 || hue >= 350) best = L > 0.55 ? 'red' : 'dark-red'; // red, rose
  else if (hue < 75) best = 'gold'; // orange, amber
  else if (hue < 112) best = L > 0.7 ? 'yellow' : 'gold'; // yellow
  else if (hue < 172) best = L > 0.62 ? 'green' : 'dark-green'; // lime, green, emerald
  else if (hue < 245) best = L > 0.62 ? 'aqua' : 'dark-aqua'; // teal, cyan, sky
  else if (hue < 290) best = L > 0.42 ? 'blue' : 'dark-blue'; // blue, indigo
  else best = L > 0.55 ? 'light-purple' : 'dark-purple'; // violet, purple, fuchsia, pink
  return { kind: 'mc', name: best, hex: MC_COLORS[best] };
}

export function rampRgb(step: RampStep) {
  return hexToRgb(RAMP[step])!;
}

/** OKLCH (L 0–1 or %, C, H deg) → sRGB 0–255. */
export function oklchToRgb(L: number, C: number, H: number) {
  const hr = (H * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return {
    r: toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
}

export function hslToRgb(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}
