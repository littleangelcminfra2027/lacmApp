import { useCallback } from 'react';

import { useSessionStore } from '@/store/sessionStore';

import type { SavedItem, SavedKind, SavedLists } from '../api/types';
import { emptySavedLists, useSavedStore } from '../store/savedStore';

/** The signed-in user's saved workers, machines and shops, newest first. */
export function useSavedLists(): SavedLists {
  const userId = useSessionStore(state => state.user?.id);
  return useSavedStore(state => (userId && state.byUser[userId]) || emptySavedLists());
}

export function useIsSaved(kind: SavedKind, id: string): boolean {
  const lists = useSavedLists();
  return lists[kind].some(item => item.id === id);
}

/** Saves the item, or removes it if it's already saved. Does nothing when signed out. */
export function useToggleSaved<K extends SavedKind>(kind: K) {
  const userId = useSessionStore(state => state.user?.id);
  const toggle = useSavedStore(state => state.toggle);
  return useCallback(
    (item: SavedItem<K>) => {
      if (userId) {
        toggle(userId, kind, item);
      }
    },
    [userId, toggle, kind],
  );
}
