import AsyncStorage from '@react-native-async-storage/async-storage';

/** Reads saved JSON; anything missing or damaged is null. */
export async function load(key: string): Promise<unknown> {
  try {
    return JSON.parse((await AsyncStorage.getItem(key)) ?? 'null');
  } catch {
    return null;
  }
}

/** A failed save never interrupts the game. */
export function save(key: string, value: unknown) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => undefined);
}
