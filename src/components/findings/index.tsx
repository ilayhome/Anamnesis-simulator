import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { examinationScenes } from '@/components/examination/scenes';
import type { ExaminationId } from '@/engine/clinicalActions';
import type { PatientAppearance } from '@/presentation/patientAppearance';

import { externalFindings } from './external';
import { internalFindings } from './internal';

/** An examiner can notice these. */
export type FindingId = keyof typeof externalFindings;
/** For the debriefing, which may also show the inside of the body. */
export type IllustrationId = FindingId | keyof typeof internalFindings;

export const illustrations = { ...externalFindings, ...internalFindings };

interface Props {
  examination: ExaminationId;
  finding?: FindingId;
  /** The part of the time in which the examination itself is shown; then comes its finding. */
  split: number;
  progress: SharedValue<number>;
  appearance: PatientAppearance;
}

/** First how the examination is done, which looks the same in every case, and then what was found. */
export function ExaminationScene({ examination, finding, split, progress, appearance }: Props) {
  const Examine = examinationScenes[examination];
  const Finding = finding && externalFindings[finding];
  const examining = useDerivedValue(() => interpolate(progress.get(), [0, split], [0, 1], 'clamp'));
  const showing = useDerivedValue(() => interpolate(progress.get(), [split, 1], [0, 1], 'clamp'));
  const findingStyle = useAnimatedStyle(() => ({ opacity: interpolate(showing.get(), [0, 0.06], [0, 1], 'clamp') }));
  return (
    <View>
      <Examine progress={examining} appearance={appearance} />
      {Finding && (
        <Animated.View style={[StyleSheet.absoluteFill, findingStyle]}>
          <Finding progress={showing} appearance={appearance} />
        </Animated.View>
      )}
    </View>
  );
}
