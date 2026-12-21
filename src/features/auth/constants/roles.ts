import {
  Building2,
  Hammer,
  House,
  IdCard,
  Package,
  Truck,
  type LucideIcon,
} from 'lucide-react-native';

import type { UserRole } from '@/types/user';

export const ROLE_ICONS: Record<UserRole, LucideIcon> = {
  customer: House,
  worker: Hammer,
  machine_owner: Truck,
  supplier: Package,
  company: Building2,
  company_officer: IdCard,
};
