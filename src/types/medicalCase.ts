import type { TopicId } from '@/engine/topics';

export type ReviewStatus = 'draft' | 'reviewed' | 'approved';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type TrainingLevel = 'basicMedic' | 'advancedMedic' | 'medicalStudent' | 'physician';
export type Urgency = 'routine' | 'sameDay' | 'urgent' | 'immediate';

/** The only case data a screen may show before the player performs an action. */
export interface PublicCase {
  id: string;
  patientName: string;
  age: number;
  sex: 'male' | 'female';
  /** What the patient says on arrival. Must not hint at the diagnosis. */
  openingComplaint: string;
  difficulty: Difficulty;
  reviewStatus: ReviewStatus;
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

export interface ExaminationFinding {
  id: string;
  category: 'general' | 'inspection' | 'palpation' | 'auscultation' | 'neurological' | 'orthopedic';
  label: string;
  finding: string;
}

export interface ManagementOption {
  id: string;
  label: string;
  /** Levels whose scope of practice may include this action. Must be medically reviewed. */
  allowedLevels: TrainingLevel[];
  assessment: 'appropriate' | 'acceptable' | 'unsafe';
  rationale: string;
}

export type ScoreCategory = 'history' | 'vitals' | 'examination' | 'diagnosis' | 'management';

export interface ScoringCriterion {
  id: string;
  category: ScoreCategory;
  points: number;
  description: string;
  /** Any one of these recorded action ids satisfies the criterion. */
  satisfiedByAny: string[];
  critical?: boolean;
}

export interface ConditionChange {
  afterMinutes: number;
  description: string;
  vitalSigns: Partial<VitalSigns>;
}

/** Source of truth for a case. Never revealed to the player during a simulation. */
export interface HiddenProfile {
  /** One scripted answer per topic; the compiler enforces that none is missing. */
  answers: Record<TopicId, string>;
  medicalHistory: string[];
  medications: string[];
  allergies: string[];
  previousSurgeries: string[];
  relevantInjuries: string[];
  vitalSigns: VitalSigns;
  examination: ExaminationFinding[];
  expectedDiagnosis: string;
  differentialDiagnoses: string[];
  redFlags: string[];
  management: ManagementOption[];
  referral: { destination: string; urgency: Urgency };
  scoring: ScoringCriterion[];
  conditionChanges: ConditionChange[];
  learningPoints: string[];
}

export interface MedicalCase {
  public: PublicCase;
  hidden: HiddenProfile;
}
