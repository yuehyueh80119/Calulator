export const PALETTE = [
  '#F78BF8', // pink
  '#3D45FA', // blue
  '#FF6B5B', // coral
  '#FFC93C', // amber
  '#3DDC97', // green
  '#2EC4F1', // cyan
  '#A06CF5', // violet
  '#F5F5F5', // white
  '#6B6B78', // slate
];

export const RAINBOW = ['#FF9AD5', '#FFE36E', '#9BF29B', '#6EE7FF', '#B79CFF'];
export const MENU_COLORS = ['#FFE36E', '#3FD0F5', '#A68BFF', '#FF2E63', '#2EDB6C'];

/** Darken a hex colour by mixing it with black. amount 0..1 */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(c * (1 - amount));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Pick black or white text for a background colour. */
export function inkFor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.35 ? '#000000' : '#FFFFFF';
}
