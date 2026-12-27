import { useMutation, useQueryClient } from '@tanstack/react-query';

import { requirePhone, type AuthUser } from '@/types/user';

import { saveCompanyRegistration } from '../api/companyAccountApi';
import type { CompanySignupValues } from '../schemas/companySignupSchema';
import { companyDashboardKeys } from './useCompanyDashboard';

/**
 * Sends the company for verification. Signup is marked done from the done
 * screen, so the user sees what was sent before moving to Home.
 */
export function useSaveCompanyRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ user, values }: { user: AuthUser; values: CompanySignupValues }) =>
      saveCompanyRegistration(user.id, requirePhone(user), values),
    // A company that signs up again has "no account" cached from before.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: companyDashboardKeys.all }),
  });
}
