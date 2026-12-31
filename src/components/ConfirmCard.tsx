import { Pressable, StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

/** Asks before something is deleted. */
interface Props {
  question: string;
  confirmLabel?: string;
  onConfirm(): void;
  onCancel(): void;
}

export function ConfirmCard({ question, confirmLabel = he.simulation.confirm, onConfirm, onCancel }: Props) {
  return (
    <View style={styles.card}>
      <Text style={typography.body}>{question}</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" style={styles.button} onPress={onConfirm}>
          <Text style={[typography.body, styles.destructive]}>{confirmLabel}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.button} onPress={onCancel}>
          <Text style={typography.body}>{he.simulation.cancel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  actions: { flexDirection: 'row', gap: spacing.lg },
  button: { minHeight: minTouchSize, justifyContent: 'center' },
  destructive: { color: colors.warning, fontWeight: '700' },
});
