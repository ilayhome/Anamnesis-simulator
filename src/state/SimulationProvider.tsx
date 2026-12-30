import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

import { createResponder } from '@/data/caseRepository';
import type { PatientResponder } from '@/engine/patientResponder';
import type { TopicId } from '@/engine/topics';

export interface Message {
  id: number;
  author: 'player' | 'patient';
  text: string;
  topics: TopicId[];
}

type Conversations = Record<string, Message[]>;

interface SimulationContextValue {
  conversations: Conversations;
  ask(caseId: string, question: string): Promise<void>;
  restart(caseId: string): void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);
const NO_MESSAGES: Message[] = [];

/** Keeps conversations in memory, so leaving a screen does not lose progress. */
export function SimulationProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversations>({});
  const responders = useRef<Record<string, PatientResponder>>({});
  const nextId = useRef(1);

  const append = useCallback((caseId: string, message: Omit<Message, 'id'>) => {
    const id = nextId.current++;
    setConversations((all) => ({ ...all, [caseId]: [...(all[caseId] ?? []), { ...message, id }] }));
  }, []);

  const ask = useCallback(
    async (caseId: string, question: string) => {
      const text = question.trim();
      const responder = (responders.current[caseId] ??= createResponder(caseId)!);
      if (!text || !responder) return;

      append(caseId, { author: 'player', text, topics: [] });
      const reply = await responder.reply(text);
      // A restart while waiting replaces the responder; drop the stale reply.
      if (responders.current[caseId] === responder) append(caseId, { author: 'patient', ...reply });
    },
    [append],
  );

  const restart = useCallback((caseId: string) => {
    delete responders.current[caseId];
    setConversations((all) => ({ ...all, [caseId]: [] }));
  }, []);

  const value = useMemo(() => ({ conversations, ask, restart }), [conversations, ask, restart]);
  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation(caseId: string) {
  const context = useContext(SimulationContext);
  if (!context) throw new Error('useSimulation must be used inside SimulationProvider');
  return {
    messages: context.conversations[caseId] ?? NO_MESSAGES,
    ask: (question: string) => context.ask(caseId, question),
    restart: () => context.restart(caseId),
  };
}
