import { achievementIds, type AchievementId } from './achievements';
import type { Debriefing } from './scoring';
import { TRIAGE_ROUND } from './triage';

/** Everything stored about the player. Kept on the device only. */
export interface Progress {
  /** Best score per record key: a case id, or one problem of the sick parade. */
  bestScores: Record<string, number>;
  finished: number;
  victories: number;
  achievements: AchievementId[];
  /** Most correct answers in one round of the urgency practice. */
  bestTriage?: number;
}

export const EMPTY_PROGRESS: Progress = { bestScores: {}, finished: 0, victories: 0, achievements: [] };

/** One XP per point of the best score in each case, so repeating a case pays only for improvement. */
export function totalXp({ bestScores }: Progress): number {
  return Object.values(bestScores).reduce((sum, score) => sum + score, 0);
}

/** XP needed to reach a level: 0, 50, 150, 300, 500... Levels never lock content. */
function xpForLevel(level: number): number {
  return 25 * level * (level - 1);
}

export interface LevelInfo {
  level: number;
  /** XP collected within the level, and the amount that completes it. */
  current: number;
  needed: number;
}

export function levelOf(xp: number): LevelInfo {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const start = xpForLevel(level);
  return { level, current: xp - start, needed: xpForLevel(level + 1) - start };
}

export function recordResult(
  progress: Progress,
  caseId: string,
  { score, outcome }: Pick<Debriefing, 'score' | 'outcome'>,
): Progress {
  return {
    ...progress,
    bestScores: { ...progress.bestScores, [caseId]: Math.max(score, progress.bestScores[caseId] ?? 0) },
    finished: progress.finished + 1,
    victories: progress.victories + (outcome === 'victory' ? 1 : 0),
  };
}

/** Reads saved data defensively: anything unexpected starts from zero. */
export function parseProgress(saved: unknown): Progress {
  const data = (typeof saved === 'object' && saved !== null ? saved : {}) as Partial<Record<keyof Progress, unknown>>;
  const count = (value: unknown) => (Number.isInteger(value) && (value as number) >= 0 ? (value as number) : 0);
  const scores = typeof data.bestScores === 'object' && data.bestScores !== null ? Object.entries(data.bestScores) : [];
  return {
    bestScores: Object.fromEntries(scores.map(([id, score]) => [id, Math.min(100, count(score))])),
    finished: count(data.finished),
    victories: count(data.victories),
    achievements: achievementIds.filter((id) => Array.isArray(data.achievements) && data.achievements.includes(id)),
    ...(data.bestTriage === undefined ? {} : { bestTriage: Math.min(TRIAGE_ROUND, count(data.bestTriage)) }),
  };
}
