import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PatientScene, SCENE_RATIO, WALL } from '@/components/patient/PatientScene';
import { useTalking } from '@/components/patient/useTalking';
import { measuredBy, vitals, type VitalId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import type { Session } from '@/state/SimulationProvider';
import { colors, radius, SHORT_SCREEN, spacing, typography } from '@/theme';
import type { PublicCase } from '@/types/medicalCase';

const t = he.simulation;
const FULL_HEIGHT = 164;
const SMALL_HEIGHT = 72;
/** The same as in `Screen`. */
const MAX_WIDTH = 640;

interface Props {
  patient: PublicCase;
  session: Session;
  /** Its result stays hidden until the device has finished. */
  measuring?: VitalId;
  /** Smaller while typing, so the conversation keeps its space. */
  compact: boolean;
}

const shownVitals: { id: VitalId; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'vital.heartRate', icon: 'heart-outline' },
  { id: 'vital.bloodPressure', icon: 'speedometer-outline' },
  { id: 'vital.oxygenSaturation', icon: 'water-outline' },
  { id: 'vital.temperature', icon: 'thermometer-outline' },
];

/** Keeps the patient in view in every section. A press makes it smaller or larger. */
export function PatientPane({ patient, session, measuring, compact }: Props) {
  const window = useWindowDimensions();
  const [minimized, setMinimized] = useState(window.height < SHORT_SCREEN);
  const talking = useTalking(session.messages);
  const small = compact || minimized;
  const height = small ? SMALL_HEIGHT : FULL_HEIGHT;
  const hidden = measuring ? measuredBy(measuring) : [];
  const valueOf = (id: VitalId) => (hidden.includes(id) ? undefined : session.vitals[id]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={minimized ? t.enlargePatient : t.shrinkPatient}
      onPress={() => setMinimized(!minimized)}
      style={[styles.pane, { height }]}
    >
      <View style={styles.scene} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <PatientScene
          appearance={appearanceOf(patient.id)}
          condition={session.status.condition}
          talking={talking}
          given={session.givenTreatments}
          heartRate={valueOf('vital.heartRate')}
          // Always as wide as the pane; whatever is below its edge is cut off.
          height={Math.max(height, Math.min(window.width, MAX_WIDTH) * SCENE_RATIO)}
        />
      </View>
      {/* Repeats what the sections already say, so screen readers skip it. */}
      <View style={styles.overlay} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {!small && (
          <View style={styles.info}>
            <Row icon="person-outline" text={`${t.sex[patient.sex]}, ${patient.age}`} />
            {shownVitals.map(({ id, icon }) => (
              <Row key={id} icon={icon} text={valueOf(id) ?? t.notMeasured} label={vitals[id].label} />
            ))}
          </View>
        )}
        <Ionicons name={minimized ? 'expand' : 'contract'} size={16} color={colors.text} style={styles.icon} />
      </View>
    </Pressable>
  );
}

function Row({ icon, text, label }: { icon: ComponentProps<typeof Ionicons>['name']; text: string; label?: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={14} color={colors.accent} />
      {label && <Text style={styles.label}>{label}</Text>}
      <Text style={[styles.value, label !== undefined && styles.number]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pane: {
    overflow: 'hidden',
    alignItems: 'center',
    marginTop: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: WALL,
  },
  // The drawing has fixed coordinates, so it must not be mirrored by the RTL layout.
  scene: { direction: 'ltr' },
  overlay: { ...StyleSheet.absoluteFill, direction: 'ltr' },
  info: {
    position: 'absolute',
    top: spacing.sm,
    start: spacing.sm,
    direction: 'rtl',
    width: 124,
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(2, 11, 26, 0.82)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { ...typography.caption, flex: 1, fontSize: 12, lineHeight: 18 },
  value: { ...typography.caption, fontSize: 13, lineHeight: 18, color: colors.text, fontWeight: '700' },
  number: { writingDirection: 'ltr' },
  icon: { position: 'absolute', bottom: spacing.xs, end: spacing.sm },
});
