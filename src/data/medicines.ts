import type { TreatmentId } from '@/engine/managementActions';

export interface MedicineInfo {
  /** Printed on the package, so it has to be short. */
  short: string;
  use: string;
  check: string;
}

/**
 * What is on the medicine table: what a medic may give, and an emergency
 * drawer. DRAFT: general information in our own words, without dosages and not
 * medically reviewed. It never refers to a case.
 */
export const medicines: Partial<Record<TreatmentId, MedicineInfo>> = {
  'treat.antiviral': { short: 'זובירקס', use: 'קרם לשלפוחיות של הרפס בשפתיים. עוזר יותר בתחילת ההתפרצות.', check: 'רגישות, היריון או הנקה. רק על השפתיים, לא בעין ולא בתוך הפה.' },
  'treat.vaseline': { short: 'וזלין', use: 'שומר על שפתיים יבשות וסדוקות.', check: 'רגישות. אם יש שלפוחיות, זו כבר לא תלונה של יובש.' },
  'treat.antifungal': { short: 'פטריון', use: 'משחה לפטרייה בעור, למשל בין אצבעות הרגליים.', check: 'רגישות. מורחים על עור נקי ויבש, ולא על עור פצוע.' },
  'treat.footPowder': { short: 'אונדציל', use: 'אבקה לטיפול בפטרייה בכפות הרגליים ולמניעה שלה.', check: 'רגישות. לא על עור פצוע או מדמם.' },
  'treat.painGel': { short: 'וולטרן', use: 'ג׳ל נוגד דלקת לכאבי שרירים. למריחה בלבד.', check: 'רגישות לתרופה, לאספירין או לנוגדי דלקת, היריון או הנקה. לא על פצע או פריחה, ולא בבליעה.' },
  'treat.soothingLotion': { short: 'קלמין', use: 'תרחיץ שמרגיע גירוד, פריחה וכוויית שמש קלה.', check: 'רגישות. מנערים היטב, ולא מורחים על עור פצוע.' },
  'treat.sunscreen': { short: 'קרם הגנה', use: 'מונע כוויות שמש. מורחים לפני היציאה.', check: 'רגישות. לא על כווייה קיימת.' },
  'treat.paracetamol': { short: 'אקמול', use: 'משכך כאבים ומוריד חום.', check: 'רגישות, מחלת כבד, אלכוהול, ותכשירים אחרים עם אותו חומר שכבר נלקחו.' },
  'treat.dipyrone': { short: 'אופטלגין', use: 'משכך כאבים ומוריד חום.', check: 'רגישות, מחלת כבד, כליות או דם, היריון או הנקה. לא יחד עם אקמול, אלא בהפרש זמן.' },
  'treat.antidiarrheal': { short: 'סטופיט', use: 'מאט את פעילות המעיים בשלשול.', check: 'רגישות. לא כשיש דם בצואה או חום.' },
  'treat.antacid': { short: 'צרבת X', use: 'טבליות לעיסה שסותרות חומצה ומקלות על צרבת.', check: 'רגישות. מפרידים מכל תרופה אחרת. כאב בחזה מבררים קודם.' },
  'treat.lozenges': { short: 'סטרפסילס', use: 'לכסניות שמקלות על כאב גרון.', check: 'רגישות, ויכולת לבלוע בלי קושי. אחרי המציצה לא אוכלים, שותים או מעשנים זמן מה.' },
  'treat.nasalDrops': { short: 'טיפות אף', use: 'פותחות אף סתום. לשימוש של ימים בודדים בלבד.', check: 'רגישות ונזלת כרונית. שימוש ממושך עלול ליצור תלות.' },
  'treat.woundCare': { short: 'חבישה', use: 'גזה ותחבושת. שוטפים במים ובסבון, מחטאים וחובשים.', check: 'ידיים נקיות וכפפות, ושאין גוף זר בפצע.' },
  'treat.localCooling': { short: 'קומפרס', use: 'קירור שמפחית כאב ונפיחות במקום הפגיעה.', check: 'תמיד דרך בד, לזמן קצר, ולא על פצע פתוח.' },
  'treat.rinsing': { short: 'סליין', use: 'תמיסת מלח לשטיפת פצע, עין או אף.', check: 'שהבקבוק סגור ובתוקף. לא באוזן בלי בדיקת רופא.' },
  'treat.antiseptic': { short: 'יוד', use: 'חיטוי של העור סביב פצע.', check: 'רגישות ליוד. לא בעיניים ולא בתוך האוזן.' },
  'treat.laxative': { short: 'שמן פראפין', use: 'נוזל לבליעה שמקל על עצירות. ניתן במרפאה בלבד.', check: 'רגישות. לא כשיש כאב בטן שלא התברר, הקאות או חום. מפסיקים אם מופיעה בחילה.' },
  'treat.epinephrine': { short: 'אפיפן', use: 'לתגובה אלרגית קשה, מסכנת חיים.', check: 'סימני אנפילקסיס. במקרה כזה לא מחכים.' },
  'treat.inhaler': { short: 'משאף', use: 'מרחיב את דרכי הנשימה כשיש היצרות וצפצופים.', check: 'רגישות, ושימוש קודם באותו יום.' },
  'treat.aspirin': { short: 'אספירין', use: 'מפחית היצמדות של טסיות. חשוב כשחושדים באירוע לבבי.', check: 'רגישות, דימום פעיל, כיב, ותרופות שמדללות דם.' },
  'treat.oralGlucose': { short: 'סוכר', use: 'מעלה סוכר נמוך בדם.', check: 'הכרה מלאה ויכולת לבלוע.' },
  'treat.intravenousAccess': { short: 'עירוי', use: 'פתיחת וריד ומתן נוזלים.', check: 'אישור של מטפל בכיר, והפניה דחופה אחרי המתן.' },
};

/** For hands and equipment, never given to a patient. */
export const supplies = [
  { id: 'gloves', short: 'כפפות', name: 'כפפות', use: 'הגנה על המטפל ועל המטופל.', check: 'מחליפים בין מטופלים, ומבררים רגישות ללטקס.' },
  { id: 'pads', short: 'פדים', name: 'פדים עם אלכוהול', use: 'ניקוי העור לפני דקירה, וניקוי ציוד.', check: 'לא על פצע פתוח.' },
  { id: 'surface', short: 'סיטרין', name: 'סיטרין', use: 'תרכיז לחיטוי משטחים וציוד, אחרי מהילה.', check: 'לא לשימוש על הגוף. עובדים עם כפפות ומסמנים מה נמהל ומתי.' },
  { id: 'handRub', short: 'אלכוהול', name: 'אלכוהול לידיים', use: 'חיטוי ידיים לפני כל מטופל ואחריו.', check: 'ידיים מלוכלכות שוטפים קודם במים ובסבון.' },
  { id: 'scrub', short: 'ספטל', name: 'ספטל סקראב', use: 'סבון עם כלורהקסידין לחיטוי הידיים.', check: 'לא לעיניים ולא לאוזניים.' },
] as const;

export type SupplyId = (typeof supplies)[number]['id'];
