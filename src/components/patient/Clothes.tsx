import { G, Path } from 'react-native-svg';

import { detail, inked, tone } from '@/components/drawing/comic';
import type { PatientAppearance } from '@/presentation/patientAppearance';

/**
 * Collar, buttons and pockets for a neck centered on x = 100 that meets the
 * shirt at y = 0. The uniform is generic, without insignia or a unit.
 */
export function ShirtFront({ appearance: { outfit, shirt } }: { appearance: PatientAppearance }) {
  const line = { ...detail, stroke: tone(shirt, -0.6) };
  if (outfit === 'civilian') return <Path d="M82-2q18 20 36 0" {...line} />;
  return (
    <G>
      <Path d="M84-4q16 26 32 0z" fill="#D9D2C4" />
      <Path d="M82-6l-12 10 20 20 10-12zM118-6l12 10-20 20-10-12z" fill={tone(shirt, 0.1)} {...inked} stroke={tone(shirt, -0.6)} strokeWidth={2.5} />
      <Path d="M100 14v170" {...line} />
      <Path d="M105 40h.1M105 66h.1M105 92h.1" {...line} strokeWidth={4} />
      <Path d="M62 38h28v26l-14 6-14-6zM110 38h28v26l-14 6-14-6z" {...line} fill={tone(shirt, -0.12)} />
      <Path d="M62 46l14 6 14-6M110 46l14 6 14-6" {...line} />
      {/* Folds in the cloth. */}
      <Path d="M44 60q10 18 6 44M156 60q-10 18-6 44M70 104q14 8 24 2M130 104q-12 8-20 2" {...line} strokeOpacity={0.35} />
    </G>
  );
}
