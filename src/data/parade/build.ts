import { profileOf, type BackgroundId, type MedicalProfile } from '@/data/medicalProfiles';
import { usualAdvice } from '@/data/usualAdvice';
import type { ExaminationId } from '@/engine/clinicalActions';
import type { DispositionId, PainReliefId, TreatmentClass, TreatmentId } from '@/engine/managementActions';
import { isInParade, parseSoldierId } from '@/engine/parade';
import type { BaseTopicId, TopicId } from '@/engine/topics';
import type { ActionAssessment, HiddenProfile, MedicalCase, PublicCase, ScoringCriterion, VitalSigns } from '@/types/medicalCase';

import { patientTypes, type PatientType, type PatientTypeId } from './patientTypes';
import type { Soldier } from './soldiers';

/**
 * Builds a full case from what is special about one problem. Everything else
 * is a healthy young soldier. DRAFT: none of this was medically reviewed.
 *
 * Every text may contain `{name}`, `{age}`, `{role}`, and `{male|female}` wordings.
 */
type Verdict = ActionAssessment['verdict'];
type Assessment = readonly [Verdict, string];
/** Points, description, and the actions that earn them. A final `true` marks a critical item. */
type Item = readonly [points: number, description: string, actions: readonly string[], critical?: true];

export interface Problem {
  id: string;
  sex?: PublicCase['sex'];
  subject: PublicCase['subject'];
  difficulty: PublicCase['difficulty'];
  openingComplaint: string;
  answers: Partial<Record<TopicId, string>> & Record<'chiefComplaint' | 'onset' | 'location' | 'character' | 'constancy' | 'duringExertion' | 'atRest', string>;
  /** Marks a problem with nothing behind it. Only soldiers of these types come with it. */
  types?: readonly PatientTypeId[];
  /** The second visit of the same soldier with the same problem, and the next ones. */
  visits?: readonly { openingComplaint: string; answers: Partial<Record<TopicId, string>> }[];
  /**
   * Marks a problem that spreads. Other wordings of the same problem, so several
   * soldiers of one outbreak do not sound the same.
   */
  variants?: readonly { openingComplaint: string; answers: Partial<Record<TopicId, string>> }[];
  progress: HiddenProfile['progressAnswers'];
  vitalSigns: Partial<VitalSigns>;
  examination: Partial<Record<ExaminationId, string>>;
  /** Known before the visit, where the soldier's story already tells of it. */
  background?: BackgroundId;
  /** What only the doctor checks, where it says something about this problem. */
  doctorFindings?: HiddenProfile['doctorFindings'];
  diagnosis: Pick<HiddenProfile, 'expectedDiagnosis' | 'diagnosisTerm' | 'partialDiagnoses' | 'differentialDiagnoses'>;
  redFlags: string[];
  treatments: Partial<Record<TreatmentId | TreatmentClass, Assessment>>;
  dispositions: Record<DispositionId, Assessment>;
  scoring: Record<'history' | 'vitals' | 'examination' | 'management', readonly Item[]> & {
    /** Referral that earns some of the points of the last management item. */
    partialReferral?: { points: number; actions: readonly DispositionId[] };
  };
  conditionChanges: HiddenProfile['conditionChanges'];
  learningPoints: string[];
}

const healthyAnswers: Omit<Record<BaseTopicId | 'fullName', string>, 'medicalProfile' | 'chiefComplaint' | 'onset' | 'location' | 'character'> = {
  greeting: 'שלום.',
  name: 'קוראים לי {name}.',
  fullName: 'קוראים לי {name} {surname}.',
  age: 'אני {בן|בת} {age}.',
  occupation: 'אני {role} בצבא.',
  radiation: 'לא, זה לא עובר למקום אחר.',
  severity: 'בערך 4 מתוך 10.',
  aggravating: 'לא שמתי לב למשהו שמחמיר.',
  touchPain: 'לא, זה לא כואב במגע.',
  relieving: 'מנוחה קצת עוזרת.',
  painkillers: 'לא, לא לקחתי שום דבר.',
  triggers: 'לא שמתי לב למשהו מיוחד.',
  fever: 'לא, לא היה לי חום.',
  generalSymptoms: 'לא, חוץ מזה אני {מרגיש|מרגישה} בסדר.',
  nauseaVomiting: 'לא, אין בחילה ולא הקאתי.',
  bleeding: 'לא, לא ראיתי דם.',
  heartburn: 'לא.',
  hydration: 'שתיתי כרגיל היום.',
  appetite: 'אכלתי כרגיל.',
  bowel: 'הכול רגיל.',
  bloating: 'לא.',
  urination: 'הכול רגיל.',
  testicularSymptoms: '{לא, אין לי שם כאב|זה לא רלוונטי אצלי}.',
  pregnancy: '{זה לא רלוונטי אצלי|לא, אני לא בהיריון. המחזור סדיר}.',
  chestBreathing: 'לא, אני {נושם|נושמת} רגיל ואין כאב בחזה.',
  cough: 'לא, אני לא {משתעל|משתעלת}.',
  throat: 'לא, הגרון בסדר.',
  neurological: 'לא, אין נימול ואין חולשה.',
  neckStiffness: 'לא, הצוואר זז רגיל.',
  inhaler: 'לא, אין לי משאף.',
  eyes: 'לא, העיניים בסדר ואני רואה כרגיל.',
  ears: 'לא, האוזניים בסדר ואני {שומע|שומעת} כרגיל.',
  nose: 'לא, האף בסדר.',
  teeth: 'לא, אין כאבי שיניים.',
  discharge: 'לא, אין שום הפרשה.',
  vaccinations: 'כן, קיבלתי את כל החיסונים בגיוס.',
  otherComplaints: 'לא, זה מה שמפריע לי.',
  progress: 'אותו דבר כמו קודם.',
  injury: 'לא, לא נפלתי ולא קיבלתי מכה.',
  previousEpisodes: 'לא, אף פעם לא היה לי כזה דבר.',
  exposure: 'לא, אף אחד סביבי לא מרגיש ככה.',
  medicalHistory: 'אני {בריא|בריאה}, אין לי מחלות.',
  medications: 'אני לא {לוקח|לוקחת} תרופות קבועות.',
  allergies: 'לא, אין לי אלרגיות שאני {יודע|יודעת} עליהן.',
  surgeries: 'לא עברתי ניתוחים.',
  familyHistory: 'אין משהו מיוחד במשפחה.',
  diagnosisGuess: 'אני לא {יודע|יודעת}, בשביל זה באתי לבדיקה.',
  substances: 'אני לא {מעשן|מעשנת} ולא שותה אלכוהול בצבא.',
};

const healthyVitals: VitalSigns = {
  heartRateBpm: 74,
  systolicMmHg: 118,
  diastolicMmHg: 74,
  oxygenSaturationPercent: 99,
  respiratoryRatePerMinute: 14,
  temperatureCelsius: 36.7,
  bloodGlucoseMgDl: 92,
};

const healthyExamination: Record<ExaminationId, string> = {
  'exam.general': 'במצב כללי טוב, {הולך|הולכת} ללא קושי.',
  'exam.consciousness': '{ער ומתמצא|ערה ומתמצאת}, {משתף|משתפת} פעולה.',
  'exam.skin': 'גוון תקין, ללא פריחה.',
  'exam.throat': 'לוע תקין, ריריות לחות.',
  'exam.abdomenInspection': 'בטן לא תפוחה, ללא צלקות.',
  'exam.eyes': 'לובן העין תקין, ללא אודם או הפרשה. הראייה שווה בשתי העיניים.',
  'exam.ears': 'אוזניים תקינות מבחוץ, ללא הפרשה.',
  'exam.urineDipstick': 'ללא ממצא במקלון: אין דם, אין סימני זיהום ואין סוכר.',
  'exam.peripheralPulses': 'דפקים נימושים וסדירים, מילוי קפילרי פחות משתי שניות.',
  'exam.pupils': 'אישונים שווים ומגיבים לאור.',
  'exam.faceAndSpeech': 'פנים סימטריות, דיבור ברור.',
  'exam.limbStrength': 'כוח ותחושה תקינים בכל הגפיים.',
  'exam.neckStiffness': 'ללא קשיון עורף.',
  'exam.spine': 'הגב ישר, ללא נפיחות או סימן חבלה.',
  'exam.limbInjury': 'ללא נפיחות, עיוות או רגישות.',
  'exam.jointRange': 'טווחי תנועה מלאים.',
};

const usualTreatments: Record<Exclude<TreatmentId, PainReliefId | keyof typeof usualAdvice> | TreatmentClass, Assessment> = {
  'treat.nilByMouth': ['unnecessary', 'אין חשד למצב שדורש ניתוח או הרדמה.'],
  'treat.rest': ['acceptable', 'לא מזיק, אבל לא מחליף את הטיפול העיקרי.'],
  'treat.monitoring': ['acceptable', 'סביר. המדדים יציבים, ומספיקה מדידה חוזרת אם משהו משתנה.'],
  'treat.analgesia': ['acceptable', 'אפשר להקל לפי הסמכות ואחרי בירור אלרגיות.'],
  'treat.intravenousAccess': ['unnecessary', 'המצב יציב ואפשר לשתות.'],
  'treat.oxygen': ['unnecessary', 'הסטורציה תקינה.'],
  'treat.inhaler': ['unnecessary', 'אין צפצופים ואין היצרות של הסימפונות.'],
  'treat.aspirin': ['unnecessary', 'אין חשד לאירוע לבבי.'],
  'treat.epinephrine': ['unsafe', 'אין תגובה אלרגית קשה, והתרופה מאיצה את הלב.'],
  'treat.oralGlucose': ['unnecessary', 'הסוכר תקין.'],
  'treat.oralFluids': ['acceptable', 'שתייה רגילה מתאימה, אבל אין סימני חוסר בנוזלים.'],
  'treat.laxative': ['unnecessary', 'אין קושי ביציאות.'],
  'treat.antidiarrheal': ['unnecessary', 'אין שלשול.'],
  'treat.antacid': ['unnecessary', 'אין סימנים להחזר של חומצה.'],
  'treat.cooling': ['unnecessary', 'אין סימנים לפגיעת חום.'],
  'treat.immobilization': ['unnecessary', 'אין פגיעה בגפה.'],
  'treat.activity': ['unnecessary', 'פעילות גופנית לא תעזור עכשיו.'],
  'treat.rinsing': ['unnecessary', 'אין פצע, כווייה או חומר שצריך לשטוף.'],
  'treat.woundCare': ['unnecessary', 'אין פצע פתוח.'],
  'treat.localCooling': ['unnecessary', 'אין נפיחות או חבלה מקומית.'],
  'treat.painGel': ['unnecessary', 'לא מדובר בכאב שרירים מקומי.'],
  'treat.antifungal': ['unnecessary', 'אין סימנים לפטרייה בעור.'],
  'treat.soothingLotion': ['unnecessary', 'אין גירוי מקומי בעור.'],
  'treat.nasalDrops': ['unnecessary', 'גודש באף הוא לא הבעיה כאן.'],
  'treat.hygieneAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.restExemption': ['acceptable', 'סביר לפי הסמכות ולזמן קצר, עד שרופא בודק.'],
  'treat.shoeExemption': ['unnecessary', 'אין פצע בכף הרגל.'],
  'treat.nosePressure': ['unnecessary', 'אין דימום מהאף.'],
  'treat.antiseptic': ['unnecessary', 'אין פצע שצריך חיטוי.'],
  'treat.footPowder': ['unnecessary', 'אין סימנים לפטרייה בעור.'],
  'treat.vaseline': ['unnecessary', 'אין יובש בשפתיים.'],
  'treat.sunscreen': ['unnecessary', 'קרם הגנה מונע כוויות שמש, ולא מטפל בתלונה הזאת.'],
  'treat.lozenges': ['unnecessary', 'אין כאב גרון.'],
  'treat.dietAdvice': ['acceptable', 'לא מזיק, אבל לא עוזר לתלונה הזאת.'],
  'treat.smokingAdvice': ['acceptable', 'תמיד עצה טובה, אבל לא הטיפול בתלונה הזאת.'],
  'treat.rehabSheet': ['unnecessary', 'אין פגיעה שדורשת תרגילי שיקום עכשיו.'],
  'treat.antiviral': ['unnecessary', 'אין שלפוחיות של נגיף על השפתיים.'],
};

const assessed = <Id extends string>(all: Record<Id, Assessment>) =>
  Object.fromEntries(
    Object.entries<Assessment>(all).map(([id, [verdict, rationale]]) => [id, { verdict, rationale }]),
  ) as Record<Id, ActionAssessment>;

function scoringOf({ scoring, diagnosis }: Problem): ScoringCriterion[] {
  const criteria = (['history', 'vitals', 'examination', 'management'] as const).flatMap((category) =>
    scoring[category].map(([points, description, actions, critical], index): ScoringCriterion => {
      const isLast = category === 'management' && index === scoring.management.length - 1;
      return {
        id: `${category}.${index + 1}`,
        category,
        points,
        description,
        satisfiedByAny: [...actions],
        critical,
        ...(isLast && scoring.partialReferral
          ? { partial: { points: scoring.partialReferral.points, satisfiedByAny: [...scoring.partialReferral.actions] } }
          : {}),
      };
    }),
  );
  return [
    ...criteria,
    { id: 'diagnosis.primary', category: 'diagnosis', points: 20, description: diagnosis.expectedDiagnosis, satisfiedByAny: ['diagnosis.correct'], partial: { satisfiedByAny: ['diagnosis.partial'], points: 10 } },
  ];
}

/** Fills in the soldier's details and wording in every text of the case. */
function personalize<Value>(value: Value, soldier: Soldier): Value {
  if (typeof value === 'string') {
    return value
      .replace(/\{(name|surname|age|role)\}/g, (_, key: 'name' | 'surname' | 'age' | 'role') => String(soldier[key]))
      .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, soldier.sex === 'male' ? '$1' : '$2') as Value;
  }
  if (Array.isArray(value)) return value.map((item) => personalize(item, soldier)) as Value;
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, personalize(item, soldier)])) as Value;
  }
  return value;
}

/** What the soldier says about the profile, and a history that agrees with it. */
function backgroundAnswers({ value, reasons }: MedicalProfile, history: string) {
  const known = reasons.join(', וגם ');
  return reasons.length === 0
    ? { medicalProfile: 'הפרופיל שלי 97, בלי סעיפי ליקוי ובלי מגבלות.', medicalHistory: history }
    : { medicalProfile: `הפרופיל שלי ${value}. יש לי סעיף ליקוי על ${known}.`, medicalHistory: `יש לי ${known}. חוץ מזה ${history}` };
}

/** Which wording a soldier uses: 0 is the usual one. */
export const variantOf = ({ variants = [] }: Problem, soldierIndex: number) => soldierIndex % (variants.length + 1);

export function buildParadeCase(id: string, problem: Problem, soldier: Soldier, variant = 0): MedicalCase {
  const visit = parseSoldierId(id)?.visit ?? 1;
  const wording = visit > 1 && problem.visits ? problem.visits[visit - 2] : variant > 0 ? problem.variants?.[variant - 1] : undefined;
  const patientType = isInParade(id) ? soldier.type : undefined;
  const behaviour: PatientType | undefined = patientType && patientTypes[patientType];
  const opening = [
    ...(visit > 1 && !problem.visits ? ['שוב אני, והפעם זה משהו אחר.'] : []),
    wording?.openingComplaint ?? problem.openingComplaint,
    ...(behaviour?.says ? [behaviour.says] : []),
  ].join(' ');
  const answers = { ...healthyAnswers, ...(behaviour?.exemptions && { exemptions: behaviour.exemptions }), ...problem.answers, ...wording?.answers };
  const medicalProfile = profileOf(soldier.background, problem.background);
  // Medical terms are shared and contain no placeholders, so personalizing copies them unchanged.
  return personalize<MedicalCase>(
    {
      public: {
        id,
        patientName: soldier.name,
        age: soldier.age,
        sex: soldier.sex,
        openingComplaint: opening,
        difficulty: problem.difficulty,
        subject: problem.subject,
        reviewStatus: 'draft',
        patientType,
        ...(visit > 1 && { visit }),
      },
      hidden: {
        answers: { ...answers, ...backgroundAnswers(medicalProfile, answers.medicalHistory) },
        medicalProfile,
        progressAnswers: problem.progress,
        answersAfterVitals: {},
        medicalHistory: [...medicalProfile.reasons],
        medications: [],
        allergies: [],
        previousSurgeries: [],
        relevantInjuries: [],
        vitalSigns: { ...healthyVitals, ...problem.vitalSigns },
        examination: { ...healthyExamination, ...problem.examination },
        doctorFindings: problem.doctorFindings ?? {},
        ...problem.diagnosis,
        redFlags: problem.redFlags,
        treatments: {
          ...usualAdvice,
          ...assessed({ ...usualTreatments, ...problem.treatments } as Record<Exclude<TreatmentId, PainReliefId> | TreatmentClass, Assessment>),
        },
        dispositions: assessed(problem.dispositions),
        scoring: scoringOf(problem),
        conditionChanges: problem.conditionChanges,
        learningPoints: problem.learningPoints,
      },
    },
    soldier,
  );
}
