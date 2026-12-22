import {
  Building2,
  Factory,
  FileText,
  Hammer,
  IdCard,
  IndianRupee,
  Package,
  Route,
  Sun,
  Truck,
  Users,
  Wind,
  type LucideIcon,
} from 'lucide-react-native';

import type { NetworkSector } from '@/navigation/types';

/** Sectors a company works in. Each has a translated name under `network.sectors.*`. */
export const COMPANY_SECTORS = [
  'infra',
  'solar',
  'wind',
  'steel',
  'refinery',
  'roads',
] as const satisfies readonly NetworkSector[];
export type CompanySector = NetworkSector;

export const SECTOR_ICONS: Record<CompanySector, LucideIcon> = {
  infra: Building2,
  solar: Sun,
  wind: Wind,
  steel: Factory,
  refinery: Factory,
  roads: Route,
};

/** What a project asks for. Decides the icon and, later, who can apply. */
export const NEED_KINDS = [
  'labour',
  'vehicle',
  'machine',
  'subcontract',
  'material',
] as const;
export type NeedKind = (typeof NEED_KINDS)[number];

export const NEED_ICONS: Record<NeedKind, LucideIcon> = {
  labour: Users,
  vehicle: Truck,
  machine: Truck,
  subcontract: Hammer,
  material: Package,
};

/** Where a project is. Names are under `network.stages.*`. */
export const PROJECT_STAGES = [
  'tender',
  'earthwork',
  'foundations',
  'civil',
  'maintenance',
] as const;
export type ProjectStage = (typeof PROJECT_STAGES)[number];

/** States offered as filters, as two-letter codes. Names are under `network.states.*`. */
export const INDIAN_STATES = ['RJ', 'GJ', 'MP', 'MH'] as const;
export type IndianState = (typeof INDIAN_STATES)[number];

/** The other departments on the "All departments" screen (design 35). */
export const OTHER_DEPARTMENTS = [
  'machinery',
  'labour',
  'materials',
  'tenders',
  'officers',
  'finance',
] as const;
export type OtherDepartment = (typeof OTHER_DEPARTMENTS)[number];

export const DEPARTMENT_ICONS: Record<OtherDepartment, LucideIcon> = {
  machinery: Truck,
  labour: Users,
  materials: Package,
  tenders: FileText,
  officers: IdCard,
  finance: IndianRupee,
};
