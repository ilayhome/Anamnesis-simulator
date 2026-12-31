import { G, Path } from 'react-native-svg';

import { detail, inked } from '@/components/drawing/comic';
import type { PatientAppearance } from '@/presentation/patientAppearance';

const UNDERSHIRT = '#4B5530';

/**
 * Collar, buttons and pockets for a neck centered on x = 100 that meets the
 * shirt at y = 0. The uniform is generic, without insignia or a unit.
 */
export function ShirtFront({ appearance: { outfit, shirt } }: { appearance: PatientAppearance }) {
  if (outfit === 'civilian') return <Path d="M82-2q18 20 36 0" {...detail} />;
  return (
    <G>
      <Path d="M84-4q16 26 32 0z" fill={UNDERSHIRT} />
      <Path d="M82-6l-10 10 18 18 10-10zM118-6l10 10-18 18-10-10z" fill={shirt} {...inked} strokeWidth={3} />
      <Path d="M100 14v170M106 40h.1M106 66h.1M106 92h.1" {...detail} />
      <Path d="M62 38h28v26l-14 6-14-6zM110 38h28v26l-14 6-14-6zM62 46l14 6 14-6M110 46l14 6 14-6" {...detail} />
    </G>
  );
}
