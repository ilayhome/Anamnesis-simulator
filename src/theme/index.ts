import { Platform, StyleSheet, type TextStyle } from 'react-native';

export const colors = {
  background: '#0B1730',
  surface: '#14244A',
  surfaceRaised: '#1C3060',
  border: '#2E4680',
  accent: '#2DD4BF',
  onAccent: '#06231F',
  text: '#F1F5FB',
  textMuted: '#B4C2DC',
  /** Traces on the vital signs monitor. */
  monitorScreen: '#060D1D',
  heartTrace: '#2DD4BF',
  oxygenTrace: '#7DD3FC',
  pressureTrace: '#F87171',
  breathingTrace: '#C4B5FD',
  blood: '#F87171',
  skin: '#E8B48E',
  warning: '#FBBF24',
  warningSurface: '#3A2E10',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 8, md: 14, pill: 999 } as const;

/** Minimum touch target, in density-independent pixels. */
export const minTouchSize = 48;

/**
 * Right-to-left text. On native, 'start' follows the RTL layout. React Native
 * Web resolves 'start' from its own LTR default, so it needs an explicit side.
 */
export const rtlText: TextStyle = {
  textAlign: Platform.OS === 'web' ? 'right' : 'start',
  writingDirection: 'rtl',
};

export const typography = StyleSheet.create({
  title: { color: colors.text, fontSize: 28, fontWeight: '700', ...rtlText },
  heading: { color: colors.text, fontSize: 20, fontWeight: '700', ...rtlText },
  body: { color: colors.text, fontSize: 16, lineHeight: 24, ...rtlText },
  caption: { color: colors.textMuted, fontSize: 14, lineHeight: 20, ...rtlText },
});
