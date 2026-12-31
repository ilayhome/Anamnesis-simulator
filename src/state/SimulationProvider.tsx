import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import { createPatient } from '@/data/caseRepository';
import { measuredBy, type ExaminationId, type VitalId } from '@/engine/clinicalActions';
import type { DispositionId, TrainingLevel, TreatmentId } from '@/engine/managementActions';
import type { Debriefing } from '@/engine/scoring';
import type { TopicId } from '@/engine/topics';
import type { DiagnosisResult, VirtualPatient } from '@/engine/virtualPatient';

export interface Message {
  id: number;
  author: 'player' | 'patient';
  text: string;
  topics: TopicId[];
}

/** Choices the player can still change before finishing. */
export interface Plan {
  alternativeDiagnoses: string[];
  treatments: TreatmentId[];
  disposition?: DispositionId;
}

/** What the player has done and discovered so far in one case. */
export interface Session extends Plan {
  messages: Message[];
  vitals: Partial<Record<VitalId, string>>;
  examinations: Partial<Record<ExaminationId, string>>;
  diagnosisAttempts: { text: string; result: DiagnosisResult }[];
  /** Present only once the case has been finished. */
  debriefing?: Debriefing;
}

interface SimulationContextValue {
  sessions: Record<string, Session>;
  trainingLevel: TrainingLevel;
  setTrainingLevel(level: TrainingLevel): void;
  ask(caseId: string, question: string): Promise<void>;
  measure(caseId: string, vital: VitalId): Promise<void>;
  examine(caseId: string, examination: ExaminationId): Promise<void>;
  diagnose(caseId: string, diagnosis: string): Promise<void>;
  changePlan(caseId: string, change: Partial<Plan>): void;
  finish(caseId: string): Promise<void>;
  restart(caseId: string): void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);
const EMPTY_SESSION: Session = {
  messages: [],
  vitals: {},
  examinations: {},
  diagnosisAttempts: [],
  alternativeDiagnoses: [],
  treatments: [],
};

/** Keeps sessions in memory, so leaving a screen does not lose progress. */
export function SimulationProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [trainingLevel, setTrainingLevel] = useState<TrainingLevel>('basicMedic');
  const patients = useRef<Record<string, VirtualPatient>>({});
  const nextId = useRef(1);

  const update = useCallback((caseId: string, change: (session: Session) => Partial<Session>) => {
    setSessions((all) => {
      const session = all[caseId] ?? EMPTY_SESSION;
      return { ...all, [caseId]: { ...session, ...change(session) } };
    });
  }, []);

  /** Runs an action and drops its result if the case was restarted meanwhile. */
  const perform = useCallback(
    async <Result,>(
      caseId: string,
      action: (patient: VirtualPatient) => Promise<Result>,
      apply: (session: Session, result: Result) => Partial<Session>,
    ) => {
      const patient = patients.current[caseId] ?? createPatient(caseId);
      if (!patient) return;
      patients.current[caseId] = patient;
      const result = await action(patient);
      if (patients.current[caseId] === patient) update(caseId, (session) => apply(session, result));
    },
    [update],
  );

  const ask = useCallback(
    async (caseId: string, question: string) => {
      const text = question.trim();
      if (!text) return;
      const withMessage = (session: Session, message: Omit<Message, 'id'>, id: number) => ({
        messages: [...session.messages, { ...message, id }],
      });

      const questionId = nextId.current++;
      const replyId = nextId.current++;
      update(caseId, (session) => withMessage(session, { author: 'player', text, topics: [] }, questionId));
      await perform(
        caseId,
        (patient) => patient.reply(text),
        (session, reply) => withMessage(session, { author: 'patient', ...reply }, replyId),
      );
    },
    [perform, update],
  );

  const measure = useCallback(
    (caseId: string, vital: VitalId) =>
      perform(
        caseId,
        (patient) => Promise.all(measuredBy(vital).map(async (id) => [id, await patient.measure(id)] as const)),
        (session, results) => ({ vitals: { ...session.vitals, ...Object.fromEntries(results) } }),
      ),
    [perform],
  );

  const examine = useCallback(
    (caseId: string, examination: ExaminationId) =>
      perform(
        caseId,
        (patient) => patient.examine(examination),
        (session, finding) => ({ examinations: { ...session.examinations, [examination]: finding } }),
      ),
    [perform],
  );

  const diagnose = useCallback(
    async (caseId: string, diagnosis: string) => {
      const text = diagnosis.trim();
      if (!text) return;
      await perform(
        caseId,
        (patient) => patient.diagnose(text),
        (session, result) => ({ diagnosisAttempts: [...session.diagnosisAttempts, { text, result }] }),
      );
    },
    [perform],
  );

  const changePlan = useCallback(
    (caseId: string, change: Partial<Plan>) => update(caseId, () => change),
    [update],
  );

  const finish = useCallback(
    async (caseId: string) => {
      const session = sessions[caseId];
      if (!session?.disposition) return;
      const { alternativeDiagnoses, treatments, disposition } = session;
      await perform(
        caseId,
        (patient) => patient.finish({ level: trainingLevel, alternativeDiagnoses, treatments, disposition }),
        (_, debriefing) => ({ debriefing }),
      );
    },
    [perform, sessions, trainingLevel],
  );

  const restart = useCallback((caseId: string) => {
    delete patients.current[caseId];
    setSessions((all) => ({ ...all, [caseId]: EMPTY_SESSION }));
  }, []);

  const value = useMemo(
    () => ({
      sessions,
      trainingLevel,
      setTrainingLevel,
      ask,
      measure,
      examine,
      diagnose,
      changePlan,
      finish,
      restart,
    }),
    [sessions, trainingLevel, ask, measure, examine, diagnose, changePlan, finish, restart],
  );
  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation(caseId: string) {
  const context = useContext(SimulationContext);
  if (!context) throw new Error('useSimulation must be used inside SimulationProvider');
  const session = context.sessions[caseId] ?? EMPTY_SESSION;
  return {
    ...session,
    hasProgress: session !== EMPTY_SESSION,
    solved: session.diagnosisAttempts.some(({ result }) => result === 'correct'),
    trainingLevel: context.trainingLevel,
    setTrainingLevel: context.setTrainingLevel,
    ask: (question: string) => context.ask(caseId, question),
    measure: (vital: VitalId) => context.measure(caseId, vital),
    examine: (examination: ExaminationId) => context.examine(caseId, examination),
    diagnose: (diagnosis: string) => context.diagnose(caseId, diagnosis),
    changePlan: (change: Partial<Plan>) => context.changePlan(caseId, change),
    finish: () => context.finish(caseId),
    restart: () => context.restart(caseId),
  };
}
