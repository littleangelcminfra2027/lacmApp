import { AsyncStorage } from './storage';

/**
 * One value per user, kept on the phone under `key`. For demo data that has to
 * survive a restart, and for features that have no server table yet. Values are
 * kept apart by user because phones are often shared.
 */
export function createUserStorage<T>(key: string) {
  const loadAll = async (): Promise<Record<string, T>> => {
    const saved = await AsyncStorage.getItem(key);
    return saved ? (JSON.parse(saved) as Record<string, T>) : {};
  };

  return {
    loadAll,
    load: async (userId: string): Promise<T | undefined> => (await loadAll())[userId],
    save: async (userId: string, value: T): Promise<void> => {
      const all = { ...(await loadAll()), [userId]: value };
      await AsyncStorage.setItem(key, JSON.stringify(all));
    },
    clear: (): Promise<void> => AsyncStorage.removeItem(key),
  };
}
