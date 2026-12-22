import { useEffect } from 'react';

import { supabase } from '@/services/supabase/client';
import { useSessionStore } from '@/store/sessionStore';

/**
 * Keeps the local session in step with Supabase: if Supabase has no session
 * (expired, or signed out on the server) the app signs out too.
 * Does nothing in demo mode.
 */
export function useAuthSessionSync(): void {
  const clearSession = useSessionStore(state => state.clearSession);

  useEffect(() => {
    if (!supabase) {
      return undefined;
    }

    void supabase.auth.getSession().then(({ data }) => {
      if (!data.session && useSessionStore.getState().user) {
        clearSession();
      }
    });

    const { data } = supabase.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT') {
        clearSession();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [clearSession]);
}
