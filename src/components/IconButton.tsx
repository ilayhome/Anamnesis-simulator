import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { colors, glow, minTouchSize, radius } from '@/theme';

interface Props {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress(): void;
  variant?: 'plain' | 'accent';
  disabled?: boolean;
  /** For icons that point the wrong way in a right-to-left layout. */
  mirrored?: boolean;
}

export function IconButton({ icon, label, onPress, variant = 'plain', disabled, mirrored }: Props) {
  const accent = variant === 'accent';
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, accent && styles.accent, disabled && styles.dimmed]}
    >
      <Ionicons name={icon} size={24} color={accent ? colors.onAccent : colors.text} style={mirrored && styles.mirrored} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: minTouchSize,
    height: minTouchSize,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accent: { backgroundColor: colors.accent, ...glow },
  mirrored: { transform: [{ scaleX: -1 }] },
  dimmed: { opacity: 0.5 },
});
