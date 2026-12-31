import { isProblemRecord } from './parade';
import type { Progress } from './progress';
import type { Debriefing } from './scoring';

/** The case that was just finished. */
export interface FinishedCase {
  debriefing: Pick<Debriefing, 'outcome' | 'hints' | 'wrongDiagnoses' | 'incorrectActions' | 'preventableDeteriorations'>;
  timed: boolean;
}

type Rule = (progress: Progress, totalCases: number, finished?: FinishedCase) => boolean;

const won = (finished?: FinishedCase) => finished?.debriefing.outcome === 'victory';

const rules = {
  firstCase: ({ finished }) => finished >= 1,
  firstVictory: ({ victories }) => victories >= 1,
  noHints: (_, __, last) => won(last) && last?.debriefing.hints === 0,
  noMistakes: (_, __, last) =>
    won(last) &&
    last?.debriefing.wrongDiagnoses === 0 &&
    last.debriefing.incorrectActions.length === 0 &&
    last.debriefing.preventableDeteriorations.length === 0,
  timedVictory: (_, __, last) => won(last) && last?.timed === true,
  perfectScore: ({ bestScores }) => Object.values(bestScores).some((score) => score === 100),
  fiveVictories: ({ victories }) => victories >= 5,
  allCases: ({ bestScores }, totalCases) => Object.keys(bestScores).filter((key) => !isProblemRecord(key)).length >= totalCases,
} as const satisfies Record<string, Rule>;

export type AchievementId = keyof typeof rules;
export const achievementIds = Object.keys(rules) as AchievementId[];

/**
 * Adds whatever has been earned. Without `finished`, only achievements that
 * follow from saved progress are added, e.g. after an update of the app.
 */
export function withAchievements(progress: Progress, totalCases: number, finished?: FinishedCase): Progress {
  const achievements = achievementIds.filter(
    (id) => progress.achievements.includes(id) || rules[id](progress, totalCases, finished),
  );
  return { ...progress, achievements };
}
