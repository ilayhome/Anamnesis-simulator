import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { createPatient, getCase, newParade } from '@/data/caseRepository';
import { runAction, type Argument, type LoggedMethod, type Result } from '@/engine/actionLog';
import { readMessage } from '@/engine/chatActions';
import { examinations, vitals, type ExaminationId, type VitalId } from '@/engine/clinicalActions';
import type { TrainingLevel } from '@/engine/managementActions';
import type { OutbreakReport } from '@/engine/parade';
import { reportFacts } from '@/presentation/doctorReport';
import { he } from '@/i18n/he';
import type { PatientStatus, Readings, VirtualPatient } from '@/engine/virtualPatient';

import { usePlayer, type Reward } from './PlayerProvider';
import { restoreSessions, saveSessions, type Restored } from './savedSessions';
import { EMPTY_SESSION, hasProgress, isInProgress, type GameMode, type Message, type Notice, type Parade, type Plan, type Session, type VisitNote } from './session';

export type { GameMode, Message, Notice, Parade, Plan, Session, VisitNote } from './session';

/** Real time allowed for a whole case in timed mode. */
export const TIMED_MODE_SECONDS = 6 * 60;

const isVital = (id: VitalId | ExaminationId): id is VitalId => id in vitals;
const measuredChange = (session: Session, readings: Readings, { minutes }: PatientStatus): Partial<Session> => ({
  vitals: { ...session.vitals, ...readings },
  measuredAt: { ...session.measuredAt, ...Object.fromEntries(Object.keys(readings).map((id) => [id, minutes])) },
  vitalHistory: [...session.vitalHistory, { minute: minutes, readings }],
});

/** Leaving a screen or closing the app does not lose a started case. */
function useSimulationState(restored: Restored) {
  const player = usePlayer();
  const { recordUnclear } = player;
  const [sessions, setSessions] = useState(restored.sessions);
  const [trainingLevel, setTrainingLevel] = useState<TrainingLevel>(restored.trainingLevel);
  const [mode, setMode] = useState<GameMode>('regular');
  const [parade, setParade] = useState<Parade | undefined>(restored.parade);
  const patients = useRef(restored.patients);
  /** Finished cases are recorded once, even if time runs out during a press on finish. */
  const recorded = useRef(new WeakSet<VirtualPatient>());
  const nextId = useRef(
    1 + Math.max(0, ...Object.values(restored.sessions).flatMap(({ messages }) => messages.map(({ id }) => id))),
  );

  useEffect(() => saveSessions({ sessions, trainingLevel, parade }), [sessions, trainingLevel, parade]);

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

  /** An action that is also logged, so the case can be rebuilt after the app closes. */
  const act = useCallback(
    async <Method extends LoggedMethod>(
      caseId: string,
      method: Method,
      argument: Argument<Method>,
      apply: (session: Session, result: Result<Method>, status: PatientStatus) => Partial<Session>,
    ): Promise<Result<Method> | undefined> => {
      let returned: Result<Method> | undefined;
      await perform(
        caseId,
        async (patient): Promise<Result<Method>> => {
          const result = await runAction(patient, method, argument);
          returned = result;
          return result;
        },
        (session, result, status) => ({ ...apply(session, result, status), log: [...session.log, { method, argument }] }),
      );
      return returned;
    },
    [perform],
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
        else if (isInProgress(session) && session.remainingMs !== undefined) {
          const deadline = Date.now() + session.remainingMs;
          update(caseId, () => ({ deadline, remainingMs: undefined }));
        }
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
        update(caseId, (session) => withMessage(session, { author: 'player', text, topics: [], minute: session.status.minutes }, questionId));
        const { actions: requested, question: asked, doctorOnly, unspecified } = readMessage(text);
        const addResult = (session: Session, result: string, minute: number) =>
          withMessage(session, { author: 'result', text: result, topics: [], minute }, nextId.current++);
        for (const id of requested) {
          if (isVital(id)) {
            await act(caseId, 'measure', id, (session, readings, status) => ({
              ...measuredChange(session, readings, status),
              ...addResult(session, he.simulation.measuredInChat(readings), status.minutes),
            }));
          } else {
            await act(caseId, 'examine', id, (session, finding, { minutes }) => ({
              examinations: { ...session.examinations, [id]: finding },
              ...addResult(session, `${examinations[id].label}: ${finding}`, minutes),
            }));
          }
        }
        if (doctorOnly) update(caseId, (session) => addResult(session, he.simulation.doctorOnlyInChat, session.status.minutes));
        if (unspecified) update(caseId, (session) => addResult(session, he.simulation.unspecifiedInChat, session.status.minutes));
        if (!asked) return;
        const reply = await act(caseId, 'reply', asked, (session, result, { minutes }) =>
          withMessage(session, { author: 'patient', ...result, minute: minutes }, replyId),
        );
        // Single words such as "no" teach nothing about what patients fail to understand.
        if (reply?.topics.length === 0 && /\s/.test(asked)) recordUnclear(asked);
      },

      measure: (caseId: string, vital: VitalId) =>
        act(caseId, 'measure', vital, measuredChange),

      examine: (caseId: string, examination: ExaminationId) =>
        act(caseId, 'examine', examination, (session, finding) => ({
          examinations: { ...session.examinations, [examination]: finding },
        })),

      async diagnose(caseId: string, diagnosis: string) {
        const text = diagnosis.trim();
        if (!text) return;
        await act(caseId, 'diagnose', text, (session, result) => ({
          diagnosisAttempts: [...session.diagnosisAttempts, { text, result }],
        }));
      },

      changePlan: (caseId: string, change: Partial<Plan>) => update(caseId, () => change),

      changeNote: (caseId: string, note: VisitNote) => update(caseId, () => ({ note })),

      changeReport: (caseId: string, report: string[]) => update(caseId, () => ({ report })),

      async giveTreatments(caseId: string) {
        const treatments = latest.current[caseId]?.treatments ?? [];
        await act(caseId, 'treat', treatments, () => ({ givenTreatments: treatments }));
      },

      consult: (caseId: string) =>
        act(caseId, 'consult', undefined as never, (session, _, { minutes }) => ({ consultedAt: session.consultedAt ?? minutes })),

      wait: (caseId: string, minutes: number) => act(caseId, 'wait', minutes, () => ({})),

      hint: (caseId: string) =>
        act(caseId, 'hint', undefined as never, (_, text) => ({ notice: text ? { kind: 'hint', text } : { kind: 'noHint' } })),

      dismissNotice: (caseId: string) => update(caseId, () => ({ notice: undefined })),

      /** `timedOut` finishes with whatever was chosen; otherwise a referral is required. */
      async finish(caseId: string, timedOut = false) {
        const session = latest.current[caseId];
        if (!session || session.debriefing || (!session.disposition && !timedOut)) return;
        const { alternativeDiagnoses, treatments, disposition } = session;
        const patientCase = getCase(caseId);
        const told = patientCase ? reportFacts(patientCase, session).filter(({ id }) => session.report.includes(id)) : [];
        const report = told.length > 0 ? told.map(({ covers }) => covers) : undefined;
        let reward: Reward | undefined;
        await perform(
          caseId,
          async (patient) => {
            const debriefing = await patient.finish({ level: trainingLevel, alternativeDiagnoses, treatments, disposition, report });
            if (patients.current[caseId] === patient && !recorded.current.has(patient)) {
              recorded.current.add(patient);
              reward = player.record(caseId, debriefing, session.mode === 'timed');
              const { score, outcome, diagnosis, missedCritical, unsafeActions } = debriefing;
              const result = {
                score,
                outcome,
                diagnosis,
                criticalErrors: missedCritical.length + unsafeActions.length,
                details: { debriefing, note: session.note, timedOut },
              };
              setParade((current) =>
                current?.caseIds[current.results.length] === caseId && !current.closed
                  ? { ...current, results: [...current.results, result] }
                  : current,
              );
            }
            return debriefing;
          },
          (current, debriefing) => (current.debriefing ? {} : { debriefing, timedOut, reward, notice: undefined }),
        );
      },
    };
  }, [act, mode, perform, player, recordUnclear, trainingLevel, update]);

  const startParade = (count: number, outbreak = false) => {
    const old = parade?.caseIds ?? [];
    for (const caseId of old) delete patients.current[caseId];
    setSessions((all) => Object.fromEntries(Object.entries(all).filter(([caseId]) => !old.includes(caseId))));
    setParade({ caseIds: newParade(count, old, outbreak), results: [], outbreak });
  };
  const closeParade = () => setParade((current) => current && { ...current, closed: true });

  /** Reported once; a second report changes nothing. */
  const reportOutbreak = (report: Omit<OutbreakReport, 'afterSeen'>) =>
    setParade((current) =>
      current?.outbreak && !current.outbreakReport
        ? { ...current, outbreakReport: { ...report, afterSeen: current.results.length } }
        : current,
    );

  return { sessions, trainingLevel, setTrainingLevel, mode, setMode, parade, startParade, closeParade, reportOutbreak, actions };
}

type SimulationContextValue = ReturnType<typeof useSimulationState>;
const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [restored, setRestored] = useState<Restored>();
  useEffect(() => {
    restoreSessions().then(setRestored);
  }, []);
  // Nothing is shown until saved cases are read, so they can never be overwritten by empty data.
  return restored ? <LoadedProvider restored={restored}>{children}</LoadedProvider> : null;
}

function LoadedProvider({ restored, children }: { restored: Restored; children: ReactNode }) {
  return <SimulationContext.Provider value={useSimulationState(restored)}>{children}</SimulationContext.Provider>;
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

export function useParade() {
  const { parade, startParade, closeParade, reportOutbreak } = useSimulationContext();
  return {
    parade: parade?.closed ? undefined : parade,
    /** The latest parade, once it is over. */
    previous: parade?.closed ? parade : undefined,
    startParade,
    closeParade,
    reportOutbreak,
  };
}

/** What happened with a soldier who was already seen, in the current parade or in the latest one. */
export function useParadeDetails(caseId: string) {
  const { parade } = useSimulationContext();
  return parade?.results[parade.caseIds.indexOf(caseId)]?.details;
}

/** Simulated minutes of every started and unfinished case, by case id. */
export function useStartedCases(): Record<string, number> {
  const { sessions } = useSimulationContext();
  return Object.fromEntries(
    Object.entries(sessions).filter(([, session]) => isInProgress(session)).map(([id, { status }]) => [id, status.minutes]),
  );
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
