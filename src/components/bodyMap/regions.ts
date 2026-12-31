import type { ExaminationId } from '@/engine/clinicalActions';

export type BodySide = 'front' | 'back';
export type RegionId = 'general' | 'head' | 'neck' | 'chest' | 'abdomen' | 'pelvis' | 'limbs' | 'back';

/** Where each examination appears. The type ensures that none is left out of the map. */
export const examinationRegions: Record<ExaminationId, readonly RegionId[]> = {
  'exam.general': ['general'],
  'exam.consciousness': ['general', 'head'],
  'exam.skin': ['general'],
  'exam.throat': ['head'],
  'exam.eyes': ['head'],
  'exam.ears': ['head'],
  'exam.urineDipstick': ['general', 'pelvis'],
  'exam.abdomenInspection': ['abdomen'],
  'exam.testicular': ['pelvis'],
  'exam.abdomenPalpation': ['abdomen'],
  'exam.flankPercussion': ['back'],
  'exam.peripheralPulses': ['limbs'],
  'exam.neckLymphNodes': ['neck'],
  'exam.heartAuscultation': ['chest'],
  'exam.lungAuscultation': ['chest', 'back'],
  'exam.abdomenAuscultation': ['abdomen'],
  'exam.pupils': ['head'],
  'exam.faceAndSpeech': ['head'],
  'exam.limbStrength': ['limbs'],
  'exam.neckStiffness': ['neck', 'head'],
  'exam.spine': ['back'],
  'exam.limbInjury': ['limbs'],
  'exam.jointRange': ['limbs'],
};

interface Area {
  region: RegionId;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Touch areas in the 200 x 400 drawing. */
const limbs: Area[] = [
  { region: 'limbs', x: 14, y: 84, width: 44, height: 136 },
  { region: 'limbs', x: 142, y: 84, width: 44, height: 136 },
  { region: 'limbs', x: 58, y: 244, width: 84, height: 152 },
];

export const areas: Record<BodySide, readonly Area[]> = {
  front: [
    { region: 'head', x: 66, y: 2, width: 68, height: 56 },
    { region: 'neck', x: 66, y: 58, width: 68, height: 26 },
    { region: 'chest', x: 60, y: 86, width: 80, height: 62 },
    { region: 'abdomen', x: 60, y: 150, width: 80, height: 56 },
    { region: 'pelvis', x: 60, y: 208, width: 80, height: 34 },
    ...limbs,
  ],
  back: [
    { region: 'head', x: 66, y: 2, width: 68, height: 56 },
    { region: 'neck', x: 66, y: 58, width: 68, height: 26 },
    { region: 'back', x: 60, y: 86, width: 80, height: 124 },
    ...limbs,
  ],
};
