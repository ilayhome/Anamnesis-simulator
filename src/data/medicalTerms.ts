import type { MedicalTerm } from '@/types/medicalCase';

/**
 * Names of the conditions used in the cases, shared by all of them.
 * Matching ignores final letters, attached prefixes and one-letter typos in
 * words of five letters or more, so only real variants belong here.
 */
export const medicalTerms = {
  appendicitis: {
    names: ['דלקת התוספתן', 'אפנדציטיס', 'אפנדציט', 'Appendicitis'],
    variants: [
      'אפנדיציטיס',
      'אפנדיציט',
      'אפנדיסיט',
      'אפנדיקס',
      'אפנדיקיטיס',
      'דלקת בתוספתן',
      'דלקת תוספתן',
      'דלקת של התוספתן',
      'דלקת חריפה בתוספתן',
      'דלקת חריפה של התוספתן',
      'דלקת חדה בתוספתן',
      'דלקת חדה של התוספתן',
      'תוספתן דלוק',
      'תוספתן מודלק',
      'דלקת במעי העיוור',
      'דלקת המעי העיוור',
      'דלקת של המעי העיוור',
      'appendix',
    ],
  },
  gastroenteritis: {
    names: ['גסטרואנטריטיס', 'דלקת קיבה ומעיים', 'Gastroenteritis'],
    variants: ['גסטרו', 'דלקת קיבה', 'דלקת בקיבה', 'דלקת מעיים', 'דלקת במעיים', 'הרעלת מזון', 'קלקול קיבה', 'וירוס בטן', 'gastro'],
  },
  urinaryStone: {
    names: ['אבן בדרכי השתן', 'אבן בכליה', 'אורוליתיאזיס', 'Urolithiasis'],
    variants: ['אבנים בדרכי השתן', 'אבנים בכליה', 'אבנים בכליות', 'אבן בכליות', 'אבני כליה', 'אבן בשופכן', 'אבנים בשופכן', 'עווית כליה', 'קוליק כליתי', 'נפרוליתיאזיס', 'renal colic', 'nephrolithiasis', 'kidney stone', 'kidney stones'],
  },
  urinaryTractInfection: {
    names: ['דלקת בדרכי השתן', 'זיהום בדרכי השתן', 'UTI'],
    variants: ['דלקת בשתן', 'דלקת שתן', 'זיהום בשתן', 'דלקת שלפוחית השתן', 'דלקת בשלפוחית השתן', 'ציסטיטיס', 'פיאלונפריטיס', 'דלקת בכליות', 'דלקת בכליה', 'cystitis', 'pyelonephritis', 'urinary tract infection'],
  },
  mesentericAdenitis: {
    names: ['לימפאדניטיס מזנטרית', 'דלקת בלוטות הלימפה בבטן', 'Mesenteric adenitis'],
    variants: ['לימפאדניטיס', 'לימפדניטיס', 'אדניטיס מזנטרית', 'mesenteric lymphadenitis'],
  },
  testicularTorsion: {
    names: ['תסביב אשך', 'טורסיה של האשך', 'Testicular torsion'],
    variants: ['תסביב', 'טורסיה', 'טורסיית אשך', 'פיתול אשך', 'torsion'],
  },
  inflammatoryBowelDisease: {
    names: ['מחלת מעי דלקתית', 'מחלת קרוהן', 'קוליטיס כיבית', 'IBD'],
    variants: ['מחלות מעי דלקתיות', 'קרוהן', 'קוליטיס', 'crohn', 'crohns', 'colitis'],
  },
  asthmaAttack: {
    names: ['התקף אסתמה', 'אסתמה', 'החמרה של אסתמה', 'Asthma exacerbation'],
    variants: ['אסטמה', 'אסמה', 'קצרת', 'גנחת', 'החמרת אסתמה', 'אסתמה חריפה', 'אסטמה חריפה', 'asthma', 'asthma attack'],
  },
  pneumonia: {
    names: ['דלקת ריאות', 'Pneumonia'],
    variants: ['דלקת בריאות', 'דלקת של הריאות', 'זיהום ריאתי', 'זיהום בריאות', 'פנאומוניה', 'פניאומוניה', 'פנימוניה'],
  },
  anaphylaxis: {
    names: ['אנפילקסיס', 'תגובה אלרגית קשה', 'Anaphylaxis'],
    variants: ['אנאפילקסיס', 'אנפילקטי', 'הלם אנפילקטי', 'שוק אנפילקטי', 'תגובה אלרגית', 'תגובה אנפילקטית', 'אלרגיה קשה', 'allergic reaction'],
  },
  pulmonaryEmbolism: {
    names: ['תסחיף ריאתי', 'Pulmonary embolism'],
    variants: ['תסחיף', 'תסחיף ריאות', 'תסחיף לריאות', 'קריש בריאות', 'קריש דם בריאות', 'אמבוליה', 'אמבוליזם', 'PE', 'embolism'],
  },
  pneumothorax: {
    names: ['חזה אוויר', 'Pneumothorax'],
    variants: ['אוויר בחזה', 'פנאומוטורקס', 'פנאומותורקס', 'פנומוטורקס', 'ריאה ממוטטת', 'תמט ריאה'],
  },
  bronchitis: {
    names: ['ברונכיטיס', 'דלקת הסימפונות', 'Bronchitis'],
    variants: ['ברונכיט', 'דלקת בסימפונות', 'דלקת סימפונות'],
  },
  panicAttack: {
    names: ['התקף חרדה', 'התקף פאניקה', 'Panic attack'],
    variants: ['חרדה', 'פאניקה', 'היפרוונטילציה', 'anxiety', 'hyperventilation'],
  },
  heartAttack: {
    names: ['תסמונת כלילית חריפה', 'אוטם שריר הלב', 'התקף לב', 'Acute coronary syndrome'],
    variants: ['אוטם', 'אוטם בלב', 'אירוע לבבי', 'אירוע לב', 'תעוקת לב', 'תעוקת חזה', 'תעוקה', 'אנגינה פקטוריס', 'אנגינה', 'ACS', 'MI', 'STEMI', 'NSTEMI', 'heart attack', 'myocardial infarction', 'angina'],
  },
  aorticDissection: {
    names: ['דיסקציה של אבי העורקים', 'קרע באבי העורקים', 'Aortic dissection'],
    variants: ['דיסקציה', 'דיסקציה של האאורטה', 'דיסקציית אאורטה', 'קרע באאורטה', 'קרע באבי העורקים', 'dissection'],
  },
  pericarditis: {
    names: ['דלקת קרום הלב', 'פריקרדיטיס', 'Pericarditis'],
    variants: ['דלקת בקרום הלב', 'דלקת של קרום הלב'],
  },
  reflux: {
    names: ['ריפלוקס', 'צרבת', 'Gastroesophageal reflux'],
    variants: ['החזר קיבתי', 'החזר ושטי', 'רפלוקס', 'GERD', 'reflux', 'heartburn'],
  },
  muscularChestPain: {
    names: ['כאב שרירי בחזה', 'כאב שרירים', 'Musculoskeletal pain'],
    variants: ['כאב שלד שריר', 'כאב שרירי', 'תפיסת שריר', 'שריר תפוס', 'שרירים תפוסים', 'קוסטוכונדריטיס', 'costochondritis'],
  },
  hypoglycemia: {
    names: ['היפוגליקמיה', 'סוכר נמוך בדם', 'Hypoglycemia'],
    variants: ['היפוגליקמי', 'היפוגלקמיה', 'היפוגליצמיה', 'היפו', 'סוכר נמוך', 'רמת סוכר נמוכה', 'ירידת סוכר', 'ירידה בסוכר', 'נפילת סוכר', 'נפילה של הסוכר', 'חוסר סוכר', 'low blood sugar', 'hypo'],
  },
  hyperglycemia: {
    names: ['היפרגליקמיה', 'סוכר גבוה בדם', 'חמצת סוכרתית', 'Hyperglycemia'],
    variants: ['סוכר גבוה', 'עליית סוכר', 'קטואצידוזיס', 'DKA'],
  },
  stroke: {
    names: ['שבץ מוחי', 'אירוע מוחי', 'Stroke'],
    variants: ['שבץ', 'אוטם מוחי', 'CVA', 'TIA'],
  },
  intoxication: {
    names: ['שכרות', 'הרעלת אלכוהול', 'Intoxication'],
    variants: ['שיכור', 'אלכוהול', 'סמים', 'השפעת סמים', 'שימוש בסמים'],
  },
  syncope: {
    names: ['התעלפות', 'סינקופה', 'Vasovagal syncope'],
    variants: ['התעלפות וזובגלית', 'וזובגלי', 'וזווגאלי', 'עילפון', 'syncope', 'fainting'],
  },
  epilepsy: {
    names: ['התקף אפילפטי', 'אפילפסיה', 'Seizure'],
    variants: ['פרכוס', 'פרכוסים', 'התקף פרכוסי', 'epilepsy'],
  },
  urticaria: {
    names: ['אורטיקריה', 'חרלת', 'Urticaria'],
    variants: ['סרפדת', 'פריחה אלרגית', 'hives'],
  },
  foreignBody: {
    names: ['גוף זר בדרכי האוויר', 'חנק מגוף זר', 'Foreign body aspiration'],
    variants: ['גוף זר', 'חנק', 'נחנקה מאוכל', 'choking'],
  },
  migraine: {
    names: ['מיגרנה', 'Migraine'],
    variants: ['מיגרנה עם אאורה', 'צילחה', 'צלחה'],
  },
  facialPalsy: {
    names: ['שיתוק עצב הפנים', 'שיתוק על שם בל', 'Bell palsy'],
    variants: ['שיתוק בל', 'שיתוק פנים', 'שיתוק בפנים', 'bells palsy'],
  },
  brainTumor: {
    names: ['גידול במוח', 'Brain tumor'],
    variants: ['גידול מוחי', 'גידול בראש'],
  },
  heatStroke: {
    names: ['מכת חום', 'Heat stroke'],
    variants: ['מכת שמש', 'מכת חום ממאמץ', 'heatstroke'],
  },
  heatExhaustion: {
    names: ['תשישות חום', 'התייבשות', 'Heat exhaustion'],
    variants: ['אפיסת כוחות', 'אפיסת כוחות מחום', 'dehydration'],
  },
  meningitis: {
    names: ['דלקת קרום המוח', 'Meningitis'],
    variants: ['דלקת קרומי המוח', 'דלקת בקרום המוח', 'מנינגיטיס'],
  },
  hyponatremia: {
    names: ['היפונתרמיה', 'נתרן נמוך בדם', 'Hyponatremia'],
    variants: ['נתרן נמוך', 'הרעלת מים', 'חוסר במלחים'],
  },
  wristFracture: {
    names: ['שבר בשורש כף היד', 'שבר באמה', 'Wrist fracture'],
    variants: ['שבר', 'שבר ביד', 'שבר ברדיוס', 'שבר בכף היד', 'יד שבורה', 'שבר קולס', 'קולס', 'fracture', 'broken wrist'],
  },
  sprain: {
    names: ['נקע', 'קרע ברצועה', 'Sprain'],
    variants: ['נקע ביד', 'מתיחה ברצועה', 'פגיעה ברצועה', 'פגיעה ברצועות'],
  },
  dislocation: {
    names: ['פריקה', 'Dislocation'],
    variants: ['פריקת מפרק', 'פריקה של שורש כף היד', 'יד פרוקה', 'פרק שיצא מהמקום'],
  },
  contusion: {
    names: ['חבלת רקמות רכות', 'מכה יבשה', 'Contusion'],
    variants: ['חבלה ברקמות רכות', 'שטף דם', 'המטומה'],
  },
  nerveInjury: {
    names: ['פגיעה בעצב', 'Nerve injury'],
    variants: ['פגיעה עצבית', 'פגיעת עצב', 'לחץ על עצב'],
  },
  tendonInjury: {
    names: ['פגיעה בגיד', 'Tendon injury'],
    variants: ['קרע בגיד', 'פגיעת גיד', 'גיד קרוע'],
  },
} as const satisfies Record<string, MedicalTerm>;
