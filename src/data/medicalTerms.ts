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
  noFinding: {
    names: ['ללא ממצא', 'בדיקה תקינה', 'No findings'],
    variants: ['ללא ממצאים', 'אין ממצא', 'אין ממצאים', 'לא נמצא ממצא', 'בלי ממצא', 'בלי ממצאים', 'אין כלום', 'אין לו כלום', 'אין לה כלום', 'אין שום דבר', 'אין לו שום דבר', 'אין בעיה', 'אין פגיעה', 'ללא פגיעה', 'הכול תקין', 'הכל תקין', 'קרסול תקין', 'קרסול בריא', 'גב תקין', 'בטן תקינה'],
  },
  ankleFracture: {
    names: ['שבר בקרסול', 'Ankle fracture'],
    variants: ['שבר', 'שבר ברגל', 'שבר בכף הרגל', 'רגל שבורה'],
  },
  pharyngitis: {
    names: ['דלקת גרון', 'פרינגיטיס', 'דלקת שקדים', 'Pharyngitis'],
    variants: ['דלקת בגרון', 'דלקת של הגרון', 'דלקת לוע', 'דלקת בלוע', 'דלקת בשקדים', 'טונסיליטיס', 'סטרפטוקוק', 'סטרפטוקוקוס', 'tonsillitis'],
  },
  mononucleosis: {
    names: ['מחלת הנשיקה', 'מונונוקלאוזיס', 'Mononucleosis'],
    variants: ['מונו', 'מונונוקלאוזה', 'EBV'],
  },
  commonCold: {
    names: ['צינון', 'הצטננות', 'Common cold'],
    variants: ['נזלת', 'מצונן', 'מצוננת'],
  },
  influenza: {
    names: ['שפעת', 'Influenza'],
    variants: ['שפעת עונתית', 'flu'],
  },
  tensionHeadache: {
    names: ['כאב ראש מתחי', 'כאב ראש ממתח', 'Tension headache'],
    variants: ['כאב ראש מסוג מתח', 'כאבי ראש מתחיים', 'כאב ראש שרירי', 'כאב ראש ממתח נפשי'],
  },
  backStrain: {
    names: ['מתיחת שריר בגב', 'כאב גב שרירי', 'Low back strain'],
    variants: ['מתיחה בגב', 'מתיחת שריר', 'מתיחה בשריר', 'שריר תפוס בגב', 'שריר תפוס', 'תפיסת שריר', 'גב תפוס', 'כאב שרירי בגב', 'כאב גב מכני', 'לומבגו'],
  },
  discHerniation: {
    names: ['פריצת דיסק', 'Disc herniation'],
    variants: ['פריצת דיסק בגב', 'בלט דיסק', 'דיסק', 'סיאטיקה'],
  },
  vertebralFracture: {
    names: ['שבר בחוליה', 'Vertebral fracture'],
    variants: ['שבר בעמוד השדרה', 'שבר מאמץ בחוליה', 'שבר בגב'],
  },
  constipation: {
    names: ['עצירות', 'Constipation'],
    variants: ['עצור', 'עצורה', 'קושי ביציאות', 'צואה קשה'],
  },
  bowelObstruction: {
    names: ['חסימת מעיים', 'Bowel obstruction'],
    variants: ['חסימה במעיים', 'חסימה במעי', 'חסימת מעי'],
  },
  irritableBowel: {
    names: ['מעי רגיז', 'תסמונת המעי הרגיז', 'IBS'],
    variants: ['המעי הרגיז', 'irritable bowel'],
  },
  pepticUlcer: {
    names: ['כיב קיבה', 'אולקוס', 'Peptic ulcer'],
    variants: ['כיב', 'כיב בקיבה', 'כיב פפטי', 'גסטריטיס'],
  },
  cellulitis: {
    names: ['צלוליטיס', 'זיהום בעור', 'Cellulitis'],
    variants: ['צלוליטיס ברגל', 'זיהום עור', 'זיהום ברגל', 'זיהום בכף הרגל', 'זיהום בעקב', 'שלפוחית מזוהמת', 'פצע מזוהם', 'דלקת בעור'],
  },
  contactDermatitis: {
    names: ['דלקת עור ממגע', 'Contact dermatitis'],
    variants: ['אלרגיה ממגע', 'דרמטיטיס'],
  },
  deepVeinThrombosis: {
    names: ['פקקת ורידים', 'קריש דם ברגל', 'Deep vein thrombosis'],
    variants: ['פקקת', 'פקקת ורידים עמוקים', 'קריש ברגל', 'DVT'],
  },
  footFungus: {
    names: ['פטרייה בכף הרגל', 'Tinea pedis'],
    variants: ['פטרייה', 'פטריה', 'פטרת', 'פטרת כף הרגל'],
  },
  epididymitis: {
    names: ['דלקת יותרת האשך', 'Epididymitis'],
    variants: ['דלקת באשך', 'דלקת אשכים', 'אפידידימיטיס'],
  },
  inguinalHernia: {
    names: ['בקע מפשעתי', 'Inguinal hernia'],
    variants: ['בקע', 'הרניה', 'קילה', 'בקע במפשעה', 'hernia'],
  },
  otitis: {
    names: ['דלקת אוזניים', 'דלקת אוזן', 'Otitis'],
    variants: ['דלקת באוזן', 'דלקת באוזניים', 'דלקת אוזן תיכונה', 'דלקת אוזן חיצונית', 'דלקת באוזן התיכונה', 'אוטיטיס', 'otitis media'],
  },
  earWax: {
    names: ['פקק שעווה באוזן', 'Impacted earwax'],
    variants: ['פקק שעווה', 'שעווה באוזן', 'אוזן סתומה משעווה', 'earwax'],
  },
  eardrumInjury: {
    names: ['קרע בעור התוף', 'Eardrum perforation'],
    variants: ['חור בעור התוף', 'נקב בעור התוף', 'פגיעה בעור התוף', 'ברוטראומה'],
  },
  dentalAbscess: {
    names: ['מורסה בשן', 'זיהום בשן', 'Dental abscess'],
    variants: ['אבצס בשן', 'דלקת בשן', 'דלקת חניכיים', 'עששת'],
  },
  conjunctivitis: {
    names: ['דלקת עיניים', 'דלקת הלחמית', 'Conjunctivitis'],
    variants: ['דלקת בעין', 'דלקת עין', 'דלקת בעיניים', 'דלקת לחמית', 'דלקת בלחמית', 'קונגונקטיביטיס', 'זיהום בעין', 'זיהום בעיניים'],
  },
  eyeForeignBody: {
    names: ['גוף זר בעין', 'Foreign body in the eye'],
    variants: ['חול בעין', 'לכלוך בעין', 'קוץ בעין'],
  },
  allergicEyes: {
    names: ['אלרגיה בעיניים', 'Allergic conjunctivitis'],
    variants: ['אלרגיה בעין', 'גירוי אלרגי בעיניים'],
  },
  cornealAbrasion: {
    names: ['שריטה בקרנית', 'Corneal abrasion'],
    variants: ['פגיעה בקרנית', 'שפשוף בקרנית', 'שריטה בעין'],
  },
  chemicalEyeInjury: {
    names: ['פגיעה כימית בעין', 'כוויה כימית בעין', 'Chemical eye injury'],
    variants: ['כווייה כימית בעין', 'חומר כימי בעין', 'כוויה בעין', 'כווייה בעין', 'פגיעה בעין מחומר כימי'],
  },
  vaginalYeast: {
    names: ['פטרייה בנרתיק', 'דלקת בנרתיק', 'Vaginitis'],
    variants: ['פטריה בנרתיק', 'פטרת בנרתיק', 'זיהום בנרתיק', 'קנדידה', 'וגיניטיס', 'candida'],
  },
  sexuallyTransmitted: {
    names: ['מחלת מין', 'Sexually transmitted infection'],
    variants: ['מחלות מין', 'מחלה שמועברת במין', 'מחלה המועברת במגע מיני', 'כלמידיה', 'זיבה', 'STI', 'STD', 'chlamydia', 'gonorrhea'],
  },
  concussion: {
    names: ['זעזוע מוח', 'חבלת ראש', 'Concussion'],
    variants: ['זעזוע', 'חבלה בראש', 'פגיעת ראש', 'פגיעה בראש', 'head injury'],
  },
  intracranialBleeding: {
    names: ['דימום מוחי', 'דימום תוך גולגולתי', 'Intracranial bleeding'],
    variants: ['דימום במוח', 'דימום בראש', 'המטומה במוח', 'דימום סאבדורלי', 'דימום אפידורלי'],
  },
  skullFracture: {
    names: ['שבר בגולגולת', 'Skull fracture'],
    variants: ['שבר גולגולת', 'סדק בגולגולת'],
  },
  eczema: {
    names: ['אקזמה', 'Eczema'],
    variants: ['דרמטיטיס אטופית', 'עור אטופי'],
  },
  ingrownNail: {
    names: ['ציפורן חודרנית', 'Ingrown toenail'],
    variants: ['ציפורן חודרת', 'ציפורן חודרנית בבוהן', 'ingrown nail'],
  },
  paronychia: {
    names: ['זיהום סביב הציפורן', 'Paronychia'],
    variants: ['דלקת סביב הציפורן', 'מורסה ליד הציפורן', 'פרוניכיה'],
  },
  nailBruise: {
    names: ['שטף דם מתחת לציפורן', 'Subungual hematoma'],
    variants: ['דם מתחת לציפורן', 'מכה בציפורן'],
  },
  nailFungus: {
    names: ['פטרייה בציפורן', 'Onychomycosis'],
    variants: ['פטריה בציפורן', 'פטרת ציפורניים', 'פטרת הציפורן'],
  },
  impetigo: {
    names: ['אימפטיגו', 'סעפת', 'Impetigo'],
    variants: ['אימפטגו', 'אימפטיגו בידיים'],
  },
  herpes: {
    names: ['הרפס', 'Herpes'],
    variants: ['הרפס בשפתיים', 'שלבקת', 'cold sore'],
  },
  burn: {
    names: ['כוויה', 'כווייה', 'כוויה מדרגה שנייה', 'Burn'],
    variants: ['כוויה ביד', 'כוויה מדרגה 2', 'כוויה דרגה 2', 'כוויית מים רותחים', 'כוויה ממים רותחים', 'scald'],
  },
  frictionBlister: {
    names: ['שלפוחית מחיכוך', 'Friction blister'],
    variants: ['שלפוחית חיכוך', 'יבלת מחיכוך'],
  },
  insectBite: {
    names: ['עקיצת חרק', 'עקיצות חרקים', 'Insect bite'],
    variants: ['עקיצה', 'עקיצות', 'עקיצת יתוש', 'עקיצות יתושים', 'עקיצות פשפשים', 'תגובה לעקיצה', 'bug bites'],
  },
  scabies: {
    names: ['גרדת', 'סקביאס', 'Scabies'],
    variants: ['קרדית הגרדת'],
  },
  seasonalAllergy: {
    names: ['אלרגיה עונתית', 'קדחת השחת', 'Hay fever'],
    variants: ['אלרגיה לאבק', 'אלרגיה לאבקת פרחים', 'אלרגיה'],
  },
  sinusitis: {
    names: ['סינוסיטיס', 'דלקת בסינוסים', 'Sinusitis'],
    variants: ['דלקת סינוסים', 'סינוסים'],
  },
  toothAvulsion: {
    names: ['שן שיצאה ממקומה', 'חבלה דנטלית', 'Tooth avulsion'],
    variants: ['טראומה דנטלית', 'טראומה בשיניים', 'שן עקורה', 'שן שנעקרה', 'שן שנפלה', 'שן שיצאה', 'חבלה בשן', 'חבלה בשיניים', 'פגיעה בשן', 'אבולסיה'],
  },
  toothFracture: {
    names: ['שבר בשן', 'Tooth fracture'],
    variants: ['שן שבורה', 'סדק בשן'],
  },
  looseTooth: {
    names: ['שן מתנדנדת', 'Tooth luxation'],
    variants: ['שן רופפת', 'שן מתנועעת'],
  },
  jawFracture: {
    names: ['שבר בלסת', 'Jaw fracture'],
    variants: ['שבר לסת', 'לסת שבורה'],
  },
  kneeLigamentInjury: {
    names: ['קרע ברצועה בברך', 'פגיעה ברצועות הברך', 'Knee ligament injury'],
    variants: ['קרע ברצועה', 'קרע ברצועה הצולבת', 'קרע ברצועות הברך', 'רצועה קרועה', 'רצועה צולבת', 'נקע בברך', 'פגיעה ברצועה', 'ACL'],
  },
  meniscusTear: {
    names: ['קרע במניסקוס', 'Meniscus tear'],
    variants: ['פגיעה במניסקוס', 'מניסקוס'],
  },
  kneeFracture: {
    names: ['שבר בברך', 'Knee fracture'],
    variants: ['שבר בפיקה', 'שבר בפיקת הברך'],
  },
  patellaDislocation: {
    names: ['פריקת פיקה', 'Patellar dislocation'],
    variants: ['פריקה של הפיקה', 'פריקת פיקת הברך', 'פריקה בברך', 'פיקה שיצאה מהמקום'],
  },
  muscleSoreness: {
    names: ['כאבי שרירים אחרי מאמץ', 'כאב שרירים מאוחר', 'Muscle soreness'],
    variants: ['כאבי שרירים', 'כאב שרירים', 'כאב שרירי', 'שרירים תפוסים', 'עומס על השרירים', 'DOMS'],
  },
  muscleTear: {
    names: ['קרע בשריר', 'Muscle tear'],
    variants: ['קרע שריר', 'שריר קרוע', 'מתיחת שריר'],
  },
  stressFracture: {
    names: ['שבר מאמץ', 'Stress fracture'],
    variants: ['שברי מאמץ', 'שבר הליכה', 'סדק בעצם', 'שבר עומס'],
  },
  rhabdomyolysis: {
    names: ['תמס שריר', 'פירוק שריר', 'רבדומיוליזיס', 'Rhabdomyolysis'],
    variants: ['תמס שרירים', 'פירוק שרירים', 'התפרקות שריר', 'התפרקות שרירים', 'רבדומיוליזה', 'רבדו', 'rhabdo'],
  },
  superficialWound: {
    names: ['חתך שטחי', 'פצע שטחי', 'Superficial wound'],
    variants: ['חתך', 'חתך ביד', 'פצע חתך', 'שפשוף', 'פציעה שטחית'],
  },
  woundForeignBody: {
    names: ['גוף זר בפצע', 'Foreign body in a wound'],
    variants: ['גוף זר', 'לכלוך בפצע', 'שבב מתכת בפצע'],
  },
  nosebleed: {
    names: ['דימום מהאף', 'אפיסטקסיס', 'Epistaxis'],
    variants: ['דימום באף', 'דם מהאף', 'דימום אף', 'nosebleed'],
  },
  nasalFracture: {
    names: ['שבר באף', 'Nasal fracture'],
    variants: ['שבר בעצם האף', 'אף שבור'],
  },
  bleedingDisorder: {
    names: ['הפרעת קרישה', 'Bleeding disorder'],
    variants: ['בעיית קרישה', 'המופיליה', 'בעיה בקרישת הדם'],
  },
  mouthUlcers: {
    names: ['אפטות', 'Mouth ulcers'],
    variants: ['אפטה', 'אפטות בפה', 'כיב בפה'],
  },
  acuteDiarrhea: {
    names: ['שלשול קל', 'שלשול חריף', 'Acute diarrhea'],
    variants: ['שלשול', 'שלשולים', 'קלקול קיבה', 'diarrhea'],
  },
  lactoseIntolerance: {
    names: ['רגישות ללקטוז', 'Lactose intolerance'],
    variants: ['אי סבילות ללקטוז', 'רגישות לחלב'],
  },
  shinSplints: {
    names: ['שין ספלינט', 'דלקת בקרום עצם השוק', 'Shin splints'],
    variants: ['שינספלינט', 'כאב שוק ממאמץ', 'דלקת קרום העצם'],
  },
  postViralCough: {
    names: ['שיעול אחרי מחלה נגיפית', 'שיעול פוסט ויראלי', 'Post-viral cough'],
    variants: ['שיעול ממושך אחרי צינון', 'שיעול אחרי צינון', 'שיעול אחרי וירוס', 'פוסט ויראלי', 'post viral'],
  },
  peritonsillarAbscess: {
    names: ['מורסה ליד השקד', 'אבצס פריטונסילרי', 'Peritonsillar abscess'],
    variants: ['מורסה בגרון', 'מורסה בשקד', 'מורסה סביב השקד', 'אבצס בגרון', 'אבצס בשקד', 'quinsy', 'abscess'],
  },
  shoulderDislocation: {
    names: ['פריקת כתף', 'Shoulder dislocation'],
    variants: ['פריקה בכתף', 'פריקה של הכתף', 'כתף פרוקה', 'כתף שיצאה מהמקום'],
  },
  clavicleFracture: { names: ['שבר בבריח', 'Clavicle fracture'], variants: ['שבר בעצם הבריח', 'שבר בכתף', 'בריח שבור'] },
  shoulderStrain: {
    names: ['פגיעה בשרירי הכתף', 'Shoulder strain'],
    variants: ['מתיחת שריר בכתף', 'מתיחה בכתף', 'פגיעה בשרוול המסובב', 'rotator cuff'],
  },
  patellofemoralPain: {
    names: ['כאב סביב הפיקה', 'תסמונת פטלופמורלית', 'Patellofemoral pain syndrome'],
    variants: ['פטלופמורלי', 'פטלו פמורלי', 'תסמונת הפיקה', 'כאב בפיקה', 'כאב פיקה', 'ברך של רצים', 'runners knee'],
  },
  keratitis: {
    names: ['דלקת קרנית', 'קרטיטיס', 'Keratitis'],
    variants: ['דלקת בקרנית', 'דלקת של הקרנית', 'זיהום בקרנית', 'כיב בקרנית'],
  },
  noiseInjury: {
    names: ['נזק לשמיעה מרעש', 'טראומה אקוסטית', 'Acoustic trauma'],
    variants: ['פגיעה מרעש', 'נזק מרעש', 'נזקי רעש', 'פגיעת רעש', 'חבלה אקוסטית', 'פגיעה בשמיעה מרעש'],
  },
  caudaEquina: {
    names: ['תסמונת זנב הסוס', 'Cauda equina syndrome'],
    variants: ['זנב הסוס', 'זנב סוס', 'קאודה אקווינה', 'לחץ על עצבי הגב', 'cauda equina'],
  },
  myocarditis: { names: ['דלקת שריר הלב', 'מיוקרדיטיס', 'Myocarditis'], variants: ['דלקת בשריר הלב', 'דלקת בלב'] },
  celiac: { names: ['צליאק', 'Celiac disease'], variants: ['כרסת', 'רגישות לגלוטן', 'celiac'] },
} as const satisfies Record<string, MedicalTerm>;
