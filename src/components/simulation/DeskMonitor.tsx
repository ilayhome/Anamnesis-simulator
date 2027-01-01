import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { vitals, type VitalId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import { lastWritten } from '@/presentation/visitNote';
import type { Session } from '@/state/SimulationProvider';
import { colors, spacing, typography } from '@/theme';
import type { PublicCase } from '@/types/medicalCase';

const t = he.simulation;

const shownVitals: { id: VitalId; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'vital.heartRate', icon: 'heart-outline' },
  { id: 'vital.bloodPressure', icon: 'speedometer-outline' },
  { id: 'vital.oxygenSaturation', icon: 'water-outline' },
  { id: 'vital.temperature', icon: 'thermometer-outline' },
];

interface Props {
  patient: PublicCase;
  session: Session;
  /** Undefined until it was measured and the device has finished. */
  valueOf(id: VitalId): string | undefined;
  onOpen(): void;
}

/** The medic's computer, at the side of the desk. It writes down what was asked and done. A press opens the visit note. */
export function DeskMonitor({ patient, session, valueOf, onOpen }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t.openNote} onPress={onOpen} style={styles.monitor}>
      {/* Repeats what the sections already say, so screen readers skip it. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.screen}>
          <Row icon="person-outline" text={`${t.sex[patient.sex]}, ${patient.age}`} />
          {shownVitals.map(({ id, icon }) => (
            <Row key={id} icon={icon} text={valueOf(id) ?? t.notMeasured} label={vitals[id].label} />
          ))}
          <Typed key={session.log.length} text={lastWritten(session) ?? t.nothingWritten} />
        </View>
        <View style={styles.neck} />
        <View style={styles.foot} />
      </View>
    </Pressable>
  );
}

/** Milliseconds for each letter. */
const TYPING = 30;

function Typed({ text }: { text: string }) {
  const instant = useReducedMotion();
  const [length, setLength] = useState(0);
  const done = instant || length >= text.length;
  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setLength(length + 1), TYPING);
    return () => clearTimeout(timer);
  }, [done, length]);
  return <Text numberOfLines={2} style={styles.typed}>{done ? text : `${text.slice(0, length)}|`}</Text>;
}

function Row({ icon, text, label }: { icon: ComponentProps<typeof Ionicons>['name']; text: string; label?: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={13} color={colors.accent} />
      {label && <Text style={styles.label}>{label}</Text>}
      <Text style={[styles.value, label !== undefined && styles.number]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  monitor: { position: 'absolute', top: 4, start: spacing.sm, width: 136 },
  screen: {
    direction: 'rtl',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 4,
    borderColor: '#2C3944',
    backgroundColor: '#04141C',
  },
  neck: { alignSelf: 'center', width: 18, height: 12, backgroundColor: '#55677A' },
  foot: { alignSelf: 'center', width: 62, height: 6, borderRadius: 3, backgroundColor: '#2C3944' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { ...typography.caption, flex: 1, fontSize: 12, lineHeight: 17 },
  value: { ...typography.caption, fontSize: 13, lineHeight: 17, color: colors.text, fontWeight: '700' },
  number: { writingDirection: 'ltr' },
  // Always two lines high, so the screen keeps its size.
  typed: { ...typography.caption, height: 31, marginTop: 2, paddingTop: 1, borderTopWidth: 1, borderColor: colors.border, fontSize: 11, lineHeight: 14, color: '#3BE8A0' },
});
