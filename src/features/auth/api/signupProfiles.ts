import { hasCompanyRegistration } from '@/features/companyAccount';
import { hasMachineListing } from '@/features/machines';
import { hasSupplierShop } from '@/features/suppliers';
import { hasWorkerProfile } from '@/features/workers';
import type { UserRole } from '@/types/user';

/**
 * Whether a returning user already finished the signup form for their role,
 * so they skip it and go straight to Home.
 */
export async function hasFinishedSignup(
  role: UserRole,
  userId: string,
): Promise<boolean> {
  switch (role) {
    case 'worker':
      return hasWorkerProfile(userId);
    case 'machine_owner':
      return hasMachineListing(userId);
    case 'supplier':
      return hasSupplierShop(userId);
    case 'company':
      return hasCompanyRegistration(userId);
    default:
      return false;
  }
}
