import { medicalTerms } from '@/data/medicalTerms';

import type { Problem } from './build';

/** A complaint with nothing behind it. DRAFT like all the others; see `problems.ts`. */
const ankleAgain: Problem = {
  id: 'ankleAgain',
  types: ['excuser', 'regular'],
  subject: 'limbs',
  difficulty: 'intermediate',
  openingComplaint: 'כואב לי ממש הקרסול. אני לא {מסוגל|מסוגלת} ללכת.',
  answers: {
    chiefComplaint: 'הקרסול. כאבים חזקים, אי אפשר ככה.',
    onset: 'מאתמול. או משלשום, לא {זוכר|זוכרת} בדיוק.',
    location: 'בקרסול ימין, בצד. רגע, לא, יותר מקדימה. בעצם בכל הקרסול.',
    character: 'כואב. פשוט כואב, קשה לי להסביר.',
    constancy: 'כל הזמן. חוץ מכשאני {נח|נחה}, או כשאני לא {חושב|חושבת} על זה.',
    severity: '10 מתוך 10. אולי 9.',
    aggravating: 'ריצות, מסעות ושמירות. ללכת לחדר אוכל זה בסדר.',
    touchPain: 'כן, שם! לא, קצת יותר למעלה. עכשיו דווקא פחות.',
    relieving: 'מנוחה. יום או שניים בבית תמיד עוזרים לי.',
    triggers: 'לא קרה משהו מיוחד. זה פשוט התחיל.',
    injury: 'לא נפלתי, לא עיקמתי את הרגל ולא קיבלתי מכה.',
    neurological: 'לא, אין נימול ואני {מזיז|מזיזה} את כל האצבעות.',
    swelling: 'נראה לי שזה היה נפוח אתמול. עכשיו כבר לא רואים.',
    deformity: 'לא, זה נראה רגיל.',
    weightBearing: 'קשה לי מאוד. טוב, לפה הגעתי ברגל.',
    movement: 'אפשר להזיז, זה פשוט לא נעים.',
    previousEpisodes: 'כן, זה קורה לי מדי פעם. בדרך כלל לפני מסעות.',
    physicalActivity: 'עוד לא. מחר יש מסע, ואין לי מושג איך עושים אותו ככה.',
    trainingLoad: 'השבוע היה דווקא רגוע. המסע רק מחר.',
    exemptions: 'קיוויתי לקבל היום גימלים, כי מחר יש מסע.',
    stress: 'קצת. המסע מחר מלחיץ אותי, ולא ישנתי טוב.',
    otherComplaints: 'לא, רק הקרסול. והמסע מחר.',
    firstAid: 'לא עשיתי כלום. חיכיתי להגיע לפה.',
  },
  visits: [
    {
      openingComplaint: 'שוב אני. עכשיו זה הקרסול השני.',
      answers: {
        chiefComplaint: 'הקרסול השני, השמאלי. הימני כבר הסתדר.',
        onset: 'ממש עכשיו, אחרי שיצאתי מפה.',
        location: 'בקרסול שמאל. בערך באותו מקום כמו בימין.',
        previousEpisodes: 'כן, הייתי פה מקודם עם הקרסול הימני.',
        swelling: 'לא, אבל אולי זה עוד יתנפח.',
      },
    },
    {
      openingComplaint: 'אני {יודע|יודעת}, שוב אני. הקרסול הימני חזר לכאוב.',
      answers: {
        chiefComplaint: 'הקרסול הימני, כמו בפעם הראשונה.',
        onset: 'לפני כמה דקות, בדרך לחדר.',
        previousEpisodes: 'כן, זו כבר הפעם השלישית שלי פה היום.',
        otherComplaints: 'האמת? קשה לי עם המסע מחר, ואני לא {יודע|יודעת} איך להגיד את זה למפקד.',
      },
    },
  ],
  progress: { worse: 'עדיין כואב. בערך אותו דבר.', better: 'טוב, אולי זה לא כזה נורא.' },
  vitalSigns: { heartRateBpm: 72 },
  examination: {
    'exam.general': 'במצב כללי טוב. {נכנס|נכנסה} בהליכה רגילה, ו{התחיל|התחילה} לצלוע רק ליד המיטה.',
    'exam.limbInjury': 'שני הקרסוליים נראים אותו דבר. ללא נפיחות, שטף דם, עיוות או רגישות על העצם. לחיצה על אותו מקום בזמן שיחה לא כואבת.',
    'exam.jointRange': 'טווח תנועה מלא בשני הקרסוליים, ללא הגבלה.',
    'exam.peripheralPulses': 'דפקים תקינים בשתי כפות הרגליים, מילוי קפילרי פחות משתי שניות.',
    'exam.limbStrength': 'כוח ותחושה תקינים ושווים בשתי הרגליים.',
  },
  diagnosis: {
    expectedDiagnosis: 'ללא ממצא: הבדיקה והמדדים תקינים',
    diagnosisTerm: medicalTerms.noFinding,
    partialDiagnoses: ['מתחזה', 'התחזות', 'מתרץ', 'תירוץ', 'משתמט', 'השתמטות', 'משקר', 'שקרן', 'כאב בקרסול', 'כאבים בקרסול'],
    differentialDiagnoses: [medicalTerms.sprain, medicalTerms.ankleFracture, medicalTerms.contusion],
  },
  redFlags: ['נפיחות, שטף דם או עיוות', 'רגישות על העצם', 'חוסר יכולת לדרוך', 'נימול או רגל קרה', 'סימני מצוקה נפשית'],
  treatments: {
    'treat.activity': ['appropriate', 'אין ממצא שמגביל, ולכן חוזרים לפעילות כרגיל ועוצרים אם מופיע כאב חדש.'],
    'treat.rehabSheet': ['appropriate', 'תרגילי חיזוק לקרסול הם מענה ענייני ולא מזיק לתלונה שחוזרת.'],
    'treat.restExemption': ['unnecessary', 'אין ממצא שמצדיק פטור. אם התלונה נמשכת, הרופא יחליט.'],
    'treat.shoeExemption': ['unnecessary', 'אין נפיחות או פצע בכף הרגל.'],
    'treat.immobilization': ['unnecessary', 'אין נפיחות, רגישות או חוסר יציבות, ולכן אין מה לקבע.'],
    'treat.analgesia': ['acceptable', 'אפשר להקל לפי הסמכות ואחרי בירור אלרגיות, אבל אין ממצא שמחייב טיפול.'],
  },
  dispositions: {
    'refer.none': ['appropriate', 'נבדק ונמצא תקין. מסבירים לחזור אם מופיעים נפיחות, קושי לדרוך או נימול.'],
    'refer.routine': ['appropriate', 'תלונה שחוזרת מצדיקה גם תור רגיל לרופא, בלי דחיפות.'],
    'refer.within24h': ['acceptable', 'בטוח, אבל אין ממצא שדורש רופא כבר היום.'],
    'refer.urgent': ['unnecessary', 'אין נפיחות, עיוות או פגיעה בתחושה ובדופק.'],
    'refer.immediate': ['unnecessary', 'אין סכנה.'],
  },
  scoring: {
    history: [
      [8, 'בירור חבלה או סיבוב של הרגל', ['injury', 'triggers']],
      [6, 'בירור מיקום מדויק של הכאב', ['location', 'touchPain']],
      [6, 'בירור היכולת לדרוך וללכת', ['weightBearing']],
      [5, 'בירור מקרים קודמים ומה קורה סביב התלונה', ['previousEpisodes', 'physicalActivity', 'trainingLoad', 'exemptions', 'stress']],
    ],
    vitals: [
      [8, 'מדידת דופק', ['vital.heartRate']],
      [7, 'מדידת חום', ['vital.temperature']],
    ],
    examination: [
      [9, 'בדיקת הקרסול: נפיחות, עיוות ורגישות', ['exam.limbInjury'], true],
      [6, 'טווח תנועה, דופק או תחושה ברגל', ['exam.jointRange', 'exam.peripheralPulses', 'exam.limbStrength']],
    ],
    management: [
      [10, 'חזרה לפעילות, או תרגילי חיזוק', ['treat.activity', 'treat.rehabSheet']],
      [15, 'שחרור עם הסבר מתי לחזור, או תור רגיל לרופא', ['refer.none', 'refer.routine']],
    ],
    partialReferral: { points: 8, actions: ['refer.within24h'] },
  },
  conditionChanges: [],
  learningPoints: [
    'אומרים ״ללא ממצא״ רק אחרי תשאול, מדדים ובדיקה מלאה. בלי בדיקה זה ניחוש.',
    'סיפור שמשתנה, עוצמה שלא מתאימה להליכה וממצאים תקינים מחלישים את החשד לפגיעה, אבל לא מוכיחים שהכאב לא קיים.',
    'רושמים מה נבדק ומה נמצא, ולא כותבים ״מתחזה״.',
    'תלונות חוזרות לפני משימה יכולות להסתיר פחד או מצוקה. שואלים על זה בפרטיות ומערבים רופא או קב״ן לפי הצורך.',
    'בודקים מחדש בכל ביקור. גם מי שהגיע קודם בלי כלום יכול להיפצע.',
  ],
};

export const nothingProblems: readonly Problem[] = [ankleAgain];
