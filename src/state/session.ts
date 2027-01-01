import type { LoggedAction } from '@/engine/actionLog';
import type { ExaminationId, VitalId } from '@/engine/clinicalActions';
import type { DispositionId, TreatmentId } from '@/engine/managementActions';
import type { Debriefing } from '@/engine/scoring';
import type { TopicId } from '@/engine/topics';
import type { OutbreakReport } from '@/engine/parade';
import type { DiagnosisResult, PatientStatus, Readings } from '@/engine/virtualPatient';

import type { Reward } from './PlayerProvider';

/** `learning` plays like `regular`, with a guide to taking a history. */
export type GameMode = 'learning' | 'regular' | 'timed';

export const noteSections = ['history', 'findings', 'assessment', 'plan'] as const;
export type NoteSection = (typeof noteSections)[number];
/** The player's own visit note. Never scored. */
export type VisitNote = Partial<Record<NoteSection, string>>;

export interface ParadeResult {
  score: number;
  outcome: Debriefing['outcome'];
  criticalErrors: number;
  diagnosis: string;
  /** Everything needed to look back at this soldier later. Missing in results saved by older versions. */
  details?: { debriefing: Debriefing; note: VisitNote; timedOut: boolean };
}

/** Soldiers are seen in order: the next one is at index `results.length`. */
export interface Parade {
  caseIds: string[];
  results: ParadeResult[];
  /** Several soldiers have the same illness, and the player should notice. */
  outbreak?: boolean;
  outbreakReport?: OutbreakReport;
  /** Kept after it is over, so the next parade brings others. */
  closed?: boolean;
}

export interface Message {
  id: number;
  /** `result` is what an action from the chat found. */
  author: 'player' | 'patient' | 'result';
  text: string;
  topics: TopicId[];
  /** The patient already said all of it. */
  repeated?: boolean;
  /** What was said about each topic, if there were several. */
  parts?: Partial<Record<TopicId, string>>;
  /** Simulated minute. Missing in conversations saved by older versions. */
  minute?: number;
}

/** Choices the player can still change before finishing. */
export interface Plan {
  alternativeDiagnoses: string[];
  /** Selected treatments, given or not. */
  treatments: TreatmentId[];
  disposition?: DispositionId;
}

/** Something the player should notice, shown above every section. */
export interface Notice {
  kind: 'worse' | 'better' | 'hint' | 'noHint';
  text?: string;
}

/** What the player has done and discovered so far in one case. */
export interface Session extends Plan {
  note: VisitNote;
  /** Ids of the facts chosen for the report to the doctor; see `presentation/doctorReport.ts`. */
  report: string[];
  /** Everything done to the patient, so a saved case can be rebuilt. */
  log: LoggedAction[];
  messages: Message[];
  vitals: Readings;
  /** Simulated minute of each vital sign's latest measurement. */
  measuredAt: Partial<Record<VitalId, number>>;
  /** Every measurement, oldest first. */
  vitalHistory: { minute: number; readings: Readings }[];
  examinations: Partial<Record<ExaminationId, string>>;
  diagnosisAttempts: { text: string; result: DiagnosisResult }[];
  givenTreatments: TreatmentId[];
  /** Simulated minute when a senior caregiver was first consulted. */
  consultedAt?: number;
  status: PatientStatus;
  notice?: Notice;
  mode: GameMode;
  /** Timed mode only: when the real time runs out, in epoch milliseconds. */
  deadline?: number;
  /** Timed mode only: time left when the app closed. Replaced by a deadline once the case opens. */
  remainingMs?: number;
  timedOut?: boolean;
  /** Present only once the case has been finished. */
  debriefing?: Debriefing;
  reward?: Reward;
}

export const EMPTY_SESSION: Session = {
  note: {},
  report: [],
  log: [],
  messages: [],
  vitals: {},
  measuredAt: {},
  vitalHistory: [],
  examinations: {},
  diagnosisAttempts: [],
  givenTreatments: [],
  status: { minutes: 0, condition: 'stable', events: [] },
  mode: 'regular',
  alternativeDiagnoses: [],
  treatments: [],
};

export const hasNote = (note: VisitNote) => noteSections.some((section) => note[section]?.trim());

export const hasProgress = ({ messages, status, diagnosisAttempts, note }: Session) =>
  hasNote(note) || messages.length > 0 || status.minutes > 0 || diagnosisAttempts.length > 0;

export const isInProgress = (session: Session) => !session.debriefing && hasProgress(session);
