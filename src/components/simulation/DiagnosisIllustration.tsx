import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';

import { illustrations } from '@/components/findings';
import { PressableScale } from '@/components/motion/PressableScale';
import { he } from '@/i18n/he';
import { diagnosisDrawing } from '@/presentation/findings';
import { appearanceOf } from '@/presentation/patientAppearance';
import { colors, minTouchSize, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

/** What happened in this case. It starts complete, since the card is usually below the screen, and plays on request. */
export function DiagnosisIllustration({ caseId }: { caseId: string }) {
  const progress = useSharedValue(1);
  const play = () => {
    progress.set(0);
    progress.set(withTiming(1, { duration: duration.illustration, easing: Easing.linear }));
  };

  const id = diagnosisDrawing(caseId);
  if (!id) return null;
  const Illustration = illustrations[id];
  return (
    <View style={styles.container}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Illustration progress={progress} appearance={appearanceOf(caseId)} />
      </View>
      <PressableScale accessibilityRole="button" onPress={play} style={styles.again}>
        <Ionicons name="play-circle" size={24} color={colors.accent} />
        <Text style={typography.body}>{he.debriefing.playIllustration}</Text>
      </PressableScale>
      <Text style={[typography.caption, styles.note]}>{he.debriefing.illustrationNote}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.sm },
  again: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: minTouchSize, paddingHorizontal: spacing.md },
  note: { textAlign: 'center' },
});
