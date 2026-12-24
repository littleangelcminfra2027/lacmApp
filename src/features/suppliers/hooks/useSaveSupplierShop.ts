import { useMutation } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';
import { requirePhone, type AuthUser } from '@/types/user';

import { saveSupplierShop } from '../api/suppliersApi';
import type { SupplierShopValues } from '../schemas/supplierShopSchema';

/** Saves the shop, then marks signup done so the app moves to Home. */
export function useSaveSupplierShop() {
  const markSignupComplete = useSessionStore(state => state.markSignupComplete);

  return useMutation({
    mutationFn: ({ user, shop }: { user: AuthUser; shop: SupplierShopValues }) =>
      saveSupplierShop(user.id, requirePhone(user), shop),
    onSuccess: () => markSignupComplete('supplier'),
  });
}
