import type { ParseKeys } from 'i18next';
import {
  Briefcase,
  Building2,
  Factory,
  FileText,
  IdCard,
  IndianRupee,
  Map as MapIcon,
  Package,
  Sun,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react-native';

export type HomeCategoryKey =
  | 'companies'
  | 'solarWind'
  | 'industries'
  | 'contractors'
  | 'manpower'
  | 'vehicles'
  | 'rawMaterials'
  | 'tenders'
  | 'directory'
  | 'billing'
  | 'projects';

export interface HomeCategory {
  key: HomeCategoryKey;
  labelKey: ParseKeys;
  icon: LucideIcon;
  tone: 'primary' | 'accent';
}

/** The department tiles on the customer home screen, in design order. */
export const HOME_CATEGORIES: readonly HomeCategory[] = [
  {
    key: 'companies',
    labelKey: 'home.categories.companies',
    icon: Building2,
    tone: 'primary',
  },
  { key: 'solarWind', labelKey: 'home.categories.solarWind', icon: Sun, tone: 'accent' },
  {
    key: 'industries',
    labelKey: 'home.categories.industries',
    icon: Factory,
    tone: 'primary',
  },
  {
    key: 'contractors',
    labelKey: 'home.categories.contractors',
    icon: Briefcase,
    tone: 'primary',
  },
  { key: 'manpower', labelKey: 'home.categories.manpower', icon: Users, tone: 'primary' },
  { key: 'vehicles', labelKey: 'home.categories.vehicles', icon: Truck, tone: 'primary' },
  {
    key: 'rawMaterials',
    labelKey: 'home.categories.rawMaterials',
    icon: Package,
    tone: 'primary',
  },
  {
    key: 'tenders',
    labelKey: 'home.categories.tenders',
    icon: FileText,
    tone: 'primary',
  },
  {
    key: 'directory',
    labelKey: 'home.categories.directory',
    icon: IdCard,
    tone: 'primary',
  },
  {
    key: 'billing',
    labelKey: 'home.categories.billing',
    icon: IndianRupee,
    tone: 'primary',
  },
  {
    key: 'projects',
    labelKey: 'home.categories.projects',
    icon: MapIcon,
    tone: 'accent',
  },
];
