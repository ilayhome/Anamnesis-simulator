import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { PatientScene, SCENE_RATIO, WALL } from '@/components/patient/PatientScene';
import { useTalking } from '@/components/patient/useTalking';
import { measuredBy, type VitalId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import type { Session } from '@/state/SimulationProvider';
import { colors, radius, SHORT_SCREEN, spacing } from '@/theme';
import type { PublicCase } from '@/types/medicalCase';

import { DeskMonitor } from './DeskMonitor';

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
  /** From the computer on the desk. */
  onOpenNote(): void;
}

/** Keeps the patient in view in every section. Seen from the medic's side of the desk. A press makes it smaller or larger. */
export function PatientPane({ patient, session, measuring, compact, onOpenNote }: Props) {
  const window = useWindowDimensions();
  const [minimized, setMinimized] = useState(window.height < SHORT_SCREEN);
  const talking = useTalking(session.messages);
  const small = compact || minimized;
  const height = small ? SMALL_HEIGHT : FULL_HEIGHT;
  const hidden = measuring ? measuredBy(measuring) : [];
  const valueOf = (id: VitalId) => (hidden.includes(id) ? undefined : session.vitals[id]);
  return (
    <View style={[styles.pane, { height }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={minimized ? t.enlargePatient : t.shrinkPatient}
        onPress={() => setMinimized(!minimized)}
        style={styles.press}
      >
        <View style={styles.scene} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <PatientScene
            appearance={appearanceOf(patient.id)}
            condition={session.status.condition}
            talking={talking}
            given={session.givenTreatments}
            // Always as wide as the pane; whatever is below its edge is cut off.
            height={Math.max(height, Math.min(window.width, MAX_WIDTH) * SCENE_RATIO)}
          />
        </View>
        <Ionicons name={minimized ? 'expand' : 'contract'} size={16} color={colors.text} style={styles.icon} />
      </Pressable>
      {!small && <DeskMonitor patient={patient} session={session} valueOf={valueOf} onOpen={onOpenNote} />}
    </View>
  );
}

const styles = StyleSheet.create({
  pane: {
    overflow: 'hidden',
    // The computer is always on the left, like the drawing around it.
    direction: 'ltr',
    marginTop: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: WALL,
  },
  press: { flex: 1, alignItems: 'center' },
  // The drawing has fixed coordinates, so it must not be mirrored by the RTL layout.
  scene: { direction: 'ltr' },
  icon: { position: 'absolute', bottom: spacing.xs, end: spacing.sm },
});
