import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmCard } from '@/components/ConfirmCard';
import { Header } from '@/components/Header';
import { MenuButton } from '@/components/MenuButton';
import { WaitingLine } from '@/components/parade/WaitingLine';
import { PressableScale } from '@/components/motion/PressableScale';
import { PatientAvatar, PatientPortrait } from '@/components/patient/PatientAvatar';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { ModePicker } from '@/components/ModePicker';
import { OutbreakForm, OutbreakSummary } from '@/components/parade/Outbreak';
import { SegmentedControl } from '@/components/SegmentedControl';
import { getCase } from '@/data/caseRepository';
import { patientTypeIds, patientTypes, typeLabel, type PatientTypeId } from '@/data/parade/patientTypes';
import { parseSoldierId } from '@/engine/parade';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import { useParade, useStartedCases, type Parade } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

const t = he.parade;

/** Sick parade: several soldiers, one after another. The next one is called only by the player. */
export default function ParadeScreen() {
  const { parade } = useParade();
  return (
    <Screen>
      <Header title={t.title} />
      <ScrollView contentContainerStyle={styles.content}>
        {!parade ? <Setup /> : parade.results.length < parade.caseIds.length ? <Line parade={parade} /> : parade.outbreak && !parade.outbreakReport ? <OutbreakForm parade={parade} last /> : <Summary parade={parade} />}
        <Text style={typography.caption}>{he.disclaimer}</Text>
      </ScrollView>
    </Screen>
  );
}

const sizes = ['3', '5', '7'] as const;
const kinds = ['mixed', 'outbreak'] as const;

function Setup() {
  const { startParade, previous } = useParade();
  const [size, setSize] = useState<(typeof sizes)[number]>('3');
  const [kind, setKind] = useState<(typeof kinds)[number]>('mixed');
  return (
    <>
      <Text style={typography.body}>{t.intro}</Text>
      <ReviewBadge status="draft" />
      <Text style={typography.heading}>{t.kindTitle}</Text>
      <SegmentedControl label={t.kindTitle} options={kinds.map((value) => ({ value, label: t.kind[value] }))} value={kind} onChange={setKind} />
      <Text style={typography.caption}>{t.kindHint[kind]}</Text>
      <Text style={typography.heading}>{t.size}</Text>
      <SegmentedControl label={t.size} options={sizes.map((value) => ({ value, label: value }))} value={size} onChange={setSize} />
      <Text style={typography.heading}>{he.cases.modeTitle}</Text>
      <ModePicker />
      <TypeGuide />
      <MenuButton primary icon="walk" label={t.start} onPress={() => startParade(Number(size), kind === 'outbreak')} />
      {previous && previous.results.length > 0 && <Results title={t.previous} parade={previous} />}
    </>
  );
}

function nameOf(caseId: string) {
  const patient = getCase(caseId);
  return patient?.visit ? `${patient.patientName} (${t.visit(patient.visit)})` : (patient?.patientName ?? '');
}

/** What each type of patient does, and what to check. The same list for everyone. */
function TypeGuide() {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.card}>
      <PressableScale accessibilityRole="button" accessibilityLabel={t.types} accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={styles.result}>
        <Ionicons name="people-circle" size={24} color={colors.accent} />
        <Text style={[typography.heading, styles.fill]}>{t.types}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={22} color={colors.accent} />
      </PressableScale>
      {open && patientTypeIds.map((type) => <TypeHint key={type} type={type} sex="male" />)}
      {open && <Text style={typography.caption}>{t.typesNote}</Text>}
    </View>
  );
}

function TypeHint({ type, sex }: { type: PatientTypeId; sex: 'male' | 'female' }) {
  return (
    <View accessible style={styles.type}>
      <Text style={styles.typeLabel}>{typeLabel(type, sex)}</Text>
      <Text style={typography.caption}>{patientTypes[type].sign}</Text>
      <Text style={typography.caption}>{patientTypes[type].check}</Text>
    </View>
  );
}

function Line({ parade }: { parade: Parade }) {
  const { closeParade } = useParade();
  const [confirming, setConfirming] = useState(false);
  const isFocused = useIsFocused();
  const started = useStartedCases();
  const { caseIds, results } = parade;
  const caseId = caseIds[results.length];
  const patient = getCase(caseId);
  if (!patient) return null;
  return (
    <>
      {/* A soldier who will come back is not seen in line twice. */}
      <WaitingLine caseIds={caseIds.slice(results.length).filter((id, index) => index === 0 || !parseSoldierId(id)?.visit)} paused={!isFocused} />
      <View style={styles.card}>
        <Text style={typography.caption}>{t.turn(results.length + 1, caseIds.length)}</Text>
        <View style={styles.identity}>
          <PatientAvatar key={caseId} appearance={appearanceOf(caseId)} size={72} paused={!isFocused} />
          <View style={styles.fill}>
            <Text accessibilityRole="header" style={typography.heading}>{patient.patientName}</Text>
            <Text style={typography.caption}>{[he.cases.age(patient.age), ...(patient.visit ? [t.visit(patient.visit)] : [])].join(' · ')}</Text>
          </View>
        </View>
        <Text style={typography.body}>״{patient.openingComplaint}״</Text>
        {patient.patientType && <TypeHint type={patient.patientType} sex={patient.sex} />}
        <ReviewBadge status={patient.reviewStatus} />
        <MenuButton
          primary
          icon="enter"
          label={caseId in started ? t.resume : t.receive}
          onPress={() => router.push({ pathname: '/simulation/[caseId]', params: { caseId } })}
        />
        <Text style={typography.caption}>{t.waiting(caseIds.length - results.length - 1)}</Text>
      </View>
      {parade.outbreak && results.length >= 2 && <OutbreakForm key={results.length} parade={parade} />}
      {results.length > 0 && <Results title={t.done} parade={parade} />}
      {confirming ? (
        <ConfirmCard question={t.stopQuestion} confirmLabel={t.stopConfirm} onConfirm={closeParade} onCancel={() => setConfirming(false)} />
      ) : (
        <MenuButton icon="stop-circle" label={t.stop} onPress={() => setConfirming(true)} />
      )}
    </>
  );
}

function Summary({ parade }: { parade: Parade }) {
  const { closeParade } = useParade();
  const { results } = parade;
  const total = (value: (result: Parade['results'][number]) => number) => results.reduce((sum, result) => sum + value(result), 0);
  const numbers = [
    [t.average, String(Math.round(total(({ score }) => score) / results.length))],
    [t.solved, he.debriefing.points(total(({ outcome }) => Number(outcome !== 'unsolved')), results.length)],
    [t.criticalErrors, String(total(({ criticalErrors }) => criticalErrors))],
  ];
  return (
    <>
      <Text accessibilityRole="header" style={typography.title}>{t.summary}</Text>
      <View style={styles.numbers}>
        {numbers.map(([label, value]) => (
          <View key={label} accessible style={[styles.card, styles.fill]}>
            <Text style={styles.number}>{value}</Text>
            <Text style={typography.caption}>{label}</Text>
          </View>
        ))}
      </View>
      {parade.outbreakReport && <OutbreakSummary caseIds={parade.caseIds} report={parade.outbreakReport} />}
      <Results title={t.done} parade={parade} />
      <MenuButton primary icon="refresh" label={t.again} onPress={closeParade} />
    </>
  );
}

function Results({ title, parade: { caseIds, results } }: { title: string; parade: Parade }) {
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={typography.heading}>{title}</Text>
      {results.map(({ diagnosis, score, criticalErrors, details }, index) => (
        <PressableScale
          key={caseIds[index]}
          accessibilityRole="button"
          accessibilityHint={details ? t.details : t.detailsMissing}
          accessibilityState={{ disabled: !details }}
          disabled={!details}
          onPress={() => router.push({ pathname: '/parade-result/[caseId]', params: { caseId: caseIds[index] } })}
          style={styles.result}
        >
          <PatientPortrait appearance={appearanceOf(caseIds[index])} size={44} />
          <View style={styles.fill}>
            <Text style={typography.body}>{t.result(nameOf(caseIds[index]), diagnosis, score)}</Text>
            {criticalErrors > 0 && <Text style={styles.critical}>{t.critical(criticalErrors)}</Text>}
            {details && <Text style={styles.link}>{t.details}</Text>}
          </View>
          {details && <Ionicons name="chevron-back" size={20} color={colors.accent} />}
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  fill: { flex: 1 },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  type: { gap: 2, paddingStart: spacing.sm, borderStartWidth: 3, borderColor: colors.accent },
  typeLabel: { ...typography.body, fontWeight: '700', color: colors.accent },
  result: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouchSize },
  link: { ...typography.caption, color: colors.accent },
  numbers: { flexDirection: 'row', gap: spacing.sm },
  number: { ...typography.heading, color: colors.accent },
  critical: { ...typography.caption, color: colors.warning },
});
