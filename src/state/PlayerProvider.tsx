import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { EMPTY_PROGRESS, parseProgress, recordResult, totalXp, type Progress } from '@/engine/progress';
import type { Debriefing } from '@/engine/scoring';
import { playSound, prepareAudio, stopSound, vibrate, type SoundId, type VibrationId } from '@/services/feedback';

const PROGRESS_KEY = 'progress.v1';
const SETTINGS_KEY = 'settings.v1';

export interface Settings {
  sound: boolean;
  vibration: boolean;
}

const DEFAULT_SETTINGS: Settings = { sound: true, vibration: true };

export interface Reward {
  xpBefore: number;
  xpAfter: number;
}

interface PlayerContextValue {
  progress: Progress;
  settings: Settings;
  changeSettings(change: Partial<Settings>): void;
  record(caseId: string, debriefing: Debriefing): Reward;
  resetProgress(): void;
  play(sound: SoundId): void;
  stop(sound: SoundId): void;
  vibrate(kind: VibrationId): void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

async function load(key: string): Promise<unknown> {
  try {
    return JSON.parse((await AsyncStorage.getItem(key)) ?? 'null');
  } catch {
    return null;
  }
}

/** A failed save loses only this result's record, so the game goes on. */
function save(key: string, value: unknown) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => undefined);
}

/** Records and preferences, stored on this device only. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const latest = useRef(EMPTY_PROGRESS);

  const changeProgress = useCallback((next: Progress) => {
    latest.current = next;
    setProgress(next);
  }, []);

  useEffect(() => {
    prepareAudio();
    Promise.all([load(PROGRESS_KEY), load(SETTINGS_KEY)]).then(([savedProgress, savedSettings]) => {
      changeProgress(parseProgress(savedProgress));
      const { sound, vibration } = { ...DEFAULT_SETTINGS, ...(savedSettings as Partial<Settings> | null) };
      setSettings({ sound: sound !== false, vibration: vibration !== false });
    });
  }, [changeProgress]);

  const record = useCallback(
    (caseId: string, debriefing: Debriefing): Reward => {
      const before = latest.current;
      const after = recordResult(before, caseId, debriefing);
      changeProgress(after);
      save(PROGRESS_KEY, after);
      return { xpBefore: totalXp(before), xpAfter: totalXp(after) };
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
        changeSettings(change: Partial<Settings>) {
          const next = { ...settings, ...change };
          setSettings(next);
          save(SETTINGS_KEY, next);
        },
        record,
        resetProgress,
        play: (sound: SoundId) => settings.sound && playSound(sound),
        stop: stopSound,
        vibrate: (kind: VibrationId) => settings.vibration && vibrate(kind),
      },
    [progress, settings, record, resetProgress],
  );

  // Nothing is shown until saved data is read, so it can never be overwritten by empty data.
  return value ? <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider> : null;
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error('usePlayer must be used inside PlayerProvider');
  return context;
}
