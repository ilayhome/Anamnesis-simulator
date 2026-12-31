import { Platform, StyleSheet, type TextStyle } from 'react-native';

export const colors = {
  background: '#020B1A',
  surface: '#06182F',
  surfaceRaised: '#0C2A4D',
  border: '#1F5480',
  accent: '#19E3DC',
  onAccent: '#02201F',
  text: '#F1F5FB',
  textMuted: '#A9BFD8',
  /** Traces on the vital signs monitor. */
  monitorScreen: '#03101C',
  heartTrace: '#3BE8A0',
  oxygenTrace: '#7DD3FC',
  pressureTrace: '#F87171',
  breathingTrace: '#C4B5FD',
  blood: '#F87171',
  skin: '#E8B48E',
  warning: '#FBBF24',
  warningSurface: '#2A1F06',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 8, md: 14, pill: 999 } as const;

/** Screens lower than this start with less decoration. */
export const SHORT_SCREEN = 720;

/** Light around the selected or main control. */
export const glow = { boxShadow: '0 0 12px rgba(25, 227, 220, 0.45)' } as const;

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
