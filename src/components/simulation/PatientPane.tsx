import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { clinic, INK } from '@/components/drawing/comic';
import { FLOOR, PatientScene, WAINSCOT } from '@/components/patient/PatientScene';
import { useTalking } from '@/components/patient/useTalking';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import type { Session } from '@/state/SimulationProvider';
import { colors, radius, spacing } from '@/theme';

const FULL_HEIGHT = 136;
const SMALL_HEIGHT = 72;
/** On screens shorter than this, the pane starts small. */
const SHORT_SCREEN = 720;

interface Props {
  caseId: string;
  session: Session;
  /** Smaller while typing, so the conversation keeps its space. */
  compact: boolean;
}

/** Keeps the patient in view in every section. A press makes it smaller or larger. */
export function PatientPane({ caseId, session, compact }: Props) {
  const [minimized, setMinimized] = useState(useWindowDimensions().height < SHORT_SCREEN);
  const talking = useTalking(session.messages);
  const height = compact || minimized ? SMALL_HEIGHT : FULL_HEIGHT;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={minimized ? he.simulation.enlargePatient : he.simulation.shrinkPatient}
      onPress={() => setMinimized(!minimized)}
      style={styles.pane}
    >
      {/* The wall and floor continue to both edges on wide screens. */}
      <View style={[styles.band, { height: height * WAINSCOT }]} />
      <View style={[styles.band, styles.floor, { height: height * FLOOR }]} />
      <View style={styles.scene} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <PatientScene
          appearance={appearanceOf(caseId)}
          condition={session.status.condition}
          talking={talking}
          given={session.givenTreatments}
          minutes={session.status.minutes}
          height={height}
        />
      </View>
      <Ionicons name={minimized ? 'expand' : 'contract'} size={16} color={INK} style={styles.icon} />
    </Pressable>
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
    backgroundColor: clinic.wall,
  },
  band: { position: 'absolute', bottom: 0, left: 0, right: 0, borderTopWidth: 2, borderColor: INK, backgroundColor: clinic.wallShade },
  floor: { backgroundColor: clinic.floor },
  // The drawing has fixed coordinates, so it must not be mirrored by the RTL layout.
  scene: { direction: 'ltr' },
  icon: { position: 'absolute', bottom: spacing.xs, end: spacing.sm },
});
