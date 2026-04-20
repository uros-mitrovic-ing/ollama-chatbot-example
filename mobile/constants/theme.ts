export const Colors = {
  primary: '#FF6B35',

  glass: {
    light: 'rgba(255, 255, 255, 0.72)',
    medium: 'rgba(255, 255, 255, 0.45)',
    dark: 'rgba(255, 255, 255, 0.18)',
    ultraDark: 'rgba(0, 0, 0, 0.35)',
  },

  glassDark: {
    light: 'rgba(45, 45, 50, 0.85)',
    medium: 'rgba(35, 35, 40, 0.72)',
    dark: 'rgba(25, 25, 30, 0.65)',
    ultraDark: 'rgba(15, 15, 20, 0.85)',
  },

  gradients: {
    primary: ['#FF6B35', '#E85D04'],
    ollama: ['#FF8C42', '#FFD166'],
    ambient: ['#1a1a2e', '#2d1b4e', '#1e3a5f'],
    glass: ['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.05)'],
    glassDark: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.02)'],
  },

  text: {
    primary: '#000000',
    secondary: 'rgba(0, 0, 0, 0.6)',
    tertiary: 'rgba(0, 0, 0, 0.4)',
    inverse: '#FFFFFF',
  },

  textDark: {
    primary: '#FFFFFF',
    secondary: 'rgba(255, 255, 255, 0.7)',
    tertiary: 'rgba(255, 255, 255, 0.5)',
    inverse: '#000000',
  },

  background: {
    light: '#F2F2F7',
    dark: '#0a0a0f',
  },

  bubble: {
    user: 'rgba(255, 107, 53, 0.9)',
    userGradient: ['#FF6B35', '#E85D04'],
    assistant: 'rgba(255, 255, 255, 0.75)',
    assistantDark: 'rgba(45, 45, 55, 0.75)',
  },

  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
};

export const Typography = {
  title1: {
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: 0.36,
  },
  title2: {
    fontSize: 22,
    fontWeight: '700' as const,
    letterSpacing: 0.35,
  },
  headline: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.41,
  },
  body: {
    fontSize: 17,
    fontWeight: '400' as const,
    letterSpacing: -0.41,
  },
  subheadline: {
    fontSize: 15,
    fontWeight: '400' as const,
    letterSpacing: -0.24,
  },
  footnote: {
    fontSize: 13,
    fontWeight: '400' as const,
    letterSpacing: -0.08,
  },
  caption1: {
    fontSize: 12,
    fontWeight: '400' as const,
    letterSpacing: 0,
  },
  caption2: {
    fontSize: 11,
    fontWeight: '400' as const,
    letterSpacing: 0.07,
  },
};

export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
  },
  glow: {
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
};
