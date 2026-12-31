import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CheckRow, toggled } from '@/components/CheckRow';
import { MenuButton } from '@/components/MenuButton';
import { getCase } from '@/data/caseRepository';
import { evaluateOutbreak, outbreakStepIds, outbreakSteps, type OutbreakReport, type OutbreakStep } from '@/engine/parade';
import { he } from '@/i18n/he';
import { useParade, type Parade } from '@/state/SimulationProvider';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.parade.outbreak;
const nameOf = (caseId: string) => getCase(caseId)?.patientName ?? '';

/** The player says which soldiers are connected, and what to do first. `last` is after everyone was seen. */
export function OutbreakForm({ parade, last }: { parade: Parade; last?: boolean }) {
  const { reportOutbreak } = useParade();
  const [who, setWho] = useState<string[]>([]);
  const [steps, setSteps] = useState<OutbreakStep[]>([]);
  if (parade.outbreakReport) return <Text style={typography.caption}>{t.sent}</Text>;
  const seen = parade.caseIds.slice(0, parade.results.length);
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={typography.heading}>{t.title}</Text>
      <Text style={typography.caption}>{last ? t.lastChance : t.hint}</Text>
      <Text style={styles.label}>{t.who}</Text>
      {seen.map((id) => (
        <CheckRow
          key={id}
          label={`${nameOf(id)}: ״${getCase(id)?.openingComplaint}״`}
          checked={who.includes(id)}
          onPress={() => setWho(toggled(who, id))}
        />
      ))}
      <Text style={styles.label}>{t.steps}</Text>
      {outbreakStepIds.map((id) => (
        <CheckRow key={id} label={outbreakSteps[id].label} checked={steps.includes(id)} onPress={() => setSteps(toggled(steps, id))} />
      ))}
      <MenuButton
        primary
        icon="megaphone"
        label={t.send}
        disabledNote={t.needsTwo}
        onPress={who.length >= 2 ? () => reportOutbreak({ caseIds: who, steps }) : undefined}
      />
      {last && <MenuButton icon="close" label={t.skip} onPress={() => reportOutbreak({ caseIds: [], steps: [] })} />}
    </View>
  );
}

/** Shown only once the whole parade is over. */
export function OutbreakSummary({ caseIds, report }: { caseIds: readonly string[]; report: OutbreakReport }) {
  const result = evaluateOutbreak(caseIds, report);
  const reported = report.caseIds.length > 0;
  const lines = [
    t.patients(result.related.map(nameOf)),
    ...(reported
      ? [
          t.found(result.found, result.related.length),
          ...(result.wrong.length > 0 ? [t.wrong(result.wrong.map(nameOf))] : []),
          // Marking unrelated soldiers is not an early discovery.
          ...(result.found >= 2 ? [result.delay === 0 ? t.onTime : t.delay(result.delay)] : []),
          ...result.missedSteps.map((id) => t.stepMissed(outbreakSteps[id].label)),
          ...result.wrongSteps.map((id) => t.stepWrong(outbreakSteps[id].label)),
          ...(result.missedSteps.length + result.wrongSteps.length === 0 ? [t.stepsRight] : []),
        ]
      : [t.missed]),
  ];
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={typography.heading}>{t.result}</Text>
      {lines.map((line) => <Text key={line} style={typography.body}>{line}</Text>)}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  label: { ...typography.body, color: colors.accent },
});
