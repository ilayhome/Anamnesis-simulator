/**
 * Treatments and referral options. Like examinations, the same list appears in
 * every case so it never hints at the diagnosis. No dosages, by design.
 */
export const trainingLevels = {
  basicMedic: 'חובש',
  advancedMedic: 'חובש מתקדם / פרמדיק',
  medicalStudent: 'סטודנט לרפואה',
  physician: 'רופא',
} as const;

export type TrainingLevel = keyof typeof trainingLevels;
export const trainingLevelIds = Object.keys(trainingLevels) as TrainingLevel[];

export const treatments = {
  'treat.nilByMouth': 'צום: בלי אוכל ושתייה',
  'treat.rest': 'מנוחה בתנוחה נוחה',
  'treat.monitoring': 'ניטור ומדידה חוזרת של מדדים',
  'treat.analgesia': 'משכך כאבים',
  'treat.intravenousAccess': 'פתיחת עירוי',
  'treat.oxygen': 'מתן חמצן',
  'treat.inhaler': 'משאף מרחיב סימפונות',
  'treat.aspirin': 'אספירין',
  'treat.epinephrine': 'אפינפרין (אדרנלין) במזרק אוטומטי',
  'treat.oralGlucose': 'סוכר דרך הפה',
  'treat.oralFluids': 'עידוד שתייה מרובה',
  'treat.laxative': 'תרופה משלשלת',
  'treat.antidiarrheal': 'תרופה נגד שלשול',
  'treat.antacid': 'תרופה נגד צרבת',
  'treat.cooling': 'קירור הגוף',
  'treat.immobilization': 'קיבוע גפה',
  'treat.activity': 'עידוד פעילות גופנית',
} as const;

export type TreatmentId = keyof typeof treatments;
export const treatmentIds = Object.keys(treatments) as TreatmentId[];

/**
 * Treatments limited to some levels; all others are open to everyone.
 * Simplified and NOT reviewed: real authority depends on local rules.
 */
const restrictedTo: Partial<Record<TreatmentId, readonly TrainingLevel[]>> = {
  'treat.intravenousAccess': ['advancedMedic', 'physician'],
};

/** Levels that may give a restricted treatment once a senior caregiver has been consulted. */
const afterConsultation: Partial<Record<TreatmentId, readonly TrainingLevel[]>> = {
  'treat.intravenousAccess': ['basicMedic'],
};

export function isWithinScope(treatment: TreatmentId, level: TrainingLevel, consulted = false): boolean {
  if (consulted && afterConsultation[treatment]?.includes(level)) return true;
  return restrictedTo[treatment]?.includes(level) ?? true;
}

export const needsConsultation = (treatment: TreatmentId, level: TrainingLevel) =>
  !isWithinScope(treatment, level) && isWithinScope(treatment, level, true);

export const dispositions = {
  'refer.none': 'שחרור ללא הפניה',
  'refer.routine': 'תור רגיל לרופא',
  'refer.within24h': 'רופא תוך 24 שעות',
  'refer.urgent': 'הפניה דחופה לרופא או למיון',
  'refer.immediate': 'פינוי מיידי באמבולנס',
} as const;

export type DispositionId = keyof typeof dispositions;
export const dispositionIds = Object.keys(dispositions) as DispositionId[];
