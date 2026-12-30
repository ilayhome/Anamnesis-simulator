import type { HiddenProfile } from '@/types/medicalCase';

import { matchTopics } from './matchTopics';
import type { TopicId } from './topics';

export interface PatientReply {
  text: string;
  /** Topics revealed by this reply; recorded for scoring in a later phase. */
  topics: TopicId[];
}

/**
 * Boundary between the game and whatever plays the patient. It is async so a
 * server-side AI responder can replace the local one without changing screens.
 */
export interface PatientResponder {
  reply(question: string): Promise<PatientReply>;
}

/** A patient answers a couple of things at once, not a whole checklist. */
const MAX_TOPICS_PER_REPLY = 2;

const UNCLEAR_REPLIES = [
  'לא כל כך הבנתי, אפשר לשאול אחרת?',
  'סליחה, למה הכוונה?',
  'אני לא בטוח שהבנתי את השאלה.',
];

export function createLocalResponder(answers: HiddenProfile['answers']): PatientResponder {
  let unclearCount = 0;

  return {
    async reply(question) {
      const matched = matchTopics(question);
      if (matched.length === 0) {
        return { text: UNCLEAR_REPLIES[unclearCount++ % UNCLEAR_REPLIES.length], topics: [] };
      }

      const answered = matched.slice(0, MAX_TOPICS_PER_REPLY);
      const parts = answered.map((topic) => answers[topic]);
      if (matched.length > answered.length) parts.push('רגע, זה הרבה שאלות בבת אחת. מה עוד שאלת?');
      return { text: parts.join(' '), topics: answered };
    },
  };
}
