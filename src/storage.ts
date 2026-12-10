import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * A small store for values that stay on this device.
 * Avatar choices can use the same helpers later.
 * If the phone store fails, the value stays in memory for this visit.
 */
const memory = new Map<string, string>();

export async function readStored(key: string): Promise<string | null> {
  try {
    const value = await AsyncStorage.getItem(key);
    if (value != null) {
      memory.set(key, value);
    }
    return value;
  } catch {
    return memory.get(key) ?? null;
  }
}

export async function writeStored(key: string, value: string): Promise<void> {
  memory.set(key, value);
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // The memory copy is already saved for this visit.
  }
}
