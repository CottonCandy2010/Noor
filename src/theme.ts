/**
 * Noor's colours.
 * Values come from docs/design-tokens.json.
 * TODO: import docs/design-tokens.json once pull request #18 merges.
 *
 * goldDeep is only the deeper gold. Use it for shading, or for a gold
 * border on a light background. Do not use it as text. Do not add green.
 */
export const colours = {
  indigo: '#242C79',
  indigoPressed: '#191F55',
  indigoTintLight: '#E5E6EF',
  indigoTintMid: '#D3D5E4',
  gold: '#FED14B',
  goldDeep: '#F8B830',
  starGlowCream: '#FEFAC2',
  background: '#FFFEF0',
  textDark: '#101436',
  white: '#FFFFFF',
  successBackground: '#CFEAF7',
  successText: '#0E4F6E',
  warningBackground: '#FFF1C9',
  warningText: '#242C79',
  errorBackground: '#FBDCE4',
  errorText: '#8E1E45',
  disabledBackground: '#C9CAD3',
  disabledText: '#101436',
} as const;
