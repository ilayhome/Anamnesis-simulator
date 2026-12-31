import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { createPatient } from '@/data/caseRepository';
import type { ExaminationId, VitalId } from '@/engine/clinicalActions';
import type { DispositionId, TrainingLevel, TreatmentId } from '@/engine/managementActions';
import type { Debriefing } from '@/engine/scoring';
import type { TopicId } from '@/engine/topics';
import type { DiagnosisResult, PatientStatus, Readings, VirtualPatient } from '@/engine/virtualPatient';

import { usePlayer, type Reward } from './PlayerProvider';

/** Real time allowed for a whole case in timed mode. */
export const TIMED_MODE_SECONDS = 6 * 60;

export type GameMode = 'regular' | 'timed';

export interface Message {
  id: number;
  author: 'player' | 'patient';
  text: string;
  topics: TopicId[];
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
  messages: Message[];
  vitals: Readings;
  /** Simulated minute of each vital sign's latest measurement. */
  measuredAt: Partial<Record<VitalId, number>>;
  examinations: Partial<Record<ExaminationId, string>>;
  diagnosisAttempts: { text: string; result: DiagnosisResult }[];
  givenTreatments: TreatmentId[];
  status: PatientStatus;
  notice?: Notice;
  mode: GameMode;
  /** Timed mode only: when the real time runs out, in epoch milliseconds. */
  deadline?: number;
  timedOut?: boolean;
  /** Present only once the case has been finished. */
  debriefing?: Debriefing;
  reward?: Reward;
}

const EMPTY_SESSION: Session = {
  messages: [],
  vitals: {},
  measuredAt: {},
  examinations: {},
  diagnosisAttempts: [],
  givenTreatments: [],
  status: { minutes: 0, condition: 'stable', events: [] },
  mode: 'regular',
  alternativeDiagnoses: [],
  treatments: [],
};

const hasProgress = ({ messages, status, diagnosisAttempts }: Session) =>
  messages.length > 0 || status.minutes > 0 || diagnosisAttempts.length > 0;

/** Keeps sessions in memory, so leaving a screen does not lose progress. */
function useSimulationState() {
  const player = usePlayer();
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [trainingLevel, setTrainingLevel] = useState<TrainingLevel>('basicMedic');
  const [mode, setMode] = useState<GameMode>('regular');
  const patients = useRef<Record<string, VirtualPatient>>({});
  /** Finished cases are recorded once, even if time runs out during a press on finish. */
  const recorded = useRef(new WeakSet<VirtualPatient>());
  const nextId = useRef(1);

  const latest = useRef(sessions);
  useLayoutEffect(() => {
    latest.current = sessions;
  }, [sessions]);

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
      apply: (session: Session, result: Result, status: PatientStatus) => Partial<Session>,
    ) => {
      const patient = patients.current[caseId] ?? createPatient(caseId);
      if (!patient) return;
      patients.current[caseId] = patient;
      const result = await action(patient);
      const status = await patient.status();
      if (patients.current[caseId] !== patient) return;
      update(caseId, (session) => {
        const newEvent = status.events.length > session.status.events.length ? status.events.at(-1) : undefined;
        const notice: Notice | undefined =
          newEvent && newEvent.condition !== 'stable' ? { kind: newEvent.condition, text: newEvent.text } : session.notice;
        return { status, notice, ...apply(session, result, status) };
      });
    },
    [update],
  );

  const actions = useMemo(() => {
    const begin = (caseId: string) => {
      delete patients.current[caseId];
      const deadline = mode === 'timed' ? Date.now() + TIMED_MODE_SECONDS * 1000 : undefined;
      setSessions((all) => ({ ...all, [caseId]: { ...EMPTY_SESSION, mode, deadline } }));
    };

    return {
      /** Called when a case opens. A case that was already started continues. */
      start(caseId: string) {
        const session = latest.current[caseId];
        if (!session || (!session.debriefing && !hasProgress(session))) begin(caseId);
      },
      restart: begin,

      async ask(caseId: string, question: string) {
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

      measure: (caseId: string, vital: VitalId) =>
        perform(
          caseId,
          (patient) => patient.measure(vital),
          (session, readings, { minutes }) => ({
            vitals: { ...session.vitals, ...readings },
            measuredAt: { ...session.measuredAt, ...Object.fromEntries(Object.keys(readings).map((id) => [id, minutes])) },
          }),
        ),

      examine: (caseId: string, examination: ExaminationId) =>
        perform(
          caseId,
          (patient) => patient.examine(examination),
          (session, finding) => ({ examinations: { ...session.examinations, [examination]: finding } }),
        ),

      async diagnose(caseId: string, diagnosis: string) {
        const text = diagnosis.trim();
        if (!text) return;
        await perform(
          caseId,
          (patient) => patient.diagnose(text),
          (session, result) => ({ diagnosisAttempts: [...session.diagnosisAttempts, { text, result }] }),
        );
      },

      changePlan: (caseId: string, change: Partial<Plan>) => update(caseId, () => change),

      async giveTreatments(caseId: string) {
        const treatments = latest.current[caseId]?.treatments ?? [];
        await perform(
          caseId,
          (patient) => patient.treat(treatments),
          () => ({ givenTreatments: treatments }),
        );
      },

      wait: (caseId: string, minutes: number) => perform(caseId, (patient) => patient.wait(minutes), () => ({})),

      hint: (caseId: string) =>
        perform(
          caseId,
          (patient) => patient.hint(),
          (_, text) => ({ notice: text ? { kind: 'hint', text } : { kind: 'noHint' } }),
        ),

      dismissNotice: (caseId: string) => update(caseId, () => ({ notice: undefined })),

      /** `timedOut` finishes with whatever was chosen; otherwise a referral is required. */
      async finish(caseId: string, timedOut = false) {
        const session = latest.current[caseId];
        if (!session || session.debriefing || (!session.disposition && !timedOut)) return;
        const { alternativeDiagnoses, treatments, disposition } = session;
        let reward: Reward | undefined;
        await perform(
          caseId,
          async (patient) => {
            const debriefing = await patient.finish({ level: trainingLevel, alternativeDiagnoses, treatments, disposition });
            if (patients.current[caseId] === patient && !recorded.current.has(patient)) {
              recorded.current.add(patient);
              reward = player.record(caseId, debriefing);
            }
            return debriefing;
          },
          (current, debriefing) => (current.debriefing ? {} : { debriefing, timedOut, reward, notice: undefined }),
        );
      },
    };
  }, [mode, perform, player, trainingLevel, update]);

  return { sessions, trainingLevel, setTrainingLevel, mode, setMode, actions };
}

type SimulationContextValue = ReturnType<typeof useSimulationState>;
const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  return <SimulationContext.Provider value={useSimulationState()}>{children}</SimulationContext.Provider>;
}

function useSimulationContext() {
  const context = useContext(SimulationContext);
  if (!context) throw new Error('useSimulation must be used inside SimulationProvider');
  return context;
}

/** The mode for cases started from now on. */
export function useGameMode() {
  const { mode, setMode } = useSimulationContext();
  return { mode, setMode };
}

export function useSimulation(caseId: string) {
  const { sessions, trainingLevel, setTrainingLevel, actions } = useSimulationContext();
  const session = sessions[caseId] ?? EMPTY_SESSION;
  return {
    session,
    hasProgress: hasProgress(session),
    solved: session.diagnosisAttempts.some(({ result }) => result === 'correct'),
    trainingLevel,
    setTrainingLevel,
    actions,
  };
}
