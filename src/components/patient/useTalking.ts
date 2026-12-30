import { useEffect, useState } from 'react';

import type { Message } from '@/state/SimulationProvider';

const MS_PER_LETTER = 45;
const MIN_MS = 800;
const MAX_MS = 3500;

/** True for a while after each new patient message, longer for longer answers. */
export function useTalking(messages: Message[]): boolean {
  const last = messages.at(-1);
  const reply = last?.author === 'patient' ? last : undefined;
  // Replies that were already there when the section opened are not spoken again.
  const [spokenId, setSpokenId] = useState(reply?.id);
  const talking = reply !== undefined && reply.id !== spokenId;

  useEffect(() => {
    if (!talking) return;
    const time = Math.min(MAX_MS, Math.max(MIN_MS, reply.text.length * MS_PER_LETTER));
    const timer = setTimeout(() => setSpokenId(reply.id), time);
    return () => clearTimeout(timer);
  }, [talking, reply]);

  return talking;
}
