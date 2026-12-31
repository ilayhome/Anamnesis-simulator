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
  'treat.lozenges': 'לכסניות לגרון (סטרפסילס)',
  'treat.intravenousAccess': 'פתיחת עירוי',
  'treat.oxygen': 'מתן חמצן',
  'treat.inhaler': 'משאף מרחיב סימפונות',
  'treat.aspirin': 'אספירין',
  'treat.epinephrine': 'אפינפרין (אדרנלין) במזרק אוטומטי',
  'treat.oralGlucose': 'סוכר דרך הפה',
  'treat.oralFluids': 'עידוד שתייה מרובה',
  'treat.laxative': 'שמן פראפין לעצירות',
  'treat.antidiarrheal': 'לופרמיד נגד שלשול (סטופיט)',
  'treat.antacid': 'סותר חומצה לצרבת (רני, צרבת X)',
  'treat.cooling': 'קירור הגוף',
  'treat.immobilization': 'קיבוע גפה',
  'treat.activity': 'עידוד פעילות גופנית',
  'treat.rinsing': 'שטיפה במים או בתמיסת סליין',
  'treat.woundCare': 'ניקוי, חיטוי וחבישה',
  'treat.localCooling': 'קירור מקומי',
  'treat.painGel': 'ג׳ל דיקלופנק למריחה (וולטרן)',
  'treat.antifungal': 'משחה נגד פטרייה (פטריון, דקטרין)',
  'treat.soothingLotion': 'תרחיץ קלמין',
  'treat.antiseptic': 'חיטוי עור ביוד (יודיפלור)',
  'treat.footPowder': 'אבקה נגד פטרייה (אונדציל)',
  'treat.vaseline': 'וזלין ליובש בשפתיים',
  'treat.sunscreen': 'קרם הגנה מהשמש',
  'treat.nasalDrops': 'טיפות לגודש באף (קסילומטזולין)',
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
const painRelief = ['treat.dipyrone', 'treat.paracetamol'] as const satisfies readonly TreatmentId[];
export type PainReliefId = (typeof painRelief)[number];
export const isPainRelief = (id: TreatmentId): id is PainReliefId => painRelief.some((relief) => relief === id);
export const reliefOf = (id: TreatmentId): TreatmentClass | undefined => (isPainRelief(id) ? 'treat.analgesia' : undefined);

/** How the treatments are arranged on the screen; what is on the medicine table is drawn there instead of listed. Every treatment appears exactly once; a test enforces this. */
export const treatmentGroups: readonly { label: string; onTable?: true; treatments: readonly TreatmentId[] }[] = [
  {
    label: 'תמיכה וטיפול מקומי',
    treatments: ['treat.rest', 'treat.monitoring', 'treat.oralFluids', 'treat.nilByMouth', 'treat.cooling', 'treat.oxygen', 'treat.activity', 'treat.immobilization', 'treat.nosePressure'],
  },
  {
    label: 'שולחן התרופות',
    onTable: true,
    treatments: [
      'treat.antiviral', 'treat.vaseline', 'treat.antifungal', 'treat.footPowder', 'treat.painGel', 'treat.soothingLotion', 'treat.sunscreen',
      'treat.paracetamol', 'treat.dipyrone', 'treat.antidiarrheal', 'treat.antacid', 'treat.lozenges', 'treat.nasalDrops',
      'treat.woundCare', 'treat.localCooling', 'treat.rinsing', 'treat.antiseptic', 'treat.laxative',
      'treat.epinephrine', 'treat.inhaler', 'treat.aspirin', 'treat.oralGlucose', 'treat.intravenousAccess',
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
};

/** Levels that may give a restricted treatment once a senior caregiver has been consulted. */
const afterConsultation: Partial<Record<TreatmentId, readonly TrainingLevel[]>> = {
  'treat.intravenousAccess': ['basicMedic'],
  'treat.antidiarrheal': ['basicMedic'],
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
