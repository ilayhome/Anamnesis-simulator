import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';

import { ExaminationScene } from '@/components/findings';
import { PressableScale } from '@/components/motion/PressableScale';
import { doctorExaminations, type DoctorExaminationId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import { auscultationSound } from '@/presentation/auscultationSounds';
import { doctorFindingOf } from '@/presentation/findings';
import { appearanceOf } from '@/presentation/patientAppearance';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, minTouchSize, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

interface Props {
  caseId: string;
  examination: DoctorExaminationId;
  finding: string;
}

/** What a doctor would find. Like the illustration of the diagnosis, it starts complete and plays on request. */
export function DoctorFinding({ caseId, examination, finding }: Props) {
  const { play: playSound } = usePlayer();
  const progress = useSharedValue(1);
  const label = doctorExaminations[examination];
  const sound = auscultationSound(caseId, examination);
  const drawing = doctorFindingOf(caseId, examination);
  /** Listening takes as long as its sound. */
  const examining = sound ? duration.equipmentWithScreen : duration.examination;
  const total = examining + (drawing ? duration.finding : 0);

  const play = () => {
    if (sound) playSound(sound);
    progress.set(0);
    progress.set(withTiming(1, { duration: total, easing: Easing.linear }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        <Text style={styles.label}>{label}: </Text>
        {finding}
      </Text>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <ExaminationScene examination={examination} finding={drawing} findingAt={examining / total} insideAt={1} progress={progress} appearance={appearanceOf(caseId)} />
      </View>
      <PressableScale accessibilityRole="button" accessibilityLabel={he.debriefing.playExamination(label)} onPress={play} style={styles.again}>
        <Ionicons name="play-circle" size={24} color={colors.accent} />
        <Text style={typography.body}>{he.debriefing.playIllustration}</Text>
      </PressableScale>
      {sound && <Text style={typography.caption}>{he.simulation.soundNote}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.sm },
  text: { ...typography.body, alignSelf: 'stretch' },
  label: { color: colors.accent, fontWeight: '700' },
  again: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: minTouchSize, paddingHorizontal: spacing.md },
});
