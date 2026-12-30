import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { MenuButton } from '@/components/MenuButton';
import { he } from '@/i18n/he';
import type { Session } from '@/state/SimulationProvider';
import { colors, radius, rtlText, spacing, typography } from '@/theme';

const t = he.simulation;

interface Props {
  attempts: Session['diagnosisAttempts'];
  onSubmit(diagnosis: string): void;
}

export function DiagnosisPanel({ attempts, onSubmit }: Props) {
  const [diagnosis, setDiagnosis] = useState('');
  const submit = () => {
    if (!diagnosis.trim()) return;
    onSubmit(diagnosis);
    setDiagnosis('');
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={typography.heading}>{t.diagnosisTitle}</Text>
      <Text style={typography.caption}>{t.diagnosisHint}</Text>
      <TextInput
        value={diagnosis}
        onChangeText={setDiagnosis}
        onSubmitEditing={submit}
        returnKeyType="done"
        maxLength={80}
        placeholder={t.diagnosisPlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t.diagnosisPlaceholder}
        style={styles.input}
      />
      <MenuButton primary icon="checkmark-circle" label={t.submitDiagnosis} onPress={submit} />

      <View accessibilityLiveRegion="polite" style={styles.attempts}>
        {attempts.map(({ text, result }, index) => (
          result !== 'correct' && (
            <View key={index} style={styles.attempt}>
              <Ionicons
                name={result === 'partial' ? 'compass' : 'close-circle'}
                size={24}
                color={result === 'partial' ? colors.accent : colors.warning}
              />
              <View style={styles.attemptTexts}>
                <Text style={typography.body}>{text}</Text>
                <Text style={typography.caption}>{t.diagnosisResult[result]}</Text>
              </View>
            </View>
          )
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  input: {
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 18,
    ...rtlText,
  },
  attempts: { gap: spacing.sm },
  attempt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  attemptTexts: { flex: 1 },
});
