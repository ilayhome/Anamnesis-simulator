import type { TreatmentId } from '@/engine/managementActions';
import type { ActionAssessment } from '@/types/medicalCase';

/**
 * Advice and small local care that are offered in every case, so that seeing a
 * button never hints at the diagnosis. This is how they are judged where a case
 * says nothing else. DRAFT: not medically reviewed.
 */
const usual = {
  'treat.scratchAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.footAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.nailAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.earAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.noseAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.lensAdvice': ['acceptable', 'לא מזיק, אבל אין קשר לתלונה הזאת.'],
  'treat.noiseAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.bladderAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.fiberAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.refluxAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.elevation': ['unnecessary', 'אין נפיחות בגפה.'],
  'treat.recheckLimb': ['acceptable', 'לא מזיק, אבל אין פגיעה או קיבוע בגפה שמחייבים מעקב.'],
  'treat.supportBandage': ['unnecessary', 'אין נקע שחבישה תומכת עוזרת לו.'],
  'treat.noWalking': ['acceptable', 'לא מזיק לזמן קצר, אבל לא עוזר לתלונה הזאת.'],
  'treat.sitUp': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.darkRoom': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.gauzePressure': ['unnecessary', 'אין דימום שצריך לעצור בלחץ.'],
  'treat.toothSaving': ['unnecessary', 'אין שן שיצאה ממקומה.'],
  'treat.borderMarking': ['unnecessary', 'אין אודם שמתפשט.'],
  'treat.warming': ['unnecessary', 'חימום לא יעזור לתלונה הזאת.'],
} as const satisfies Partial<Record<TreatmentId, readonly [ActionAssessment['verdict'], string]>>;

export const usualAdvice = Object.fromEntries(
  Object.entries(usual).map(([id, [verdict, rationale]]) => [id, { verdict, rationale }]),
) as Record<keyof typeof usual, ActionAssessment>;
