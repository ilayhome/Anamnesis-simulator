/**
 * How a soldier behaves in the sick parade. It belongs to the soldier and not
 * to the problem, so it is never proof: every type may come with something real.
 * DRAFT: learning material, not reviewed.
 */
export interface PatientType {
  /** Wording for a man and for a woman. */
  label: readonly [male: string, female: string];
  sign: string;
  /** What helps to tell whether there is something. */
  check: string;
  /** Added to the opening complaint. */
  says?: string;
  /** Answer about sick leave, where the problem gives none. */
  exemptions?: string;
}

export const patientTypes = {
  excuser: {
    label: ['המתרץ', 'המתרצת'],
    sign: 'מבקש גימלים מהר, והסיפור משתנה תוך כדי.',
    check: 'לשאול שוב את אותה שאלה, לברר מה מחכה לו היום, ולהשוות לבדיקה. גם מי שמתרץ יכול להיפצע.',
    says: 'אפשר לקבל גימלים?',
    exemptions: 'האמת, קיוויתי לקבל היום גימלים.',
  },
  regular: {
    label: ['חולה קבוע', 'חולה קבועה'],
    sign: 'מגיע הרבה, ובדרך כלל עם תלונות מוכרות.',
    check: 'לשאול מה שונה הפעם, ולבדוק מההתחלה. ביקורים חוזרים יכולים להיות סימן לבעיה שפוספסה או למצוקה.',
    says: 'זו כבר הפעם השלישית שלי כאן החודש.',
    exemptions: 'כן, כבר קיבלתי כמה פעמים החודש.',
  },
  minimizer: {
    label: ['הממעיט', 'הממעיטה'],
    sign: 'אומר שזה כלום, ולפעמים הגיע רק כי שלחו אותו.',
    check: 'לשאול במפורש על סימני אזהרה ולמדוד. כאן קל לפספס בעיה אמיתית.',
    says: 'מבחינתי זה כלום, פשוט שלחו אותי.',
    exemptions: 'לא צריך גימלים, אני רוצה לחזור לפעילות.',
  },
  worrier: {
    label: ['הלחוץ', 'הלחוצה'],
    sign: 'מודאג מאוד, גם כשהתלונה קטנה.',
    check: 'להרגיע, ולהפריד בין הדאגה לבין מה שנמדד ונבדק.',
    says: 'אני ממש בלחץ מזה.',
  },
  direct: {
    label: ['ענייני', 'עניינית'],
    sign: 'מספר מה קרה, בלי להגזים ובלי להקטין.',
    check: 'גם סיפור ברור צריך תשאול ובדיקה מלאים.',
  },
} as const satisfies Record<string, PatientType>;

export type PatientTypeId = keyof typeof patientTypes;
export const patientTypeIds = Object.keys(patientTypes) as PatientTypeId[];
export const typeLabel = (type: PatientTypeId, sex: 'male' | 'female') => patientTypes[type].label[sex === 'male' ? 0 : 1];
