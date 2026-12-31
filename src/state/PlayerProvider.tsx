import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { listCases } from '@/data/caseRepository';
import { withAchievements, type AchievementId } from '@/engine/achievements';
import { recordKeyOf } from '@/engine/parade';
import { EMPTY_PROGRESS, parseProgress, recordResult, totalXp, type Progress } from '@/engine/progress';
import type { Debriefing } from '@/engine/scoring';
import { playSound, prepareAudio, stopSound, vibrate, type SoundId, type VibrationId } from '@/services/feedback';
import { load, save } from '@/services/storage';

const PROGRESS_KEY = 'progress.v1';
const SETTINGS_KEY = 'settings.v1';
const UNCLEAR_KEY = 'unclearQuestions.v1';

const MAX_UNCLEAR_QUESTIONS = 100;

export interface Settings {
  sound: boolean;
  vibration: boolean;
  /** Shows the step-by-step guide. Turns itself off after one finished case. */
  tutorial: boolean;
}

export interface Reward {
  xpBefore: number;
  xpAfter: number;
  newAchievements: AchievementId[];
}

interface PlayerContextValue {
  progress: Progress;
  settings: Settings;
  changeSettings(change: Partial<Settings>): void;
  record(caseId: string, debriefing: Debriefing, timed: boolean): Reward;
  /** Questions no patient understood, newest first. Never sent anywhere automatically. */
  unclearQuestions: string[];
  recordUnclear(question: string): void;
  clearUnclear(): void;
  /** Keeps the best round of the urgency practice. */
  recordTriage(correct: number): void;
  resetProgress(): void;
  play(sound: SoundId): void;
  stop(sound: SoundId): void;
  vibrate(kind: VibrationId): void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function parseSettings(saved: unknown, isNewPlayer: boolean): Settings {
  const { sound, vibration, tutorial } = (saved ?? {}) as Partial<Settings>;
  return { sound: sound !== false, vibration: vibration !== false, tutorial: tutorial ?? isNewPlayer };
}

/** Records and preferences, stored on this device only. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>();
  const [settings, setSettings] = useState<Settings>({ sound: true, vibration: true, tutorial: false });
  const [unclearQuestions, setUnclearQuestions] = useState<string[]>([]);
  const latest = useRef(EMPTY_PROGRESS);

  const changeProgress = useCallback((next: Progress) => {
    latest.current = next;
    setProgress(next);
  }, []);

  useEffect(() => {
    prepareAudio();
    Promise.all([PROGRESS_KEY, SETTINGS_KEY, UNCLEAR_KEY].map(load)).then(([savedProgress, savedSettings, savedUnclear]) => {
      const saved = parseProgress(savedProgress);
      setSettings(parseSettings(savedSettings, saved.finished === 0));
      setUnclearQuestions(Array.isArray(savedUnclear) ? savedUnclear.filter((item) => typeof item === 'string') : []);
      changeProgress(withAchievements(saved, listCases().length));
    });
  }, [changeProgress]);

  const changeSettings = useCallback((change: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...change }));
  }, []);

  const record = useCallback(
    (caseId: string, debriefing: Debriefing, timed: boolean): Reward => {
      const before = latest.current;
      const after = withAchievements(recordResult(before, recordKeyOf(caseId), debriefing), listCases().length, { debriefing, timed });
      changeProgress(after);
      save(PROGRESS_KEY, after);
      changeSettings({ tutorial: false });
      const newAchievements = after.achievements.filter((id) => !before.achievements.includes(id));
      return { xpBefore: totalXp(before), xpAfter: totalXp(after), newAchievements };
    },
    [changeProgress, changeSettings],
  );

  const recordUnclear = useCallback((question: string) => {
    setUnclearQuestions((all) => [question, ...all.filter((other) => other !== question)].slice(0, MAX_UNCLEAR_QUESTIONS));
  }, []);
  const clearUnclear = useCallback(() => setUnclearQuestions([]), []);

  const loaded = progress !== undefined;
  useEffect(() => {
    if (loaded) save(SETTINGS_KEY, settings);
  }, [loaded, settings]);
  useEffect(() => {
    if (loaded) save(UNCLEAR_KEY, unclearQuestions);
  }, [loaded, unclearQuestions]);

  const recordTriage = useCallback(
    (correct: number) => {
      const next = { ...latest.current, bestTriage: Math.max(correct, latest.current.bestTriage ?? 0) };
      changeProgress(next);
      save(PROGRESS_KEY, next);
    },
    [changeProgress],
  );

  const resetProgress = useCallback(() => {
    changeProgress(EMPTY_PROGRESS);
    save(PROGRESS_KEY, EMPTY_PROGRESS);
  }, [changeProgress]);

  const value = useMemo(
    () =>
      progress && {
        progress,
        settings,
        changeSettings,
        record,
        unclearQuestions,
        recordUnclear,
        clearUnclear,
        recordTriage,
        resetProgress,
        play: (sound: SoundId) => settings.sound && playSound(sound),
        stop: stopSound,
        vibrate: (kind: VibrationId) => settings.vibration && vibrate(kind),
      },
    [progress, settings, changeSettings, record, unclearQuestions, recordUnclear, clearUnclear, recordTriage, resetProgress],
  );

  // Nothing is shown until saved data is read, so it can never be overwritten by empty data.
  return value ? <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider> : null;
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error('usePlayer must be used inside PlayerProvider');
  return context;
}
