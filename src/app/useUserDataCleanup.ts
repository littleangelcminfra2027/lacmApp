import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { resetDemoChats } from '@/features/chat';
import { resetDemoExpenses } from '@/features/expenses';
import { resetDemoJobs } from '@/features/jobs';
import { resetDemoLabour } from '@/features/labour';
import { resetDemoMaterials } from '@/features/materials';
import { resetDemoNotifications } from '@/features/notifications';
import { resetDemoProvider } from '@/features/provider';
import { resetDemoReports } from '@/features/reports';
import { useSearchFiltersStore } from '@/features/search';
import { resetDemoSites } from '@/features/sites';
import { useSessionStore } from '@/store/sessionStore';

/**
 * Sample data that belongs to one person, such as their sites and jobs. What a
 * company publishes stays, so a tender can be tried out from both sides.
 */
function resetPersonalDemoData(): void {
  resetDemoSites();
  resetDemoLabour();
  resetDemoMaterials();
  resetDemoExpenses();
  resetDemoReports();
  resetDemoJobs();
  resetDemoChats();
  resetDemoNotifications();
  resetDemoProvider();
}

/**
 * Phones are often shared, so nothing one user loaded may show for the next.
 * Watches the session instead of the log out button, because the server can
 * end a session as well.
 */
export function useUserDataCleanup(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    let lastUserId = useSessionStore.getState().user?.id;

    return useSessionStore.subscribe(({ user }, previous) => {
      if (user?.id === previous.user?.id) {
        return;
      }
      queryClient.clear();
      useSearchFiltersStore.getState().clearFilters();
      if (user) {
        // Logging back in as the same person keeps their demo sites and jobs.
        if (lastUserId !== undefined && lastUserId !== user.id) {
          resetPersonalDemoData();
        }
        lastUserId = user.id;
      }
    });
  }, [queryClient]);
}
