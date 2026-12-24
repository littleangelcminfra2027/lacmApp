import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage';

import type { AlertSettings } from '../api/types';

/** What a new user is alerted about until they change it. */
export const DEFAULT_ALERT_SETTINGS: AlertSettings = {
  kinds: ['vehicle', 'machine'],
  distanceKm: 150,
  channels: { app: true, whatsapp: true, sms: false },
};

interface AlertSettingsState {
  /** Kept per account, so a shared phone doesn't mix two people's settings. */
  byUser: Record<string, AlertSettings>;
  save: (userId: string, settings: AlertSettings) => void;
}

/**
 * Which live requirements reach the user (design 66). Kept on the phone for
 * now; the server will read them once it sends alerts.
 */
export const useAlertSettingsStore = create<AlertSettingsState>()(
  persist(
    set => ({
      byUser: {},
      save: (userId, settings) =>
        set(state => ({ byUser: { ...state.byUser, [userId]: settings } })),
    }),
    { name: 'lacm.alertSettings', version: 1, storage: persistStorage },
  ),
);
