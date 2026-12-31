import { Pressable, StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

/** Asks before something is deleted. */
export function ConfirmCard({ question, onConfirm, onCancel }: { question: string; onConfirm(): void; onCancel(): void }) {
  return (
    <View style={styles.card}>
      <Text style={typography.body}>{question}</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" style={styles.button} onPress={onConfirm}>
          <Text style={[typography.body, styles.destructive]}>{he.simulation.confirm}</Text>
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
