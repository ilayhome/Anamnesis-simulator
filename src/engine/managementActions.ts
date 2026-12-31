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
/** Levels a player can use for now. Add the others here to bring back the choice. */
export const offeredLevelIds: readonly TrainingLevel[] = ['basicMedic'];

export const treatments = {
  'treat.nilByMouth': 'צום: בלי אוכל ושתייה',
  'treat.rest': 'מנוחה בתנוחה נוחה',
  'treat.monitoring': 'ניטור ומדידה חוזרת של מדדים',
  'treat.dipyrone': 'דיפירון (אופטלגין)',
  'treat.paracetamol': 'פרצטמול (אקמול)',
  'treat.ibuprofen': 'איבופרופן',
  'treat.diclofenac': 'דיקלופנק בבליעה',
  'treat.lozenges': 'לכסניות לגרון (סטרפסילס)',
  'treat.intravenousAccess': 'פתיחת עירוי',
  'treat.oxygen': 'מתן חמצן',
  'treat.inhaler': 'משאף מרחיב סימפונות',
  'treat.aspirin': 'אספירין',
  'treat.epinephrine': 'אפינפרין (אדרנלין) במזרק אוטומטי',
  'treat.oralGlucose': 'סוכר דרך הפה',
  'treat.oralFluids': 'עידוד שתייה מרובה',
  'treat.laxative': 'תרופה משלשלת',
  'treat.antidiarrheal': 'לופרמיד נגד שלשול (סטופיט)',
  'treat.antacid': 'סותר חומצה לצרבת (רני)',
  'treat.cooling': 'קירור הגוף',
  'treat.immobilization': 'קיבוע גפה',
  'treat.activity': 'עידוד פעילות גופנית',
  'treat.rinsing': 'שטיפה במים או בתמיסת סליין',
  'treat.woundCare': 'ניקוי, חיטוי וחבישה',
  'treat.localCooling': 'קירור מקומי',
  'treat.painGel': 'ג׳ל דיקלופנק למריחה (וולטרן)',
  'treat.antifungal': 'משחה נגד פטרייה (פטריון)',
  'treat.soothingLotion': 'תרחיץ קלמין',
  'treat.antiseptic': 'חיטוי עור ביוד (יודיפלור)',
  'treat.footPowder': 'אבקה לכפות הרגליים',
  'treat.nasalDrops': 'טיפות לגודש באף (קסילומטזולין)',
  'treat.earDrops': 'טיפות אוזניים',
  'treat.dietAdvice': 'הדרכה לתזונה קלה, בלי הרבה סיבים',
  'treat.smokingAdvice': 'הדרכה להפחתת עישון',
  'treat.rehabSheet': 'דף תרגילי שיקום',
  'treat.hygieneAdvice': 'הדרכה להיגיינה ולמניעת הדבקה',
  'treat.restExemption': 'פטור קצר ממאמץ',
  'treat.shoeExemption': 'פטור מנעליים סגורות',
  'treat.nosePressure': 'לחיצה על האף, ראש קדימה',
  'treat.antiviral': 'אציקלוביר לשפתיים (זובירקס)',
} as const;

export type TreatmentId = keyof typeof treatments;
export const treatmentIds = Object.keys(treatments) as TreatmentId[];

/** Relief of pain with any medicine by mouth. Cases assess and score it once, for all of them. */
export type TreatmentClass = 'treat.analgesia';
const painRelief = ['treat.dipyrone', 'treat.paracetamol', 'treat.ibuprofen', 'treat.diclofenac'] as const satisfies readonly TreatmentId[];
export type PainReliefId = (typeof painRelief)[number];
export const isPainRelief = (id: TreatmentId): id is PainReliefId => painRelief.some((relief) => relief === id);
/** Anti-inflammatory medicines have more reasons not to be given. */
export const isAntiInflammatory = (id: TreatmentId) => id === 'treat.ibuprofen' || id === 'treat.diclofenac';
export const reliefOf = (id: TreatmentId): TreatmentClass | undefined => (isPainRelief(id) ? 'treat.analgesia' : undefined);

/** How the treatments are arranged on the screen; the medicines are laid out on a table in this order. Every treatment appears exactly once; a test enforces this. */
export const treatmentGroups: readonly { label: string; onTable?: true; treatments: readonly TreatmentId[] }[] = [
  {
    label: 'תמיכה וטיפול מקומי',
    treatments: ['treat.rest', 'treat.monitoring', 'treat.oralFluids', 'treat.nilByMouth', 'treat.cooling', 'treat.oxygen', 'treat.activity', 'treat.immobilization', 'treat.nosePressure'],
  },
  {
    label: 'שולחן התרופות',
    onTable: true,
    treatments: [
      'treat.antiviral', 'treat.antifungal', 'treat.painGel', 'treat.soothingLotion', 'treat.antiseptic', 'treat.footPowder',
      'treat.dipyrone', 'treat.paracetamol', 'treat.ibuprofen', 'treat.diclofenac', 'treat.aspirin', 'treat.antidiarrheal',
      'treat.antacid', 'treat.laxative', 'treat.lozenges', 'treat.nasalDrops', 'treat.earDrops', 'treat.oralGlucose',
      'treat.rinsing', 'treat.woundCare', 'treat.localCooling', 'treat.inhaler', 'treat.epinephrine', 'treat.intravenousAccess',
    ],
  },
  { label: 'הדרכה ופטורים', treatments: ['treat.hygieneAdvice', 'treat.dietAdvice', 'treat.smokingAdvice', 'treat.rehabSheet', 'treat.restExemption', 'treat.shoeExemption'] },
];

/**
 * Treatments limited to some levels; all others are open to everyone.
 * Simplified and NOT reviewed: real authority depends on local rules.
 */
const restrictedTo: Partial<Record<TreatmentId, readonly TrainingLevel[]>> = {
  'treat.intravenousAccess': ['advancedMedic', 'physician'],
  'treat.antidiarrheal': ['advancedMedic', 'physician'],
  'treat.earDrops': ['advancedMedic', 'physician'],
  'treat.ibuprofen': ['advancedMedic', 'physician'],
  'treat.diclofenac': ['advancedMedic', 'physician'],
};

/** Levels that may give a restricted treatment once a senior caregiver has been consulted. */
const afterConsultation: Partial<Record<TreatmentId, readonly TrainingLevel[]>> = {
  'treat.intravenousAccess': ['basicMedic'],
  'treat.antidiarrheal': ['basicMedic'],
  'treat.earDrops': ['basicMedic'],
  'treat.ibuprofen': ['basicMedic'],
  'treat.diclofenac': ['basicMedic'],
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
