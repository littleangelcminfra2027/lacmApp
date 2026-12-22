import { useEffect, useState } from 'react';

import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';

const persistedStores = [usePreferencesStore, useSessionStore];

function allHydrated(): boolean {
  return persistedStores.every(store => store.persist.hasHydrated());
}

/** True once every persisted store has finished loading from disk. */
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);

  useEffect(() => {
    if (hydrated) {
      return undefined;
    }
    const update = () => setHydrated(allHydrated());
    const unsubscribers = persistedStores.map(store =>
      store.persist.onFinishHydration(update),
    );
    update();
    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  }, [hydrated]);

  return hydrated;
}
