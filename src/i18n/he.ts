/** All user-facing interface text. Add a sibling file per language later. */
export const he = {
  appName: 'סימולטור אנמנזה',
  tagline: 'תרגול תשאול, בדיקה וקבלת החלטות',
  comingSoon: 'בקרוב',
  back: 'חזרה',
  disclaimerTitle: 'ללימוד בלבד',
  disclaimer:
    'זהו סימולטור לימודי עם מטופלים בדיוניים. הוא אינו כלי לאבחון או לטיפול ואינו פרוטוקול רפואי רשמי.',
  menu: {
    start: 'בחירת מקרה',
    statistics: 'סטטיסטיקות',
    settings: 'הגדרות',
  },
  cases: {
    title: 'בחירת מקרה',
    age: (years: number) => `גיל ${years}`,
    open: (name: string) => `פתיחת המקרה של ${name}`,
  },
  difficulty: { beginner: 'מתחילים', intermediate: 'בינוני', advanced: 'מתקדם' },
  review: {
    draft: 'טיוטה – לא נבדק רפואית',
    reviewed: 'נבדק – ממתין לאישור',
    approved: 'אושר רפואית',
  },
  simulation: {
    notFound: 'המקרה לא נמצא',
    conversation: 'תשאול',
    vitals: 'מדדים',
    examination: 'בדיקה',
    diagnosis: 'אבחנה',
    inputPlaceholder: 'מה לשאול את המטופל?',
    send: 'שליחת השאלה',
    empty: 'אפשר להתחיל בהצגה עצמית ובשאלה פתוחה.',
    restart: 'התחלה מחדש',
    restartQuestion: 'למחוק את השיחה ולהתחיל מחדש?',
    confirm: 'כן, למחוק',
    cancel: 'ביטול',
    you: 'השאלה שלך',
    patient: 'המטופל',
  },
} as const;
