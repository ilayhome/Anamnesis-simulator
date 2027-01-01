import type { VitalSigns } from '@/types/medicalCase';

import type { TopicId } from './topics';

/**
 * Every measurement and examination a player can perform. The same list is
 * offered in every case, so the available options never hint at the diagnosis.
 */
interface VitalDefinition {
  label: string;
  unit: string;
  format(vitals: VitalSigns): string;
}

export const vitals = {
  'vital.heartRate': { label: 'דופק', unit: 'פעימות בדקה', format: (v) => String(v.heartRateBpm) },
  'vital.bloodPressure': { label: 'לחץ דם', unit: 'מ״מ כספית', format: (v) => `${v.systolicMmHg}/${v.diastolicMmHg}` },
  'vital.oxygenSaturation': { label: 'סטורציה', unit: 'אחוזים', format: (v) => String(v.oxygenSaturationPercent) },
  'vital.respiratoryRate': { label: 'קצב נשימה', unit: 'נשימות בדקה', format: (v) => String(v.respiratoryRatePerMinute) },
  'vital.temperature': { label: 'חום', unit: 'מעלות צלזיוס', format: (v) => v.temperatureCelsius.toFixed(1) },
  'vital.bloodGlucose': { label: 'סוכר בדם', unit: 'מ״ג לד״ל', format: (v) => String(v.bloodGlucoseMgDl) },
} as const satisfies Record<string, VitalDefinition>;

export type VitalId = keyof typeof vitals;
export const vitalIds = Object.keys(vitals) as VitalId[];

/** Everything one measurement reads: a pulse oximeter also shows the heart rate. */
export function measuredBy(vital: VitalId): VitalId[] {
  return vital === 'vital.oxygenSaturation' ? [vital, 'vital.heartRate'] : [vital];
}

export const examinationCategories = {
  general: 'כללי',
  inspection: 'הסתכלות',
  palpation: 'מישוש',
  neurological: 'בדיקה נוירולוגית',
  orthopedic: 'בדיקה אורתופדית',
} as const;

export type ExaminationCategory = keyof typeof examinationCategories;
export const examinationCategoryIds = Object.keys(examinationCategories) as ExaminationCategory[];

interface ExaminationDefinition {
  category: ExaminationCategory;
  label: string;
}

export const examinations = {
  'exam.general': { category: 'general', label: 'התרשמות כללית' },
  'exam.consciousness': { category: 'general', label: 'הכרה והתמצאות' },
  'exam.urineDipstick': { category: 'general', label: 'בדיקת שתן במקלון' },
  'exam.skin': { category: 'inspection', label: 'עור וצבע' },
  'exam.throat': { category: 'inspection', label: 'פה, שיניים ולוע' },
  'exam.eyes': { category: 'inspection', label: 'עיניים וראייה' },
  'exam.ears': { category: 'inspection', label: 'אוזניים: הסתכלות מבחוץ' },
  'exam.abdomenInspection': { category: 'inspection', label: 'הסתכלות על הבטן' },
  'exam.peripheralPulses': { category: 'palpation', label: 'דפקים היקפיים ומילוי קפילרי' },
  'exam.pupils': { category: 'neurological', label: 'אישונים' },
  'exam.faceAndSpeech': { category: 'neurological', label: 'סימטריית פנים ודיבור' },
  'exam.limbStrength': { category: 'neurological', label: 'כוח ותחושה בגפיים' },
  'exam.neckStiffness': { category: 'neurological', label: 'חשד לקשיון עורף (התקשות בעורף)' },
  'exam.spine': { category: 'orthopedic', label: 'הסתכלות על הגב' },
  'exam.limbInjury': { category: 'orthopedic', label: 'גפיים: נפיחות, עיוות ורגישות' },
  'exam.jointRange': { category: 'orthopedic', label: 'טווחי תנועה במפרקים' },
} as const satisfies Record<string, ExaminationDefinition>;

export type ExaminationId = keyof typeof examinations;
export const examinationIds = Object.keys(examinations) as ExaminationId[];

/**
 * The medics' training material does not mention these, so they are never offered to the player and never scored.
 * The debriefing tells what a doctor would find.
 */
export const doctorExaminations = {
  'doctor.abdomenPalpation': 'מישוש הבטן',
  'doctor.abdomenAuscultation': 'האזנה לבטן',
  'doctor.flankPercussion': 'הקשה על המותניים',
  'doctor.lungAuscultation': 'האזנה לריאות',
  'doctor.heartAuscultation': 'האזנה ללב',
  'doctor.neckLymphNodes': 'בלוטות לימפה בצוואר',
  'doctor.spinePalpation': 'מישוש עמוד השדרה',
} as const;

export type DoctorExaminationId = keyof typeof doctorExaminations;
export const doctorExaminationIds = Object.keys(doctorExaminations) as DoctorExaminationId[];

/**
 * Questions that a measurement or an examination already answers, in every
 * case. The player gets credit for them without asking. Where only some cases
 * are answered this way, their scoring lists the examination itself. Needs
 * medical review, like the scoring.
 */
const ANSWERED_BY: Partial<Record<VitalId | ExaminationId, readonly TopicId[]>> = {
  'vital.temperature': ['fever'],
  'vital.oxygenSaturation': ['chestBreathing'],
  'vital.respiratoryRate': ['chestBreathing'],
  'vital.heartRate': ['palpitations'],
  'exam.skin': ['rashLook', 'swelling', 'jaundice'],
  'exam.abdomenInspection': ['bloating'],
  'exam.throat': ['throat', 'teeth'],
  'exam.eyes': ['eyes'],
  'exam.ears': ['ears'],
  'exam.urineDipstick': ['urination'],
  'exam.faceAndSpeech': ['neurological'],
  'exam.limbStrength': ['neurological'],
  'exam.neckStiffness': ['neckStiffness'],
  'exam.spine': ['location', 'touchPain'],
  'exam.limbInjury': ['location', 'touchPain', 'swelling', 'deformity'],
  'exam.jointRange': ['movement'],
};
export const answeredBy = (action: VitalId | ExaminationId): readonly TopicId[] => ANSWERED_BY[action] ?? [];
