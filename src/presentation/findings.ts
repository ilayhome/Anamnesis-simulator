import type { FindingId, IllustrationId } from '@/components/findings';
import type { DoctorExaminationId, ExaminationId } from '@/engine/clinicalActions';
import { recordKeyOf } from '@/engine/parade';
import type { Condition } from '@/types/medicalCase';

type ByCondition = Partial<Record<Condition, FindingId>>;

interface CaseDrawings {
  /** Shown only after the player did the examination. Must match the finding written in the case. */
  findings: Partial<Record<ExaminationId, FindingId | ByCondition>>;
  /** Shown only in the debriefing, next to what a doctor would find. */
  doctor?: Partial<Record<DoctorExaminationId, FindingId>>;
  /** What happens in the body. Named only in the debriefing. */
  diagnosis: IllustrationId;
  /** The examination that also shows it, without a name. Left out where the finding already shows the problem itself. */
  insideIn?: ExaminationId;
}

/** DRAFT: like the cases themselves, which drawing fits which case was not medically reviewed. */
export const caseDrawings: Record<string, CaseDrawings> = {
  'abdominal-pain-01': { findings: { 'exam.throat': 'throatDry' }, doctor: { 'doctor.abdomenPalpation': 'bellyGuarding' }, diagnosis: 'appendix', insideIn: 'exam.abdomenInspection' },
  'arm-pain-01': { findings: { 'exam.limbInjury': 'bentWrist' }, diagnosis: 'wristFracture', insideIn: 'exam.limbInjury' },
  'breathlessness-01': { findings: { 'exam.throat': 'throatPink' }, doctor: { 'doctor.lungAuscultation': 'wheeze' }, diagnosis: 'asthma', insideIn: 'exam.general' },
  'chest-pain-01': { findings: { 'exam.skin': 'paleSweaty' }, diagnosis: 'blockedHeart', insideIn: 'exam.peripheralPulses' },
  'dizziness-01': {
    findings: { 'exam.skin': { stable: 'hotSkin', worse: 'hotSkin' }, 'exam.throat': 'throatDry', 'exam.urineDipstick': 'urineDark', 'exam.consciousness': { stable: 'confused', worse: 'confused' } },
    diagnosis: 'overheated', insideIn: 'exam.skin',
  },
  'itching-01': {
    findings: { 'exam.skin': 'hives', 'exam.throat': 'throatSwollen', 'exam.abdomenInspection': 'hives' }, doctor: { 'doctor.lungAuscultation': 'wheeze' },
    diagnosis: 'airwaySwollen', insideIn: 'exam.throat',
  },
  'shakiness-01': {
    findings: { 'exam.skin': { stable: 'paleSweaty', worse: 'paleSweaty' }, 'exam.abdomenInspection': 'injectionMarks', 'exam.consciousness': { worse: 'confused' } },
    diagnosis: 'lowSugar', insideIn: 'exam.consciousness',
  },
  'weakness-01': { findings: { 'exam.faceAndSpeech': 'faceDroop', 'exam.limbStrength': 'armDrift' }, doctor: { 'doctor.heartAuscultation': 'pulseIrregular' }, diagnosis: 'stroke', insideIn: 'exam.faceAndSpeech' },

  'parade-ankle': { findings: { 'exam.limbInjury': 'ankleSwollen' }, diagnosis: 'ankleLigament', insideIn: 'exam.limbInjury' },
  'parade-ankleAgain': { findings: {}, diagnosis: 'healthyAnkle', insideIn: 'exam.limbInjury' },
  // Shown only in the debriefing: one normal examination does not prove that nothing is wrong.
  'parade-backAgain': { findings: {}, diagnosis: 'healthyMuscle' },
  'parade-headWorry': { findings: {}, diagnosis: 'healthyHead' },
  'parade-bellyAgain': { findings: {}, diagnosis: 'healthyBowel' },
  'parade-throat': { findings: { 'exam.throat': 'throatInfected' }, doctor: { 'doctor.neckLymphNodes': 'nodesBoth' }, diagnosis: 'throatInfected' },
  'parade-stomach': { findings: { 'exam.throat': 'throatDry' }, doctor: { 'doctor.abdomenPalpation': 'bellyAllOver' }, diagnosis: 'gastroenteritis', insideIn: 'exam.abdomenInspection' },
  'parade-headache': { findings: {}, diagnosis: 'tensionHeadache', insideIn: 'exam.neckStiffness' },
  'parade-back': { findings: { 'exam.spine': 'backMuscle' }, doctor: { 'doctor.spinePalpation': 'backMuscle' }, diagnosis: 'muscleStrained', insideIn: 'exam.spine' },
  'parade-heartburn': { findings: {}, doctor: { 'doctor.abdomenPalpation': 'bellyUpper' }, diagnosis: 'reflux', insideIn: 'exam.abdomenInspection' },
  'parade-bowel': { findings: { 'exam.abdomenInspection': 'bellyBloated' }, doctor: { 'doctor.abdomenPalpation': 'bellyLowerLeft' }, diagnosis: 'constipation', insideIn: 'exam.abdomenInspection' },
  'parade-chest': { findings: { 'exam.skin': 'flushed' }, doctor: { 'doctor.lungAuscultation': 'crackles' }, diagnosis: 'pneumonia', insideIn: 'exam.general' },
  'parade-foot': { findings: { 'exam.skin': 'heelWound', 'exam.limbInjury': 'heelWound' }, diagnosis: 'heelWound' },
  'parade-fever': {
    findings: { 'exam.skin': { stable: 'petechiaeFew', better: 'petechiaeFew', worse: 'petechiaeMany' }, 'exam.neckStiffness': 'neckStiff', 'exam.consciousness': { worse: 'confused' } },
    diagnosis: 'meningitis', insideIn: 'exam.neckStiffness',
  },
  'parade-groin': { findings: {}, diagnosis: 'twistedCord', insideIn: 'exam.abdomenInspection' },
  'parade-ear': { findings: { 'exam.ears': 'earInfected' }, doctor: { 'doctor.neckLymphNodes': 'nodesRight' }, diagnosis: 'earInfected' },
  'parade-eye': { findings: { 'exam.eyes': 'eyeDischarge' }, diagnosis: 'eyeDischarge' },
  'parade-splash': { findings: { 'exam.eyes': { stable: 'eyeChemical', better: 'eyeChemical', worse: 'eyeClosed' }, 'exam.skin': 'splashedCheek' }, diagnosis: 'eyeChemical' },
  'parade-headInjury': { findings: { 'exam.skin': 'headBump', 'exam.consciousness': 'confused' }, diagnosis: 'concussion', insideIn: 'exam.pupils' },
  'parade-cold': { findings: { 'exam.throat': 'throatPink', 'exam.general': 'redNose' }, diagnosis: 'blockedNose', insideIn: 'exam.throat' },
  'parade-tooth': { findings: { 'exam.throat': 'toothMissing' }, diagnosis: 'toothMissing' },
  'parade-fungus': { findings: { 'exam.skin': 'toeFungus' }, diagnosis: 'toeFungus' },
  'parade-nail': { findings: { 'exam.skin': 'ingrownNail', 'exam.limbInjury': 'ingrownNail' }, diagnosis: 'ingrownNail' },
  'parade-crusts': { findings: { 'exam.skin': 'crusts' }, diagnosis: 'crusts' },
  'parade-scald': { findings: { 'exam.skin': 'scald', 'exam.limbInjury': 'handSwollen' }, diagnosis: 'scald' },
  'parade-rash': { findings: { 'exam.skin': 'bites' }, diagnosis: 'bites' },
  'parade-cut': { findings: { 'exam.skin': 'cut' }, diagnosis: 'cut' },
  'parade-knee': { findings: { 'exam.limbInjury': 'kneeSwollen' }, diagnosis: 'kneeLigament', insideIn: 'exam.limbInjury' },
  'parade-legs': { findings: { 'exam.limbInjury': 'thighsSore' }, diagnosis: 'muscleSore', insideIn: 'exam.limbInjury' },
  'parade-darkUrine': { findings: { 'exam.throat': 'throatDry', 'exam.limbInjury': 'thighsSwollen', 'exam.urineDipstick': 'urineBrown' }, diagnosis: 'muscleBroken', insideIn: 'exam.urineDipstick' },
  'parade-burning': { findings: { 'exam.urineDipstick': 'urineInfected' }, doctor: { 'doctor.abdomenPalpation': 'bellyLowerMiddle' }, diagnosis: 'bladderInfection', insideIn: 'exam.urineDipstick' },
  'parade-stinging': { findings: { 'exam.urineDipstick': 'urineInfected' }, doctor: { 'doctor.abdomenPalpation': 'bellyLowerMiddle' }, diagnosis: 'bladderInfection', insideIn: 'exam.urineDipstick' },
  'parade-nose': { findings: { 'exam.general': 'noseBleed', 'exam.throat': 'throatBlood' }, diagnosis: 'noseBleed' },
  'parade-lips': { findings: { 'exam.skin': 'lipBlisters' }, diagnosis: 'lipBlisters' },
  'parade-loose': { findings: {}, diagnosis: 'diarrhea', insideIn: 'exam.abdomenInspection' },
  'parade-shin': { findings: { 'exam.limbInjury': 'shinPoint' }, diagnosis: 'stressFracture', insideIn: 'exam.limbInjury' },
  'parade-cough': { findings: { 'exam.throat': 'throatPink' }, diagnosis: 'airwayIrritated', insideIn: 'exam.general' },
  'parade-bloody': { findings: { 'exam.skin': 'pale' }, doctor: { 'doctor.abdomenPalpation': 'bellyLowerLeft' }, diagnosis: 'inflamedBowel', insideIn: 'exam.abdomenInspection' },
  'parade-hives': { findings: { 'exam.skin': 'hives' }, diagnosis: 'hives' },
  'parade-migraine': { findings: {}, diagnosis: 'migraine', insideIn: 'exam.neckStiffness' },
  'parade-mumble': { findings: { 'exam.throat': 'throatAbscess' }, doctor: { 'doctor.neckLymphNodes': 'nodesLeft' }, diagnosis: 'throatAbscess' },
  'parade-shoulder': { findings: { 'exam.limbInjury': 'shoulderSquare' }, diagnosis: 'shoulderDislocation', insideIn: 'exam.limbInjury' },
  'parade-stairs': { findings: { 'exam.limbInjury': 'kneeTender' }, diagnosis: 'patellaPain', insideIn: 'exam.limbInjury' },
  'parade-lens': { findings: { 'exam.eyes': 'eyeCornea' }, diagnosis: 'eyeCornea' },
  'parade-ribs': { findings: { 'exam.skin': { worse: 'hives' } }, diagnosis: 'muscleSore', insideIn: 'exam.general' },
  'parade-ringing': { findings: {}, diagnosis: 'noiseDamage', insideIn: 'exam.ears' },
  'parade-legsNumb': { findings: { 'exam.spine': 'backMidline', 'exam.limbStrength': 'feetWeak' }, doctor: { 'doctor.spinePalpation': 'backMidline' }, diagnosis: 'pressedNerves', insideIn: 'exam.spine' },
  'parade-twisted': { findings: { 'exam.limbInjury': 'ankleBruised' }, diagnosis: 'ankleFracture', insideIn: 'exam.limbInjury' },
};

export function findingOf(caseId: string, examination: ExaminationId, condition: Condition): FindingId | undefined {
  const finding = caseDrawings[recordKeyOf(caseId)]?.findings[examination];
  return typeof finding === 'object' ? finding[condition] : finding;
}

export const doctorFindingOf = (caseId: string, examination: DoctorExaminationId): FindingId | undefined => caseDrawings[recordKeyOf(caseId)]?.doctor?.[examination];

export const diagnosisDrawing = (caseId: string): IllustrationId | undefined => caseDrawings[recordKeyOf(caseId)]?.diagnosis;

/** What happens inside the body, for the one examination that looks for it. */
export function insideOf(caseId: string, examination: ExaminationId): IllustrationId | undefined {
  const drawings = caseDrawings[recordKeyOf(caseId)];
  return drawings?.insideIn === examination ? drawings.diagnosis : undefined;
}
