import { useMutation } from '@tanstack/react-query';

import { requirePhone, type AuthUser } from '@/types/user';

import { saveCompanyRegistration } from '../api/companyAccountApi';
import type { CompanySignupValues } from '../schemas/companySignupSchema';

/**
 * Sends the company for verification. Signup is marked done from the done
 * screen, so the user sees what was sent before moving to Home.
 */
export function useSaveCompanyRegistration() {
  return useMutation({
    mutationFn: ({ user, values }: { user: AuthUser; values: CompanySignupValues }) =>
      saveCompanyRegistration(user.id, requirePhone(user), values),
  });
}
