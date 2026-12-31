import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MenuButton } from '@/components/MenuButton';
import { PressableScale } from '@/components/motion/PressableScale';
import {
  dispositionIds,
  dispositions,
  trainingLevelIds,
  trainingLevels,
  treatmentIds,
  treatments as treatmentLabels,
  type DispositionId,
  type TrainingLevel,
  type TreatmentId,
} from '@/engine/managementActions';
import { he } from '@/i18n/he';
import type { Plan } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

const t = he.simulation;

interface Props {
  level: TrainingLevel;
  treatments: TreatmentId[];
  /** Already given; these cannot be taken back. */
  given: TreatmentId[];
  disposition?: DispositionId;
  diagnosed: boolean;
  solved: boolean;
  onChangeLevel(level: TrainingLevel): void;
  onChange(change: Partial<Plan>): void;
  onGive(): void;
  onWait(minutes: number): void;
  onFinish(): void;
}

const WAIT_MINUTES = 5;

export function TreatmentPanel(props: Props) {
  const { level, treatments, given, disposition, diagnosed, solved, onChangeLevel, onChange, onGive, onWait, onFinish } = props;

  const toggle = (id: TreatmentId) =>
    onChange({ treatments: treatments.includes(id) ? treatments.filter((other) => other !== id) : [...treatments, id] });
  const hasNewTreatment = treatments.some((id) => !given.includes(id));
  const canFinish = diagnosed && disposition !== undefined;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Section title={t.trainingLevel} hint={t.trainingLevelHint}>
        {trainingLevelIds.map((id) => (
          <Choice key={id} kind="radio" label={trainingLevels[id]} selected={id === level} onPress={() => onChangeLevel(id)} />
        ))}
      </Section>
      <Section title={t.treatmentsTitle} hint={t.treatmentsHint}>
        {treatmentIds.map((id) => (
          <Choice
            key={id}
            kind="checkbox"
            label={treatmentLabels[id]}
            selected={treatments.includes(id)}
            note={given.includes(id) ? t.given : undefined}
            onPress={() => toggle(id)}
          />
        ))}
        <MenuButton icon="medkit" label={t.giveTreatments} onPress={hasNewTreatment ? onGive : undefined} disabledNote={t.nothingToGive} />
        <MenuButton icon="hourglass" label={t.wait(WAIT_MINUTES)} onPress={() => onWait(WAIT_MINUTES)} />
      </Section>
      <Section title={t.dispositionTitle}>
        {dispositionIds.map((id) => (
          <Choice key={id} kind="radio" label={dispositions[id]} selected={id === disposition} onPress={() => onChange({ disposition: id })} />
        ))}
      </Section>
      <MenuButton
        primary
        icon="flag"
        label={diagnosed && !solved ? t.finishUnsolved : t.finish}
        onPress={canFinish ? onFinish : undefined}
        disabledNote={diagnosed ? t.finishNeedsDisposition : t.finishNeedsDiagnosis}
      />
    </ScrollView>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={typography.heading}>{title}</Text>
      {hint && <Text style={typography.caption}>{hint}</Text>}
      {children}
    </View>
  );
}

interface ChoiceProps {
  kind: 'radio' | 'checkbox';
  label: string;
  selected: boolean;
  /** Explains why the choice is locked. */
  note?: string;
  onPress(): void;
}

const choiceIcons = {
  radio: { on: 'radio-button-on', off: 'radio-button-off' },
  checkbox: { on: 'checkbox', off: 'square-outline' },
} as const;

function Choice({ kind, label, selected, note, onPress }: ChoiceProps) {
  return (
    <PressableScale
      accessibilityRole={kind}
      accessibilityLabel={note ? `${label}, ${note}` : label}
      accessibilityState={{ checked: selected, disabled: note !== undefined }}
      disabled={note !== undefined}
      onPress={onPress}
      style={[styles.choice, selected && styles.selected]}
    >
      <Ionicons
        name={choiceIcons[kind][selected ? 'on' : 'off']}
        size={24}
        color={selected ? colors.accent : colors.textMuted}
      />
      <Text style={[typography.body, styles.choiceLabel]}>{label}</Text>
      {note && <Text style={typography.caption}>{note}</Text>}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingVertical: spacing.md },
  section: { gap: spacing.sm },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.accent },
  choiceLabel: { flex: 1 },
});
