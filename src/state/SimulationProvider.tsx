import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import { createPatient } from '@/data/caseRepository';
import type { ExaminationId, VitalId } from '@/engine/clinicalActions';
import type { TopicId } from '@/engine/topics';
import type { CaseSolution, DiagnosisResult, VirtualPatient } from '@/engine/virtualPatient';

export interface Message {
  id: number;
  author: 'player' | 'patient';
  text: string;
  topics: TopicId[];
}

/** What the player has done and discovered so far in one case. */
export interface Session {
  messages: Message[];
  vitals: Partial<Record<VitalId, string>>;
  examinations: Partial<Record<ExaminationId, string>>;
  diagnosisAttempts: { text: string; result: DiagnosisResult }[];
  /** Present only once the correct diagnosis has ended the case. */
  solution?: CaseSolution;
}

interface SimulationContextValue {
  sessions: Record<string, Session>;
  ask(caseId: string, question: string): Promise<void>;
  measure(caseId: string, vital: VitalId): Promise<void>;
  examine(caseId: string, examination: ExaminationId): Promise<void>;
  diagnose(caseId: string, diagnosis: string): Promise<void>;
  restart(caseId: string): void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);
const EMPTY_SESSION: Session = { messages: [], vitals: {}, examinations: {}, diagnosisAttempts: [] };

/** Keeps sessions in memory, so leaving a screen does not lose progress. */
export function SimulationProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<Record<string, Session>>({});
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
        (patient) => patient.measure(vital),
        (session, value) => ({ vitals: { ...session.vitals, [vital]: value } }),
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
        (session, { result, solution }) => ({
          diagnosisAttempts: [...session.diagnosisAttempts, { text, result }],
          solution,
        }),
      );
    },
    [perform],
  );

  const restart = useCallback((caseId: string) => {
    delete patients.current[caseId];
    setSessions((all) => ({ ...all, [caseId]: EMPTY_SESSION }));
  }, []);

  const value = useMemo(
    () => ({ sessions, ask, measure, examine, diagnose, restart }),
    [sessions, ask, measure, examine, diagnose, restart],
  );
  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation(caseId: string) {
  const context = useContext(SimulationContext);
  if (!context) throw new Error('useSimulation must be used inside SimulationProvider');
  const session = context.sessions[caseId] ?? EMPTY_SESSION;
  return {
    ...session,
    hasProgress:
      session.messages.length > 0 ||
      Object.keys(session.vitals).length > 0 ||
      Object.keys(session.examinations).length > 0 ||
      session.diagnosisAttempts.length > 0,
    ask: (question: string) => context.ask(caseId, question),
    measure: (vital: VitalId) => context.measure(caseId, vital),
    examine: (examination: ExaminationId) => context.examine(caseId, examination),
    diagnose: (diagnosis: string) => context.diagnose(caseId, diagnosis),
    restart: () => context.restart(caseId),
  };
}
