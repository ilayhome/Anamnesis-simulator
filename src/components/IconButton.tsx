import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { colors, minTouchSize, radius } from '@/theme';

interface Props {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress(): void;
  variant?: 'plain' | 'accent';
  disabled?: boolean;
}

export function IconButton({ icon, label, onPress, variant = 'plain', disabled }: Props) {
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
      <Ionicons name={icon} size={24} color={accent ? colors.onAccent : colors.text} />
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
  accent: { backgroundColor: colors.accent },
  dimmed: { opacity: 0.5 },
});
