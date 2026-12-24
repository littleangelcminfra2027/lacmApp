import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage';

import type { SavedItem, SavedKind, SavedLists } from '../api/types';

const EMPTY_LISTS: SavedLists = { workers: [], machines: [], suppliers: [] };

interface SavedState {
  /** Kept per account, so a shared phone doesn't mix two people's lists. */
  byUser: Record<string, SavedLists>;
  toggle: <K extends SavedKind>(userId: string, kind: K, item: SavedItem<K>) => void;
}

/**
 * Saved workers, machines and shops (design screens 84 to 86). Kept on the
 * phone for now; they move to the user's account once profiles are live.
 */
export const useSavedStore = create<SavedState>()(
  persist(
    set => ({
      byUser: {},
      toggle: (userId, kind, item) =>
        set(state => {
          const lists = state.byUser[userId] ?? EMPTY_LISTS;
          const current: SavedItem<typeof kind>[] = lists[kind];
          const next = current.some(saved => saved.id === item.id)
            ? current.filter(saved => saved.id !== item.id)
            : [item, ...current];
          return { byUser: { ...state.byUser, [userId]: { ...lists, [kind]: next } } };
        }),
    }),
    { name: 'lacm.saved', version: 1, storage: persistStorage },
  ),
);

export function emptySavedLists(): SavedLists {
  return EMPTY_LISTS;
}
