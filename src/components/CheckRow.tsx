import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

interface Props {
  label: string;
  checked: boolean;
  onPress(): void;
}

export function CheckRow({ label, checked, onPress }: Props) {
  return (
    <PressableScale
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={[styles.row, checked && styles.checked]}
    >
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={checked ? colors.accent : colors.textMuted} />
      <Text style={[typography.body, styles.label]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  checked: { borderColor: colors.accent },
  label: { flex: 1 },
});

/** Adds the value, or removes it if it is already there. */
export const toggled = <Value,>(values: readonly Value[], value: Value): Value[] =>
  values.includes(value) ? values.filter((other) => other !== value) : [...values, value];
