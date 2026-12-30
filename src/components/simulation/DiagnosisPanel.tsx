import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { MenuButton } from '@/components/MenuButton';
import type { DiagnosisResult } from '@/engine/virtualPatient';
import { he } from '@/i18n/he';
import type { Session } from '@/state/SimulationProvider';
import { colors, radius, rtlText, spacing, typography } from '@/theme';

const t = he.simulation;

const resultIcons = {
  correct: { name: 'checkmark-circle', color: colors.accent },
  partial: { name: 'compass', color: colors.accent },
  incorrect: { name: 'close-circle', color: colors.warning },
} as const satisfies Record<DiagnosisResult, { name: string; color: string }>;

interface Props {
  attempts: Session['diagnosisAttempts'];
  solved: boolean;
  alternatives: string[];
  onSubmit(diagnosis: string): void;
  onChangeAlternatives(alternatives: string[]): void;
  onContinue(): void;
}

export function DiagnosisPanel({ attempts, solved, alternatives, onSubmit, onChangeAlternatives, onContinue }: Props) {
  const [diagnosis, setDiagnosis] = useState('');
  const [alternative, setAlternative] = useState('');

  const submit = () => {
    if (!diagnosis.trim()) return;
    onSubmit(diagnosis);
    setDiagnosis('');
  };
  const addAlternative = () => {
    const text = alternative.trim();
    if (text && !alternatives.includes(text)) onChangeAlternatives([...alternatives, text]);
    setAlternative('');
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={typography.heading}>{t.diagnosisTitle}</Text>
      {!solved && (
        <>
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
        </>
      )}

      <View accessibilityLiveRegion="polite" style={styles.group}>
        {attempts.map(({ text, result }, index) => (
          <View key={index} style={styles.row}>
            <Ionicons {...resultIcons[result]} size={24} />
            <View style={styles.fill}>
              <Text style={typography.body}>{text}</Text>
              <Text style={typography.caption}>{t.diagnosisResult[result]}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text accessibilityRole="header" style={typography.heading}>{t.alternativesTitle}</Text>
      <Text style={typography.caption}>{t.alternativesHint}</Text>
      <View style={styles.inputRow}>
        <TextInput
          value={alternative}
          onChangeText={setAlternative}
          onSubmitEditing={addAlternative}
          submitBehavior="submit"
          returnKeyType="done"
          maxLength={80}
          placeholder={t.alternativesPlaceholder}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={t.alternativesPlaceholder}
          style={[styles.input, styles.fill]}
        />
        <IconButton icon="add" label={t.addAlternative} variant="accent" disabled={!alternative.trim()} onPress={addAlternative} />
      </View>
      <View style={styles.group}>
        {alternatives.map((text) => (
          <View key={text} style={styles.row}>
            <Text style={[typography.body, styles.fill]}>{text}</Text>
            <IconButton
              icon="close"
              label={t.removeAlternative(text)}
              onPress={() => onChangeAlternatives(alternatives.filter((other) => other !== text))}
            />
          </View>
        ))}
      </View>

      {solved && <MenuButton primary icon="medkit" label={t.toTreatment} onPress={onContinue} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  fill: { flex: 1, minWidth: 0 },
  group: { gap: spacing.sm },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
});
