/**
 * Writes a Hebrew Word document with everything in the cases that a clinician
 * needs to review. All medical text is read from the source, never retyped.
 *
 *   node scripts/medical-review.js <output.docx>
 *
 * Needs the `docx` package, which is not a dependency of the app:
 * run `npm install --no-save docx` first if it is missing.
 */
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');
const d = require('docx');

// Loads the TypeScript sources directly, with the `@/` alias.
const src = path.join(__dirname, '../src');
const resolve = Module._resolveFilename;
Module._resolveFilename = (request, ...rest) => resolve(request.startsWith('@/') ? path.join(src, request.slice(2)) : request, ...rest);
require.extensions['.ts'] = (module, file) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText,
    file,
  );

const { vitals, vitalIds, examinationIds, examinations, doctorExaminations } = require('@/engine/clinicalActions');
const management = require('@/engine/managementActions');
const { detailOf, topicIds } = require('@/engine/topics');
const { assessTreatment, PENALTIES, VICTORY_SCORE } = require('@/engine/scoring');

// In the order in which the player meets them.
const caseFiles = ['abdominalPain01', 'shakiness01', 'armPain01', 'breathlessness01', 'chestPain01', 'weakness01', 'dizziness01', 'itching01'];
const found = fs.readdirSync(path.join(src, 'data/cases')).map((file) => path.basename(file, '.ts'));
if (found.length !== caseFiles.length || found.some((name) => !caseFiles.includes(name))) {
  throw new Error('Update `caseFiles`: the list of cases has changed.');
}
const { buildParadeCase } = require('@/data/parade/build');
const { problems } = require('@/data/parade/problems');
const { soldiers } = require('@/data/parade/soldiers');
const { triageScenarios } = require('@/data/triage');
const { complaintCards, painQuestions } = require('@/data/complaintCards');
const { medicines, supplies } = require('@/data/medicines');
const { outbreakSteps } = require('@/engine/parade');
// Soldiers change in every sick parade, so each problem is shown with one example.
const paradeCases = problems.map((problem, index) => {
  const suitable = soldiers.filter(({ sex, returns }) => !returns === !problem.visits && (!problem.sex || sex === problem.sex));
  const soldier = suitable[index % suitable.length];
  return buildParadeCase(`parade-${problem.id}-${soldiers.indexOf(soldier)}`, problem, soldier);
});
const cases = [...caseFiles.map((name) => require(`@/data/cases/${name}`)[name]), ...paradeCases];

const TOPICS = {
  greeting: 'ברכת שלום', name: 'שם', age: 'גיל', occupation: 'עיסוק', chiefComplaint: 'תלונה עיקרית', onset: 'מתי ואיך התחיל',
  location: 'מיקום', character: 'אופי הכאב או התחושה', radiation: 'הקרנה', severity: 'עוצמה', aggravating: 'מה מחמיר', touchPain: 'רגישות במגע',
  relieving: 'מה מקל', painkillers: 'משככי כאבים שנלקחו', triggers: 'מה גרם או קדם לזה', fever: 'חום והזעה', generalSymptoms: 'חולשה, סחרחורת, עילפון',
  nauseaVomiting: 'בחילה והקאה', bleeding: 'דימום', heartburn: 'צרבת', hydration: 'שתייה והתייבשות', appetite: 'תיאבון ואכילה', bowel: 'יציאות',
  bloating: 'נפיחות בבטן', urination: 'שתן', testicularSymptoms: 'כאב באשכים', chestBreathing: 'כאב בחזה וקוצר נשימה', cough: 'שיעול וצפצופים',
  throat: 'גרון ובליעה', eyes: 'עיניים וראייה', ears: 'אוזניים ושמיעה', nose: 'אף ונזלת', teeth: 'שיניים', discharge: 'הפרשות',
  vaccinations: 'חיסונים', otherComplaints: 'תלונות נוספות', medicalProfile: 'פרופיל ומגבלות רפואיות', neurological: 'תסמינים נוירולוגיים', neckStiffness: 'התקשות בעורף', progress: 'איך עכשיו', inhaler: 'שימוש במשאף', pregnancy: 'היריון ומחזור',
  injury: 'חבלה או פציעה', previousEpisodes: 'אירועים קודמים', exposure: 'מקרים דומים בסביבה', medicalHistory: 'מחלות רקע', medications: 'תרופות קבועות',
  allergies: 'אלרגיות', surgeries: 'ניתוחים ואשפוזים', familyHistory: 'מחלות במשפחה', diagnosisGuess: 'המטופל נשאל על אבחנה', substances: 'עישון, אלכוהול וסמים',
  nightSweats: 'הזעות לילה', weightLoss: 'ירידה במשקל', sphincters: 'שליטה על סוגרים', consciousness: 'איבוד הכרה וזיכרון', witness: 'עדים לאירוע',
  lightNoise: 'רגישות לאור ולרעש', contactLenses: 'עדשות מגע', foreignBody: 'גוף זר', wakes: 'כאב שמעיר משינה', swelling: 'נפיחות ושינוי צבע', deformity: 'שינוי צורה',
  weightBearing: 'דריכה והליכה', movement: 'הגבלה בתנועה', physiotherapy: 'פיזיותרפיה', satiety: 'שובע מוקדם', jaundice: 'צהבת וצואה בהירה', sputum: 'ליחה', loudNoise: 'חשיפה לרעש',
  neckGlands: 'נפיחות בצוואר', rashLook: 'מראה הפריחה', itch: 'גירוד', recentIllness: 'מחלה לאחרונה', palpitations: 'דפיקות לב', jointPain: 'כאבי מפרקים',
  fullName: 'שם מלא', personalNumber: 'מספר אישי', idNumber: 'תעודת זהות', constancy: 'קבוע או בא והולך',
  duringExertion: 'האם זה קורה במאמץ', atRest: 'האם זה קורה במנוחה', physicalActivity: 'פעילות גופנית לפני',
  trainingLoad: 'שינוי בעומס האימונים',
  measuredBefore: 'מדדים שנלקחו לפני ההגעה',
  examinedBefore: 'בדיקה קודמת אצל רופא או חובש',
  testsDone: 'בדיקות מעבדה או צילום',
  medicineBefore: 'טיפול תרופתי לפני ההגעה',
  whichMedicine: 'איזו תרופה נלקחה',
  firstAid: 'עזרה ראשונה לפני ההגעה',
  sleepHours: 'שעות שינה',
  stress: 'לחץ ומתח',
  heavyLifting: 'הרמה או סחיבה של משקל',
  newGear: 'נעליים וציוד',
  travel: 'נסיעות וטיסות',
  animals: 'מגע עם בעלי חיים',
  insectBite: 'עקיצות וקרציות',
  sunHeat: 'שהייה בשמש או בחום',
  inField: 'שהייה בשטח',
  suspiciousFood: 'אוכל מקולקל או חשוד',
  sharedItems: 'שיתוף ציוד אישי',
  exemptions: 'פטורים וימי מחלה',
  newProduct: 'סבון, קרם או מוצר חדש',
  chemicals: 'מגע עם חומר כימי',
  swimming: 'בריכה או ים',
  caffeine: 'קפה ומשקאות אנרגיה',
  dizzyStanding: 'סחרחורת בקימה',
  dominantHand: 'יד דומיננטית',
  injurySound: 'קול או תחושת קרע בפציעה',
};
const VERDICTS = { appropriate: 'מתאים', acceptable: 'סביר, בלי נקודות', unnecessary: 'מיותר', unsafe: 'מסוכן, טעות קריטית' };
const CATEGORIES = { history: 'תשאול', vitals: 'מדדים', examination: 'בדיקה', diagnosis: 'אבחנה', management: 'טיפול והפניה' };
const CONDITIONS = { stable: 'יציב', worse: 'החמרה', better: 'שיפור' };
const DIFFICULTIES = { beginner: 'מתחילים', intermediate: 'בינוני', advanced: 'מתקדם' };
const DIAGNOSIS_CRITERIA = {
  'diagnosis.correct': 'אבחנה נכונה', 'diagnosis.partial': 'אבחנה כללית מדי',
};
const missing = topicIds.filter((id) => !TOPICS[id]);
if (missing.length) throw new Error(`Missing topic labels: ${missing}`);

const labelOf = (id) =>
  (id === 'treat.analgesia' ? 'משכך כאבים כלשהו' : TOPICS[id]) ?? vitals[id]?.label ?? examinations[id]?.label ?? management.treatments[id] ?? management.dispositions[id] ?? DIAGNOSIS_CRITERIA[id] ??
  (() => { throw new Error(`No label for ${id}`); })();

const FONT = 'Arial';
const WIDTH = 9638;
const text = (value, options = {}) => new d.TextRun({ text: String(value), rightToLeft: true, ...options });
const p = (value, { run, ...options } = {}) =>
  new d.Paragraph({ bidirectional: true, spacing: { after: 100 }, ...options, children: Array.isArray(value) ? value : [text(value, run)] });
const h = (level, value, options) => p(value, { heading: d.HeadingLevel[`HEADING_${level}`], ...options });
const bullet = (value) => p(value, { numbering: { reference: 'bullets', level: 0 }, spacing: { after: 60 } });
const field = (label, value) => p([text(`${label}: `, { bold: true }), text(value)]);

const line = { style: d.BorderStyle.SINGLE, size: 4, color: 'B8C2D0' };
const borders = { top: line, bottom: line, left: line, right: line };
/** `widths` are parts of the page width. The last column is always empty, for corrections. */
function table(headers, widths, rows) {
  const total = widths.reduce((a, b) => a + b);
  const columns = widths.map((w) => Math.floor((w / total) * WIDTH));
  columns[0] += WIDTH - columns.reduce((a, b) => a + b);
  const row = (values, header) =>
    new d.TableRow({
      tableHeader: header,
      cantSplit: true,
      children: columns.map((width, i) => {
        const value = values[i] ?? '';
        const unsafe = value === VERDICTS.unsafe;
        return new d.TableCell({
          width: { size: width, type: d.WidthType.DXA },
          borders,
          margins: { top: 60, bottom: 60, left: 100, right: 100 },
          shading: header || unsafe ? { type: d.ShadingType.CLEAR, fill: header ? 'DCE6F2' : 'FBE3E3', color: 'auto' } : undefined,
          children: [p(value, { spacing: { after: 0 }, run: { size: 20, bold: header || i === 0 } })],
        });
      }),
    });
  return new d.Table({
    visuallyRightToLeft: true,
    width: { size: WIDTH, type: d.WidthType.DXA },
    columnWidths: columns,
    rows: [row([...headers, 'תיקון או הערה'], true), ...rows.map((values) => row(values, false))],
  });
}

function caseSection({ public: patient, hidden }, index) {
  const change = ({ afterMinutes, after, preventedBy, condition, description, vitalSigns, examination }) => {
    const when = after ? `${afterMinutes} דק׳ אחרי: ${labelOf(after)}` : `${afterMinutes} דק׳ מתחילת המקרה`;
    const signs = { ...hidden.vitalSigns, ...vitalSigns };
    const changed = vitalIds
      .filter((id) => vitals[id].format(signs) !== vitals[id].format(hidden.vitalSigns))
      .map((id) => `${vitals[id].label} ${vitals[id].format(signs)}`);
    const findings = Object.entries(examination ?? {}).map(([id, finding]) => `${labelOf(id)}: ${finding}`);
    return [
      preventedBy ? `${when}, אלא אם ניתן: ${preventedBy.map(labelOf).join(' / ')}` : when,
      CONDITIONS[condition],
      [description, changed.length && `מדדים: ${changed.join(', ')}.`, ...findings].filter(Boolean).join(' '),
    ];
  };
  const list = (values) => (values.length ? values.join(', ') : 'אין');
  const assessments = (labels, data) => Object.keys(labels).map((id) => [labels[id], VERDICTS[data[id].verdict], data[id].rationale]);
  const answersAfter = Object.entries(hidden.answersAfterVitals).map(([topic, { after, text: answer }]) => [
    `${TOPICS[topic]} (אחרי מדידת ${vitals[after].label})`,
    answer.replace('{value}', vitals[after].format(hidden.vitalSigns)),
  ]);
  return [
    h(1, `מקרה ${index + 1}: ${patient.patientName}, ${hidden.expectedDiagnosis}`, { pageBreakBefore: true }),
    field('פרטים', `${patient.sex === 'male' ? 'זכר' : 'נקבה'}, גיל ${patient.age}. רמת קושי: ${DIFFICULTIES[patient.difficulty]}. מזהה: ${patient.id}`),
    field('תלונה בפתיחה', patient.openingComplaint),
    ...(hidden.medicalProfile ? [field('פרופיל רפואי לפני הביקור', [hidden.medicalProfile.value, ...hidden.medicalProfile.reasons].join(', '))] : []),
    field('מחלות רקע', list(hidden.medicalHistory)),
    field('תרופות', list(hidden.medications)),
    field('אלרגיות', list(hidden.allergies)),
    field('ניתוחים', list(hidden.previousSurgeries)),
    field('חבלות רלוונטיות', list(hidden.relevantInjuries)),
    h(2, 'אבחנה'),
    table(['נושא', 'תוכן'], [2, 5, 3], [
      ['אבחנה מצופה', hidden.expectedDiagnosis],
      ['שמות שמתקבלים', [...hidden.diagnosisTerm.names, ...hidden.diagnosisTerm.variants].join(', ')],
      ['נכון אבל כללי מדי', hidden.partialDiagnoses.join(', ')],
      ['אבחנות מבדלות', hidden.differentialDiagnoses.map(({ names }) => names[0]).join(', ')],
      ['דגלים אדומים', hidden.redFlags.join('; ')],
    ]),
    h(2, 'מדדים בהגעה'),
    table(['מדד', 'ערך', 'יחידה'], [2, 2, 3, 3], vitalIds.map((id) => [vitals[id].label, vitals[id].format(hidden.vitalSigns), vitals[id].unit])),
    h(2, 'שינויים במצב לאורך הזמן'),
    table(['מתי', 'שינוי', 'מה קורה'], [3, 1.3, 5, 2.5], hidden.conditionChanges.map(change)),
    h(2, 'ממצאי הבדיקה הגופנית'),
    table(['בדיקה', 'ממצא'], [2.4, 5, 2.6], [
      ...examinationIds.map((id) => [examinations[id].label, hidden.examination[id]]),
      ...Object.entries(hidden.doctorFindings).map(([id, finding]) => [`${doctorExaminations[id]} (רופא)`, finding]),
    ]),
    h(2, 'טיפולים'),
    table(['טיפול', 'הערכה', 'הסבר לשחקן'], [2.6, 1.7, 4, 2.4], assessments(management.treatments, Object.fromEntries(management.treatmentIds.map((id) => [id, assessTreatment(hidden, id)])))),
    h(2, 'הפניה'),
    table(['הפניה', 'הערכה', 'הסבר לשחקן'], [2.6, 1.7, 4, 2.4], assessments(management.dispositions, hidden.dispositions)),
    h(2, 'ניקוד'),
    table(['קריטריון', 'תחום', 'נקודות', 'מה מזכה בנקודות'], [3, 1.4, 1.1, 3.4, 2.2], hidden.scoring.map(({ description, category, points, satisfiedByAny, partial, critical }) => [
      critical ? `${description} (קריטי)` : description,
      CATEGORIES[category],
      points,
      satisfiedByAny.map(labelOf).join(' / ') + (partial ? `. חלקי, ${partial.points} נק׳: ${partial.satisfiedByAny.map(labelOf).join(' / ')}` : ''),
    ])),
    h(2, 'נקודות ללמידה'),
    ...hidden.learningPoints.map(bullet),
    h(2, 'תשובות בתשאול'),
    table(['נושא', 'תשובה'], [2.2, 5.3, 2.5], [
      ...topicIds.map((id) => [TOPICS[id], hidden.answers[id] ?? detailOf(id)?.usual]),
      ['איך עכשיו, אחרי החמרה', hidden.progressAnswers.worse],
      ['איך עכשיו, אחרי שיפור', hidden.progressAnswers.better],
      ...answersAfter,
    ]),
    h(2, 'סיכום הבדיקה של המקרה'),
    p('☐ מאושר כמו שהוא     ☐ מאושר אחרי התיקונים שסומנו     ☐ דורש שינוי מהותי'),
    p('שם ותפקיד: ______________________     תאריך: ______________', { spacing: { before: 160, after: 100 } }),
  ];
}

const restricted = Object.keys(management.treatments)
  .map((id) => [id, management.trainingLevelIds.filter((level) => management.isWithinScope(id, level))])
  .filter(([, levels]) => levels.length < management.trainingLevelIds.length);

const intro = [
  p('סימולטור אנמנזה: מסמך לביקורת רפואית', { heading: d.HeadingLevel.TITLE }),
  p('טיוטה שלא נבדקה רפואית. מיועד ללימוד בלבד, ואינו פרוטוקול או הנחיה לטיפול.', {
    shading: { type: d.ShadingType.CLEAR, fill: 'FFF1CC', color: 'auto' },
    spacing: { before: 60, after: 200 },
    run: { bold: true },
  }),
  p(`המסמך מרכז את כל התוכן הרפואי של ${cases.length} המקרים במשחק. כל המטופלים בדויים. התוכן נוצר בעזרת בינה מלאכותית, ולכן נדרשת בדיקה של איש או אשת מקצוע לפני שלומדים ממנו.`),
  p(`${paradeCases.length} המקרים האחרונים מופיעים ב״מסדר חולים״ וב״בעיות נפוצות״. השם, הגיל והמין של החייל מתחלפים בכל פעם, והתוכן הרפואי נשאר זהה.`),
  h(2, 'איך בודקים'),
  bullet('בכל טבלה יש עמודה ריקה לתיקון או להערה. אפשר להקליד בה או לכתוב ביד אחרי הדפסה.'),
  bullet('שורה בלי הערה נחשבת תקינה.'),
  bullet('בסוף כל מקרה מסמנים אם הוא מאושר, וכותבים שם ותאריך.'),
  bullet('אם הזמן קצר, מומלץ להתחיל באבחנה, בטיפולים, בהפניה ובניקוד. טעות שם משפיעה יותר מכול.'),
  h(2, 'מה חשוב במיוחד לבדוק'),
  bullet('האם המדדים והממצאים מתאימים לאבחנה, גם אחרי החמרה או שיפור.'),
  bullet('האם יש טיפול שסומן מתאים ועלול להזיק, או סומן מסוכן ובעצם מקובל.'),
  bullet('האם הדחיפות של ההפניה נכונה.'),
  bullet('האם חסר דגל אדום או שאלה חשובה.'),
  bullet('בתרגול ״דחוף או לא?״: האם הדחיפות של כל מצב נכונה.'),
  h(2, 'כללים שמשותפים לכל המקרים'),
  table(['כלל', 'ערך'], [4, 4, 3], [
    ['ציון מרבי', 'תשאול 25, מדדים 15, בדיקה 15, אבחנה 20, טיפול והפניה 25'],
    ['ניצחון', `אבחנה נכונה, ציון ${VICTORY_SCORE} ומעלה, בלי טעות קריטית`],
    ['אבחנה שגויה', `${PENALTIES.wrongDiagnosis} נקודות פחות`],
    ['טיפול מיותר', `${PENALTIES.unnecessary} נקודות פחות`],
    ['טיפול מחוץ לסמכות', `${PENALTIES.outOfScope} נקודות פחות`],
    ['טיפול מסוכן', `${PENALTIES.unsafe} נקודות פחות וטעות קריטית`],
    ['החמרה שאפשר היה למנוע', `${PENALTIES.preventableDeterioration} נקודות פחות`],
    ['רמז', `${PENALTIES.hint} נקודות פחות`],
    ...restricted.map(([id, levels]) => [
      `סמכות: ${management.treatments[id]}`,
      `${levels.map((level) => management.trainingLevels[level]).join(', ')}. ${management.trainingLevels.basicMedic}: רק אחרי התייעצות עם רופא, אח או פרמדיק`,
    ]),
    ['סמכות: שאר הטיפולים', 'פתוחים לכל הרמות במשחק. נדרשת בדיקה מול הכללים בפועל.'],
  ]),
  h(2, 'המקרים', { pageBreakBefore: true }),
  table(['מספר', 'מטופל', 'אבחנה מצופה'], [1, 2, 4, 3], cases.map(({ public: patient, hidden }, i) => [i + 1, `${patient.patientName}, ${patient.age}`, hidden.expectedDiagnosis])),
];

const URGENCY = { now: 'דחוף, עכשיו', day: 'רופא תוך יממה', home: 'טיפול קל ושחרור' };
const extras = [
  h(1, 'ניסוחים נוספים להתפרצות', { pageBreakBefore: true }),
  p('כשכמה חיילים חולים באותה מחלה, כל אחד מתאר אותה אחרת. שאר המקרה זהה.'),
  table(['בעיה', 'תלונה בפתיחה', 'תשובות'], [2, 3, 5, 2], problems.flatMap(({ variants = [], diagnosis }) =>
    variants.map(({ openingComplaint, answers }) => [
      diagnosis.expectedDiagnosis, openingComplaint, Object.entries(answers).map(([topic, answer]) => `${TOPICS[topic]}: ${answer}`).join(' | '),
    ]))),
  h(2, 'צעדים ראשונים בהתפרצות'),
  table(['צעד', 'הערכה'], [6, 2, 3], Object.values(outbreakSteps).map(({ label, right }) => [label, right ? 'מתאים' : 'לא מתאים'])),
  h(1, 'תרגול: דחוף או לא?', { pageBreakBefore: true }),
  table(['מצב', 'תשובה', 'הסבר לשחקן'], [4, 2, 4, 2], triageScenarios.map(({ text: situation, answer, alsoFine, why }) => [
    situation, alsoFine ? `${URGENCY[answer]}. מתקבל גם: ${URGENCY[alsoFine]}` : URGENCY[answer], why,
  ])),
  h(1, 'כרטיסיות לימוד', { pageBreakBefore: true }),
  ...complaintCards.flatMap((card) => [
    h(2, card.title),
    table(['נושא', 'תוכן'], [2, 6, 3], [
      ['מדדים', card.vitals.map(labelOf).join(', ')],
      ['שאלות', [...(card.pain ? painQuestions : []), ...card.questions].map(({ text: question }) => question).join(' ')],
      ['דגלים אדומים', card.redFlags.join('; ')],
      ['אבחנות נפוצות', card.common.join(', ')],
      ['אבחנות מסוכנות', card.dangerous.join(', ')],
      ['טיפול של חובש', card.care.map(labelOf).join(', ')],
      ...(card.note ? [['חשוב לדעת', card.note]] : []),
    ]),
  ]),
  h(1, 'שולחן התרופות', { pageBreakBefore: true }),
  table(['פריט', 'למה זה מיועד', 'לפני שנותנים'], [2.4, 3, 4, 2.4], [
    ...Object.entries(medicines).map(([id, { use, check }]) => [labelOf(id), use, check]),
    ...supplies.map(({ name, use, check }) => [name, use, check]),
  ]),
];

const heading = (size, before, after) => ({
  run: { font: FONT, size, bold: true, color: '1F3A5F' },
  paragraph: { spacing: { before, after }, keepNext: true },
});
const page = (children) => new d.Paragraph({ bidirectional: true, alignment: d.AlignmentType.CENTER, children });
const document = new d.Document({
  title: 'סימולטור אנמנזה: מסמך לביקורת רפואית',
  styles: { default: { document: { run: { font: FONT, size: 22 } }, title: heading(40, 0, 160), heading1: heading(32, 0, 160), heading2: heading(26, 280, 120) } },
  numbering: {
    config: [{
      reference: 'bullets',
      levels: [{ level: 0, format: d.LevelFormat.BULLET, text: '•', alignment: d.AlignmentType.START, style: { paragraph: { indent: { start: 480, hanging: 280 } } } }],
    }],
  },
  sections: [{
    properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: {
      default: new d.Footer({
        children: [page([
          text('טיוטה לא מאושרת, ללימוד בלבד. עמוד ', { size: 18, color: '5A6675' }),
          new d.TextRun({ rightToLeft: true, size: 18, color: '5A6675', children: [d.PageNumber.CURRENT] }),
        ])],
      }),
    },
    children: [...intro, ...cases.flatMap(caseSection), ...extras],
  }],
});

const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/medical-review.js <output.docx>');
d.Packer.toBuffer(document).then((buffer) => fs.writeFileSync(output, buffer));
