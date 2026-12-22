import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/** Storage used by persisted zustand stores. */
export const persistStorage = createJSONStorage(() => AsyncStorage);

export { AsyncStorage };
