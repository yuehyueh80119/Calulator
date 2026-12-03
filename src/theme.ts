/** Grand Archive elements – each player picks one as their colour theme. */
export interface Element {
  key: string;
  name: string;
  color: string; // accent / glow
}

export const ELEMENTS: Element[] = [
  { key: 'fire', name: '火', color: '#E8613C' },
  { key: 'water', name: '水', color: '#3F8CF0' },
  { key: 'wind', name: '風', color: '#38C29A' },
  { key: 'arcane', name: '秘', color: '#9C6BFF' },
  { key: 'astra', name: '星', color: '#E2B85A' },
  { key: 'luxem', name: '光', color: '#F2E6C4' },
  { key: 'umbra', name: '影', color: '#C2477A' },
  { key: 'norm', name: '無', color: '#8E9AAF' },
];

export const DEFAULT_COLORS = [ELEMENTS[5].color, ELEMENTS[1].color]; // top: 光 Luxem, bottom: 水 Water

export const C = {
  bg: '#08080B',
  surface: '#141419',
  surface2: '#1C1C23',
  line: 'rgba(255,255,255,0.08)',
  gold: '#D9BC7E',
  goldDim: 'rgba(217,188,126,0.35)',
  goldLine: 'rgba(217,188,126,0.28)',
  ink: '#F3EEE4',
  inkDim: 'rgba(243,238,228,0.55)',
  inkFaint: 'rgba(243,238,228,0.28)',
};

export const FONT = {
  numeral: 'Cinzel_700Bold',
  numeralLight: 'Cinzel_500Medium',
};

/**
 * Vertical metrics of Cinzel Bold digits, as fractions of the font size (from the font file:
 * ascent 976, descent 372, digit height ~714 per 1000 units).
 * Numerals are laid out with the font's natural line height (no `lineHeight`), which iOS would
 * otherwise clip. In that box the digits sit high, so:
 * - `centerOffset`: shift the text down by this much to put the digits on the box's centre;
 * - `inset`: once shifted, the empty space between the box edge and the digits, top and bottom.
 */
export const NUMERAL_METRICS = { centerOffset: 0.048, inset: 0.31 };

export function elementOf(color: string): Element {
  return ELEMENTS.find((e) => e.color === color) ?? ELEMENTS[0];
}

/** Mix a hex colour toward black. amount 0..1 */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(c * (1 - amount));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
