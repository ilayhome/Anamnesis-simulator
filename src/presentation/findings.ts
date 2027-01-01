import type { FindingId, IllustrationId } from '@/components/findings';
import type { ExaminationId } from '@/engine/clinicalActions';
import { recordKeyOf } from '@/engine/parade';
import type { Condition } from '@/types/medicalCase';

type ByCondition = Partial<Record<Condition, FindingId>>;

interface CaseDrawings {
  /** Shown only after the player did the examination. Must match the finding written in the case. */
  findings: Partial<Record<ExaminationId, FindingId | ByCondition>>;
  /** Shown only in the debriefing. */
  diagnosis: IllustrationId;
}

/** DRAFT: like the cases themselves, which drawing fits which case was not medically reviewed. */
export const caseDrawings: Record<string, CaseDrawings> = {
  'abdominal-pain-01': { findings: { 'exam.abdomenPalpation': 'bellyGuarding', 'exam.throat': 'throatDry' }, diagnosis: 'appendix' },
  'arm-pain-01': { findings: { 'exam.limbInjury': 'bentWrist' }, diagnosis: 'wristFracture' },
  'breathlessness-01': { findings: { 'exam.throat': 'throatPink', 'exam.lungAuscultation': 'wheeze' }, diagnosis: 'asthma' },
  'chest-pain-01': { findings: { 'exam.skin': 'paleSweaty' }, diagnosis: 'blockedHeart' },
  'dizziness-01': {
    findings: { 'exam.skin': { stable: 'hotSkin', worse: 'hotSkin' }, 'exam.throat': 'throatDry', 'exam.consciousness': { stable: 'confused', worse: 'confused' } },
    diagnosis: 'overheated',
  },
  'itching-01': {
    findings: { 'exam.skin': 'hives', 'exam.throat': 'throatSwollen', 'exam.abdomenInspection': 'hives', 'exam.abdomenPalpation': 'bellyAllOver', 'exam.lungAuscultation': 'wheeze' },
    diagnosis: 'airwaySwollen',
  },
  'shakiness-01': {
    findings: { 'exam.skin': { stable: 'paleSweaty', worse: 'paleSweaty' }, 'exam.abdomenInspection': 'injectionMarks', 'exam.consciousness': { worse: 'confused' } },
    diagnosis: 'lowSugar',
  },
  'weakness-01': { findings: { 'exam.faceAndSpeech': 'faceDroop', 'exam.limbStrength': 'armDrift', 'exam.heartAuscultation': 'pulseIrregular' }, diagnosis: 'stroke' },

  'parade-ankle': { findings: { 'exam.limbInjury': 'ankleSwollen' }, diagnosis: 'ankleLigament' },
  'parade-throat': { findings: { 'exam.throat': 'throatInfected', 'exam.neckLymphNodes': 'nodesBoth' }, diagnosis: 'throatInfected' },
  'parade-stomach': { findings: { 'exam.throat': 'throatDry', 'exam.abdomenPalpation': 'bellyAllOver' }, diagnosis: 'gastroenteritis' },
  'parade-headache': { findings: {}, diagnosis: 'tensionHeadache' },
  'parade-back': { findings: { 'exam.spine': 'backMuscle' }, diagnosis: 'muscleStrained' },
  'parade-heartburn': { findings: { 'exam.abdomenPalpation': 'bellyUpper' }, diagnosis: 'reflux' },
  'parade-bowel': { findings: { 'exam.abdomenInspection': 'bellyBloated', 'exam.abdomenPalpation': 'bellyLowerLeft' }, diagnosis: 'constipation' },
  'parade-chest': { findings: { 'exam.skin': 'flushed', 'exam.lungAuscultation': 'crackles' }, diagnosis: 'pneumonia' },
  'parade-foot': { findings: { 'exam.skin': 'heelWound', 'exam.limbInjury': 'heelWound' }, diagnosis: 'heelWound' },
  'parade-fever': {
    findings: { 'exam.skin': { stable: 'petechiaeFew', better: 'petechiaeFew', worse: 'petechiaeMany' }, 'exam.neckStiffness': 'neckStiff', 'exam.consciousness': { worse: 'confused' } },
    diagnosis: 'meningitis',
  },
  'parade-groin': { findings: {}, diagnosis: 'twistedCord' },
  'parade-ear': { findings: { 'exam.ears': 'earInfected', 'exam.neckLymphNodes': 'nodesRight' }, diagnosis: 'earInfected' },
  'parade-eye': { findings: { 'exam.eyes': 'eyeDischarge' }, diagnosis: 'eyeDischarge' },
  'parade-splash': { findings: { 'exam.eyes': { stable: 'eyeChemical', better: 'eyeChemical', worse: 'eyeClosed' }, 'exam.skin': 'splashedCheek' }, diagnosis: 'eyeChemical' },
  'parade-headInjury': { findings: { 'exam.skin': 'headBump', 'exam.consciousness': 'confused' }, diagnosis: 'concussion' },
  'parade-cold': { findings: { 'exam.throat': 'throatPink', 'exam.general': 'redNose' }, diagnosis: 'blockedNose' },
  'parade-tooth': { findings: { 'exam.throat': 'toothMissing' }, diagnosis: 'toothMissing' },
  'parade-fungus': { findings: { 'exam.skin': 'toeFungus' }, diagnosis: 'toeFungus' },
  'parade-nail': { findings: { 'exam.skin': 'ingrownNail', 'exam.limbInjury': 'ingrownNail' }, diagnosis: 'ingrownNail' },
  'parade-crusts': { findings: { 'exam.skin': 'crusts' }, diagnosis: 'crusts' },
  'parade-scald': { findings: { 'exam.skin': 'scald', 'exam.limbInjury': 'handSwollen' }, diagnosis: 'scald' },
  'parade-rash': { findings: { 'exam.skin': 'bites' }, diagnosis: 'bites' },
  'parade-cut': { findings: { 'exam.skin': 'cut' }, diagnosis: 'cut' },
  'parade-knee': { findings: { 'exam.limbInjury': 'kneeSwollen' }, diagnosis: 'kneeLigament' },
  'parade-legs': { findings: { 'exam.limbInjury': 'thighsSore' }, diagnosis: 'muscleSore' },
  'parade-darkUrine': { findings: { 'exam.throat': 'throatDry', 'exam.limbInjury': 'thighsSwollen', 'exam.urineDipstick': 'urineBrown' }, diagnosis: 'muscleBroken' },
  'parade-burning': { findings: { 'exam.abdomenPalpation': 'bellyLowerMiddle', 'exam.urineDipstick': 'urineInfected' }, diagnosis: 'bladderInfection' },
  'parade-stinging': { findings: { 'exam.abdomenPalpation': 'bellyLowerMiddle', 'exam.urineDipstick': 'urineInfected' }, diagnosis: 'bladderInfection' },
  'parade-nose': { findings: { 'exam.general': 'noseBleed', 'exam.throat': 'throatBlood' }, diagnosis: 'noseBleed' },
  'parade-lips': { findings: { 'exam.skin': 'lipBlisters' }, diagnosis: 'lipBlisters' },
  'parade-loose': { findings: {}, diagnosis: 'diarrhea' },
  'parade-shin': { findings: { 'exam.limbInjury': 'shinPoint' }, diagnosis: 'stressFracture' },
  'parade-cough': { findings: { 'exam.throat': 'throatPink' }, diagnosis: 'airwayIrritated' },
  'parade-bloody': { findings: { 'exam.skin': 'pale', 'exam.abdomenPalpation': 'bellyLowerLeft' }, diagnosis: 'inflamedBowel' },
  'parade-hives': { findings: { 'exam.skin': 'hives' }, diagnosis: 'hives' },
  'parade-migraine': { findings: {}, diagnosis: 'migraine' },
  'parade-mumble': { findings: { 'exam.throat': 'throatAbscess', 'exam.neckLymphNodes': 'nodesLeft' }, diagnosis: 'throatAbscess' },
  'parade-shoulder': { findings: { 'exam.limbInjury': 'shoulderSquare' }, diagnosis: 'shoulderDislocation' },
  'parade-stairs': { findings: { 'exam.limbInjury': 'kneeTender' }, diagnosis: 'patellaPain' },
  'parade-lens': { findings: { 'exam.eyes': 'eyeCornea' }, diagnosis: 'eyeCornea' },
  'parade-ribs': { findings: { 'exam.skin': { worse: 'hives' }, 'exam.lungAuscultation': { worse: 'wheeze' } }, diagnosis: 'muscleSore' },
  'parade-ringing': { findings: {}, diagnosis: 'noiseDamage' },
  'parade-legsNumb': { findings: { 'exam.spine': 'backMidline', 'exam.limbStrength': 'feetWeak' }, diagnosis: 'pressedNerves' },
  'parade-twisted': { findings: { 'exam.limbInjury': 'ankleBruised' }, diagnosis: 'ankleFracture' },
};

export function findingOf(caseId: string, examination: ExaminationId, condition: Condition): FindingId | undefined {
  const finding = caseDrawings[recordKeyOf(caseId)]?.findings[examination];
  return typeof finding === 'object' ? finding[condition] : finding;
}

export const diagnosisDrawing = (caseId: string): IllustrationId | undefined => caseDrawings[recordKeyOf(caseId)]?.diagnosis;
