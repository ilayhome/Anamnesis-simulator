import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, minTouchSize, radius } from '@/theme';

interface Props<Value extends string> {
  label: string;
  options: readonly { value: NoInfer<Value>; label: string }[];
  value: Value;
  onChange(value: NoInfer<Value>): void;
}

export function SegmentedControl<Value extends string>({ label, options, value, onChange }: Props<Value>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.control}>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked }}
            onPress={() => onChange(option.value)}
            style={[styles.option, checked && styles.checked]}
          >
            <Text style={[styles.text, checked && styles.checkedText]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  control: {
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  option: { flex: 1, minHeight: minTouchSize, alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: colors.accent },
  text: { fontSize: 16, color: colors.text },
  checkedText: { color: colors.onAccent, fontWeight: '700' },
});
