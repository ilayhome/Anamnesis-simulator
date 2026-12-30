import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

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
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, accent && styles.accent, (pressed || disabled) && styles.dimmed]}
    >
      <Ionicons name={icon} size={24} color={accent ? colors.onAccent : colors.text} />
    </Pressable>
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
