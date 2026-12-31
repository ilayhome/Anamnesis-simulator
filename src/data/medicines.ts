import type { TreatmentId } from '@/engine/managementActions';

export interface MedicineInfo {
  /** Short name under the package. */
  short: string;
  use: string;
  check: string;
}

/**
 * What is on the medicine table. DRAFT: general information in our own words,
 * without dosages and not medically reviewed. It never refers to a case.
 */
export const medicines: Partial<Record<TreatmentId, MedicineInfo>> = {
  'treat.antiviral': { short: 'זובירקס', use: 'משחה לשלפוחיות של הרפס בשפתיים. עוזרת יותר בתחילת ההתפרצות.', check: 'רגישות לתרופה. לא למרוח בעין או בתוך הפה.' },
  'treat.antifungal': { short: 'פטריון', use: 'משחה לפטרייה בעור, למשל בין אצבעות הרגליים.', check: 'רגישות לתרופה. מורחים על עור נקי ויבש.' },
  'treat.painGel': { short: 'וולטרן ג׳ל', use: 'ג׳ל נוגד דלקת לכאב מקומי בשריר או במפרק.', check: 'רגישות לנוגדי דלקת, היריון, ועור שלם במקום המריחה.' },
  'treat.soothingLotion': { short: 'קלמין', use: 'תרחיץ שמרגיע גירוד וגירוי בעור.', check: 'רק על עור שלם, לא ליד העיניים.' },
  'treat.antiseptic': { short: 'יודיפלור', use: 'תמיסת יוד לחיטוי העור סביב פצע.', check: 'רגישות ליוד. לא בעיניים ולא בתוך האוזן.' },
  'treat.footPowder': { short: 'אבקה לרגליים', use: 'שומרת על כפות רגליים יבשות.', check: 'לא על פצע פתוח.' },
  'treat.dipyrone': { short: 'אופטלגין', use: 'משכך כאבים ומוריד חום.', check: 'רגישות לתרופה, מחלות דם, היריון, ומה כבר נלקח היום.' },
  'treat.paracetamol': { short: 'אקמול', use: 'משכך כאבים ומוריד חום.', check: 'רגישות, מחלת כבד, ותכשירים אחרים עם אותו חומר שכבר נלקחו.' },
  'treat.ibuprofen': { short: 'איבופרופן', use: 'משכך כאבים ונוגד דלקת.', check: 'אישור רופא. כיב או צרבת, מחלת כליות, אסתמה, התייבשות, היריון או נטייה לדימום.' },
  'treat.diclofenac': { short: 'דיקלופנק', use: 'נוגד דלקת לכאבי שרירים ומפרקים.', check: 'אישור רופא. כיב או צרבת, מחלת לב או כליות, אסתמה, התייבשות או היריון.' },
  'treat.aspirin': { short: 'אספירין', use: 'מפחית היצמדות של טסיות. חשוב כשחושדים באירוע לבבי.', check: 'רגישות, דימום פעיל, כיב, ותרופות שמדללות דם.' },
  'treat.antidiarrheal': { short: 'סטופיט', use: 'מאט את פעילות המעיים בשלשול.', check: 'אישור רופא. לא כשיש דם בצואה או חום.' },
  'treat.antacid': { short: 'רני', use: 'סותר חומצה, להקלה בצרבת.', check: 'מחלת כליות ותרופות קבועות. כאב בחזה מבררים קודם.' },
  'treat.laxative': { short: 'משלשל', use: 'להקלה בעצירות.', check: 'לא כשיש כאב בטן שלא התברר, הקאות או חום.' },
  'treat.lozenges': { short: 'סטרפסילס', use: 'לכסניות שמקלות על כאב גרון.', check: 'רגישות, ויכולת לבלוע בלי קושי.' },
  'treat.nasalDrops': { short: 'טיפות אף', use: 'מכווצות את הרירית ופותחות אף סתום, לכמה ימים בלבד.', check: 'לחץ דם גבוה, מחלת לב, ושימוש ממושך.' },
  'treat.earDrops': { short: 'טיפות אוזניים', use: 'לטיפול בתעלת האוזן.', check: 'אישור רופא, ורק אחרי שידוע שעור התוף שלם.' },
  'treat.oralGlucose': { short: 'סוכר', use: 'מעלה סוכר נמוך בדם.', check: 'הכרה מלאה ויכולת לבלוע.' },
  'treat.rinsing': { short: 'סליין', use: 'תמיסת מלח לשטיפת פצע, עין או אף.', check: 'שהאמפולה סגורה ובתוקף. לא באוזן בלי בדיקת רופא.' },
  'treat.woundCare': { short: 'חבישה', use: 'גזה, תחבושת וחומר ניקוי לפצע.', check: 'שהידיים נקיות ועם כפפות, ושאין גוף זר בפצע.' },
  'treat.localCooling': { short: 'קומפרס קר', use: 'מפחית כאב ונפיחות במקום הפגיעה.', check: 'תמיד דרך בד, לזמן קצר, ולא על פצע פתוח.' },
  'treat.inhaler': { short: 'משאף', use: 'מרחיב את דרכי הנשימה כשיש היצרות וצפצופים.', check: 'רגישות, ושימוש קודם באותו יום.' },
  'treat.epinephrine': { short: 'מזרק אדרנלין', use: 'לתגובה אלרגית קשה, מסכנת חיים.', check: 'סימני אנפילקסיס. במקרה כזה לא מחכים.' },
  'treat.intravenousAccess': { short: 'ערכת עירוי', use: 'פתיחת וריד ומתן נוזלים.', check: 'אישור של מטפל בכיר, והפניה דחופה אחרי המתן.' },
};

/** On the lower shelf: for hands and equipment, never given to a patient. */
export const supplies = [
  { id: 'handRub', short: 'אלכוהול לידיים', use: 'חיטוי ידיים לפני כל מטופל ואחריו.', check: 'ידיים מלוכלכות שוטפים קודם במים ובסבון.' },
  { id: 'scrub', short: 'ספטל סקראב', use: 'סבון עם כלורהקסידין לחיטוי הידיים.', check: 'לא לעיניים ולא לאוזניים.' },
  { id: 'surface', short: 'סיטרין', use: 'תרכיז לחיטוי משטחים וציוד, אחרי מהילה.', check: 'לא לשימוש על הגוף. עובדים עם כפפות ומסמנים מה נמהל ומתי.' },
  { id: 'paraffin', short: 'פרפין נוזלי', use: 'שמן שמרכך עור יבש וקשקשים.', check: 'לשימוש חיצוני. לא קרוב לאש.' },
  { id: 'pads', short: 'פדים עם אלכוהול', use: 'ניקוי העור לפני דקירה, וניקוי ציוד.', check: 'לא על פצע פתוח.' },
  { id: 'gloves', short: 'כפפות', use: 'הגנה על המטפל ועל המטופל.', check: 'מחליפים בין מטופלים, ומבררים רגישות ללטקס.' },
] as const;

export type SupplyId = (typeof supplies)[number]['id'];
