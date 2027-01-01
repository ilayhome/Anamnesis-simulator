import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionOverlay } from '@/components/ActionOverlay';
import { MenuButton } from '@/components/MenuButton';
import { MedicineTable } from '@/components/medicine/MedicineTable';
import { PressableScale } from '@/components/motion/PressableScale';
import { treatmentScenes } from '@/components/treatment/scenes';
import { useActionRun } from '@/components/useActionRun';
import {
  dispositionIds,
  dispositions,
  needsConsultation,
  offeredLevelIds,
  trainingLevels,
  treatmentGroups,
  treatments as treatmentLabels,
  type DispositionId,
  type TrainingLevel,
  type TreatmentId,
} from '@/engine/managementActions';
import { he } from '@/i18n/he';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import type { Plan } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

const t = he.simulation;

interface Props {
  appearance: PatientAppearance;
  level: TrainingLevel;
  treatments: TreatmentId[];
  /** Already given; these cannot be taken back. */
  given: TreatmentId[];
  /** A senior caregiver was already consulted. */
  consulted: boolean;
  disposition?: DispositionId;
  diagnosed: boolean;
  solved: boolean;
  onChangeLevel(level: TrainingLevel): void;
  onChange(change: Partial<Plan>): void;
  onGive(): void;
  onConsult(): void;
  onWait(minutes: number): void;
  onDocument(): void;
  onReport(): void;
  /** How many facts are in the report to the doctor. */
  reported: number;
  onFinish(): void;
}

const WAIT_MINUTES = 5;

export function TreatmentPanel(props: Props) {
  const { appearance, level, treatments, given, consulted, disposition, diagnosed, solved } = props;
  const { onChangeLevel, onChange, onGive, onConsult, onWait, onDocument, onReport, reported, onFinish } = props;
  const { active, start, stop } = useActionRun<TreatmentId>(() => duration.treatment);
  const Scene = active && treatmentScenes[active];

  const toggle = (id: TreatmentId) =>
    onChange({ treatments: treatments.includes(id) ? treatments.filter((other) => other !== id) : [...treatments, id] });
  const newTreatments = treatments.filter((id) => !given.includes(id));
  const give = () => {
    onGive();
    start(...newTreatments);
  };
  const canFinish = diagnosed && disposition !== undefined;

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.content}>
        {offeredLevelIds.length > 1 && (
          <Section title={t.trainingLevel} hint={t.trainingLevelHint}>
            {offeredLevelIds.map((id) => (
              <Choice key={id} kind="radio" label={trainingLevels[id]} selected={id === level} onPress={() => onChangeLevel(id)} />
            ))}
          </Section>
        )}
        <Section title={t.treatmentsTitle} hint={t.treatmentsHint}>
          <Text style={typography.caption}>{t.scopeOf(trainingLevels[level])}</Text>
          {treatmentGroups.map(({ label, onTable, treatments: ids, alsoListed = [] }) => (
            <View key={label} style={styles.group}>
              <Text accessibilityRole="header" style={styles.groupTitle}>{label}</Text>
              {onTable && <MedicineTable chosen={treatments} given={given} level={level} consulted={consulted} onToggle={toggle} />}
              {!onTable && [...ids, ...alsoListed].map((id) => (
                <Choice
                  key={id}
                  kind="checkbox"
                  label={treatmentLabels[id]}
                  selected={treatments.includes(id)}
                  note={given.includes(id) ? t.given : undefined}
                  hint={needsConsultation(id, level) ? (consulted ? t.approved : t.needsConsultation) : undefined}
                  onPress={() => toggle(id)}
                />
              ))}
            </View>
          ))}
          <MenuButton icon="call" label={t.consult} onPress={consulted ? undefined : onConsult} disabledNote={t.consultDone} />
          {consulted && <Text accessibilityLiveRegion="polite" style={typography.caption}>{t.consultAnswer}</Text>}
          <MenuButton icon="medkit" label={t.giveTreatments} onPress={newTreatments.length > 0 ? give : undefined} disabledNote={t.nothingToGive} />
          <MenuButton icon="hourglass" label={t.wait(WAIT_MINUTES)} onPress={() => onWait(WAIT_MINUTES)} />
        </Section>
        <Section title={t.dispositionTitle}>
          {dispositionIds.map((id) => (
            <Choice key={id} kind="radio" label={dispositions[id]} selected={id === disposition} onPress={() => onChange({ disposition: id })} />
          ))}
        </Section>
        <MenuButton icon="create" label={t.document} onPress={onDocument} />
        <MenuButton icon="megaphone" label={t.report} onPress={onReport} />
        {reported > 0 && <Text style={typography.caption}>{he.report.chosen(reported)}</Text>}
        <MenuButton
          primary
          icon="flag"
          label={diagnosed && !solved ? t.finishUnsolved : t.finish}
          onPress={canFinish ? onFinish : undefined}
          disabledNote={diagnosed ? t.finishNeedsDisposition : t.finishNeedsDiagnosis}
        />
      </ScrollView>
      {active && Scene && (
        <ActionOverlay
          key={active}
          label={treatmentLabels[active]}
          time={duration.treatment}
          note={t.treatmentNote}
          render={(progress) => <Scene progress={progress} appearance={appearance} />}
          onSkip={stop}
        />
      )}
    </View>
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
  /** Something to know before choosing. */
  hint?: string;
  onPress(): void;
}

const choiceIcons = {
  radio: { on: 'radio-button-on', off: 'radio-button-off' },
  checkbox: { on: 'checkbox', off: 'square-outline' },
} as const;

function Choice({ kind, label, selected, note, hint, onPress }: ChoiceProps) {
  return (
    <PressableScale
      accessibilityRole={kind}
      accessibilityLabel={note ? `${label}, ${note}` : label}
      accessibilityHint={hint}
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
      <View style={styles.choiceLabel}>
        <Text style={typography.body}>{label}</Text>
        {hint && <Text style={typography.caption}>{hint}</Text>}
      </View>
      {note && <Text style={typography.caption}>{note}</Text>}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  content: { gap: spacing.lg, paddingVertical: spacing.md },
  section: { gap: spacing.sm },
  group: { gap: spacing.sm, marginTop: spacing.xs },
  groupTitle: { ...typography.caption, color: colors.accent },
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
