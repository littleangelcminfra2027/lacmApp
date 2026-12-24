import { useSessionStore } from '@/store/sessionStore';

import type { AlertSettings } from '../api/types';
import {
  DEFAULT_ALERT_SETTINGS,
  useAlertSettingsStore,
} from '../store/alertSettingsStore';

/** The signed-in user's alert settings, or the defaults. */
export function useAlertSettings(): AlertSettings {
  const userId = useSessionStore(state => state.user?.id ?? '');
  return useAlertSettingsStore(state => state.byUser[userId] ?? DEFAULT_ALERT_SETTINGS);
}

/** Saves alert settings for the signed-in user. */
export function useSaveAlertSettings(): (settings: AlertSettings) => void {
  const userId = useSessionStore(state => state.user?.id ?? '');
  const save = useAlertSettingsStore(state => state.save);
  return settings => save(userId, settings);
}
