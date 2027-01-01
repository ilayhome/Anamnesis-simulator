import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { examinationScenes } from '@/components/examination/scenes';
import type { DoctorExaminationId, ExaminationId } from '@/engine/clinicalActions';
import type { PatientAppearance } from '@/presentation/patientAppearance';

import { externalFindings } from './external';
import { internalFindings } from './internal';

/** An examiner can notice these. */
export type FindingId = keyof typeof externalFindings;
/** May also show the inside of the body. */
export type IllustrationId = FindingId | keyof typeof internalFindings;

export const illustrations = { ...externalFindings, ...internalFindings };

interface Props {
  examination: ExaminationId | DoctorExaminationId;
  finding?: FindingId;
  /** What happens inside the body, shown last. */
  inside?: IllustrationId;
  /** The parts of the time at which the finding and the inside of the body appear. */
  findingAt: number;
  insideAt: number;
  progress: SharedValue<number>;
  appearance: PatientAppearance;
}

/** First how the examination is done, which looks the same in every case, and then what was found. */
export function ExaminationScene({ examination, finding, inside, findingAt, insideAt, progress, appearance }: Props) {
  const Examine = examinationScenes[examination];
  const examining = useDerivedValue(() => interpolate(progress.get(), [0, findingAt], [0, 1], 'clamp'));
  return (
    <View>
      <Examine progress={examining} appearance={appearance} />
      {finding && <Stage id={finding} from={findingAt} to={insideAt} progress={progress} appearance={appearance} />}
      {inside && <Stage id={inside} from={insideAt} to={1} progress={progress} appearance={appearance} />}
    </View>
  );
}

interface StageProps extends Pick<Props, 'progress' | 'appearance'> {
  id: IllustrationId;
  from: number;
  to: number;
}

/** A drawing that covers the one before it during its own part of the time. */
function Stage({ id, from, to, progress, appearance }: StageProps) {
  const Drawing = illustrations[id];
  const showing = useDerivedValue(() => interpolate(progress.get(), [from, to], [0, 1], 'clamp'));
  const style = useAnimatedStyle(() => ({ opacity: interpolate(showing.get(), [0, 0.06], [0, 1], 'clamp') }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Drawing progress={showing} appearance={appearance} />
    </Animated.View>
  );
}
