import type { MedicalProfile } from '@/data/medicalProfiles';
import type { PatientTypeId } from '@/data/parade/patientTypes';
import type { DoctorExaminationId, ExaminationId, VitalId } from '@/engine/clinicalActions';
import type { DispositionId, PainReliefId, TreatmentClass, TreatmentId } from '@/engine/managementActions';
import type { BaseTopicId, DetailId, TopicId } from '@/engine/topics';

export type ReviewStatus = 'draft' | 'reviewed' | 'approved';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
/** Where the complaint is, never where the diagnosis is: a hidden problem elsewhere must stay hidden. */
export const subjects = ['general', 'head', 'chest', 'abdomen', 'limbs', 'skin', 'urinary'] as const;
export type Subject = (typeof subjects)[number];

/** The only case data a screen may show before the player performs an action. */
export interface PublicCase {
  id: string;
  patientName: string;
  age: number;
  sex: 'male' | 'female';
  /** What the patient says on arrival. Must not hint at the diagnosis. */
  openingComplaint: string;
  difficulty: Difficulty;
  subject: Subject;
  reviewStatus: ReviewStatus;
  /** Only in the sick parade. A hint about behaviour, never about the diagnosis. */
  patientType?: PatientTypeId;
  /** Which time the soldier comes in the same parade. */
  visit?: number;
}

export interface VitalSigns {
  heartRateBpm: number;
  systolicMmHg: number;
  diastolicMmHg: number;
  oxygenSaturationPercent: number;
  respiratoryRatePerMinute: number;
  temperatureCelsius: number;
  bloodGlucoseMgDl: number;
}

/**
 * `acceptable` is a reasonable choice that earns no points; `unnecessary` does
 * not help; `unsafe` may harm the patient and is a critical error.
 */
export interface ActionAssessment {
  verdict: 'appropriate' | 'acceptable' | 'unnecessary' | 'unsafe';
  rationale: string;
}

export interface MedicalTerm {
  /** Proper names, shown in the debriefing; the first is the main one. */
  names: readonly [string, ...string[]];
  /** Slang and other wordings that are accepted but not shown. */
  variants: readonly string[];
}

export type ScoreCategory = 'history' | 'vitals' | 'examination' | 'diagnosis' | 'management';

export interface ScoringCriterion {
  id: string;
  category: ScoreCategory;
  points: number;
  description: string;
  /** Any one of these recorded action ids satisfies the criterion. */
  satisfiedByAny: string[];
  /** Weaker alternatives that earn some of the points. */
  partial?: { satisfiedByAny: string[]; points: number };
  /** Missing it is reported as a critical error. */
  critical?: boolean;
}

/** Replaces a scripted answer once the player has measured a vital sign. */
export interface AnswerAfterVital {
  after: VitalId;
  /** `{value}` becomes the measured value. */
  text: string;
}

/** How the patient is doing compared with their arrival. */
export type Condition = 'stable' | 'worse' | 'better';

/** A change in the patient over simulated time. */
export interface ConditionChange {
  /** Counted from the start of the case, or from giving the treatment in `after`. */
  afterMinutes: number;
  /** The change happens only if this treatment was given. */
  after?: TreatmentId | TreatmentClass;
  /** The change does not happen if any of these was given in time. */
  preventedBy?: (TreatmentId | TreatmentClass)[];
  condition: Condition;
  /** What the player notices. Must not mention a result that needs a measurement. */
  description: string;
  vitalSigns: Partial<VitalSigns>;
  examination?: Partial<Record<ExaminationId, string>>;
}

/** Source of truth for a case. Never revealed to the player during a simulation. */
export interface HiddenProfile {
  /** One scripted answer per topic; the compiler enforces that none is missing. Details have usual answers. */
  answers: Record<BaseTopicId | 'duringExertion' | 'atRest', string> & Partial<Record<DetailId, string>>;
  /** Replaces the `progress` answer once the patient has changed. */
  progressAnswers: Record<Exclude<Condition, 'stable'>, string>;
  answersAfterVitals: Partial<Record<TopicId, AnswerAfterVital>>;
  /** Military medical profile before the visit. Civilians have none. */
  medicalProfile?: MedicalProfile;
  medicalHistory: string[];
  medications: string[];
  allergies: string[];
  previousSurgeries: string[];
  relevantInjuries: string[];
  vitalSigns: VitalSigns;
  /** One finding per examination, normal findings included; none may be missing. */
  examination: Record<ExaminationId, string>;
  /** Found on arrival by examinations left to the doctor. Shown only in the debriefing. */
  doctorFindings: Partial<Record<DoctorExaminationId, string>>;
  expectedDiagnosis: string;
  /** Any of its names or variants counts as the correct diagnosis. */
  diagnosisTerm: MedicalTerm;
  /** Correct but too general: the player is asked to be more specific. */
  partialDiagnoses: string[];
  differentialDiagnoses: MedicalTerm[];
  redFlags: string[];
  /** Pain relief is assessed once, and again only for a medicine that differs. */
  treatments: Record<Exclude<TreatmentId, PainReliefId> | TreatmentClass, ActionAssessment> & Partial<Record<PainReliefId, ActionAssessment>>;
  dispositions: Record<DispositionId, ActionAssessment>;
  scoring: ScoringCriterion[];
  conditionChanges: ConditionChange[];
  learningPoints: string[];
}

export interface MedicalCase {
  public: PublicCase;
  hidden: HiddenProfile;
}
