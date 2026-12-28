export const lightColors = {
  background: '#F7F6F3',
  surface: '#FFFFFF',
  raised: '#ECEBF3',
  ink: '#171738',
  muted: '#626278',
  line: '#DFDFE8',
  accent: '#FFCE27',
  accentInk: '#181638',
  positive: '#087461',
  negative: '#B74331',
  violet: '#E2DFFB',
  orange: '#FCE3CD',
  hero: '#18173E',
  heroText: '#FFFCF6',
  overlay: 'rgba(9,8,36,.52)',
};
export const darkColors: typeof lightColors = {
  background: '#101023',
  surface: '#1C1C35',
  raised: '#292941',
  ink: '#F9F8FF',
  muted: '#B3B3CC',
  line: '#393953',
  accent: '#FFCE27',
  accentInk: '#181638',
  positive: '#6EE4C5',
  negative: '#FF9B87',
  violet: '#463E73',
  orange: '#633F32',
  hero: '#25234F',
  heroText: '#FFFCF6',
  overlay: 'rgba(3,3,18,.72)',
};
export type Colors = typeof lightColors;
export const space = { xs: 4, sm: 8, md: 12, lg: 20, xl: 28, xxl: 36 };
export const radius = { sm: 12, md: 20, lg: 28, pill: 999 };
