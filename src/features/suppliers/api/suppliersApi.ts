import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { SupplierShopValues } from '../schemas/supplierShopSchema';

const SUPPLIER_SHOPS_TABLE = 'supplier_shops';
const DEMO_DELAY_MS = 300;

/** Saves the shop a supplier registers after picking the role. */
export async function saveSupplierShop(
  ownerId: string,
  phone: string,
  shop: SupplierShopValues,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return;
  }
  const { error } = await supabase.from(SUPPLIER_SHOPS_TABLE).upsert(
    {
      owner_id: ownerId,
      phone,
      shop_name: shop.shopName,
      owner_name: shop.ownerName,
      gst_number: shop.gstNumber || null,
      products: shop.products,
      delivery_radius_km: shop.deliveryRadiusKm,
      open_days: shop.openDays,
      opens_at_hour: shop.opensAtHour,
      closes_at_hour: shop.closesAtHour,
      address: shop.address,
      city: shop.city,
      pincode: shop.pincode,
      district: shop.district,
      state: shop.state,
    },
    { onConflict: 'owner_id' },
  );
  if (error) {
    throw new Error(error.message);
  }
}

/** True when this supplier has registered a shop. */
export async function hasSupplierShop(ownerId: string): Promise<boolean> {
  if (!supabase) {
    return false;
  }
  const { count, error } = await supabase
    .from(SUPPLIER_SHOPS_TABLE)
    .select('owner_id', { count: 'exact', head: true })
    .eq('owner_id', ownerId);
  return !error && (count ?? 0) > 0;
}
