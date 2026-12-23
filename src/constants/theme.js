// ─── PLAN YOUR MEDICINE ─── Theme Constants ───────────────────────────────
// Palette: Muted Navy + Soft Gold Accents

export const COLORS = {
  // Primary Navy Scale
  navy: {
    deepest: '#0D1B2A',
    deep:    '#1B2E45',
    mid:     '#243B55',
    soft:    '#2E4A6B',
    muted:   '#3D5A80',
    light:   '#4A6FA5',
    pale:    '#6B8DBF',
    ghost:   '#8AAAD4',
  },

  // Gold Accent Scale
  gold: {
    deep:    '#8B6914',
    warm:    '#B8860B',
    pure:    '#C9961A',
    soft:    '#D4A843',
    light:   '#E8C56A',
    pale:    '#F0D48A',
    ghost:   '#F7E9BB',
  },

  // Neutrals
  neutral: {
    black:   '#080E14',
    darkest: '#101820',
    dark:    '#1A2535',
    mid:     '#2A3A50',
    slate:   '#4A5D75',
    cool:    '#6B7F9A',
    mist:    '#9BAFC5',
    light:   '#C8D8E8',
    pale:    '#E2EBF4',
    ghost:   '#F0F5FA',
    white:   '#FAFCFF',
  },

  // Semantic
  success: '#4A8C6A',
  successLight: '#6AAF8A',
  warning: '#B8860B',
  error:   '#8C3A3A',
  errorLight: '#C05050',

  // Backgrounds
  bg: {
    primary:   '#0D1B2A',
    secondary: '#1B2E45',
    card:      '#1E3350',
    elevated:  '#243B55',
    input:     '#162333',
  },

  // Text
  text: {
    primary:   '#F0F5FA',
    secondary: '#9BAFC5',
    muted:     '#6B7F9A',
    gold:      '#D4A843',
    goldLight: '#E8C56A',
    inverse:   '#0D1B2A',
  },
};

export const FONTS = {
  display: 'Playfair Display',
  body:    'DM Sans',
  mono:    'DM Mono',
};

export const SPACING = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
  xxxl: 64,
};

export const RADIUS = {
  sm:   8,
  md:   16,
  lg:   24,
  xl:   32,
  full: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  gold: {
    shadowColor: '#D4A843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};
