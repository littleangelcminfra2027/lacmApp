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

/** How a need is priced, for the rate field when applying. Names are under `network.rateUnits.*`. */
export const RATE_UNITS = ['day', 'month', 'job', 'bag'] as const;
export type RateUnit = (typeof RATE_UNITS)[number];

/** Who is applying for work on a project (design 40). */
export const APPLICANT_ROLES = [
  'machineOwner',
  'contractor',
  'manpower',
  'supplier',
] as const;
export type ApplicantRole = (typeof APPLICANT_ROLES)[number];

/** Which needs each kind of applicant can supply. */
export const ROLE_NEED_KINDS: Record<ApplicantRole, readonly NeedKind[]> = {
  machineOwner: ['vehicle', 'machine'],
  contractor: ['subcontract'],
  manpower: ['labour'],
  supplier: ['material'],
};

/** What a vendor can supply to a company (design 45). */
export const VENDOR_SUPPLIES = [
  'machines',
  'manpower',
  'material',
  'subcontract',
] as const;
export type VendorSupply = (typeof VENDOR_SUPPLIES)[number];

/** The fleet a machine vendor lists. Names are under `network.vendor.fleetItems.*`. */
export const FLEET_ITEMS = ['dumpers', 'hydra', 'campers', 'excavators'] as const;
export type FleetItem = (typeof FLEET_ITEMS)[number];

/** Meeting requests (design 64). */
export const MEETING_TOPICS = [
  'machines',
  'manpower',
  'material',
  'subcontract',
  'other',
] as const;
export type MeetingTopic = (typeof MEETING_TOPICS)[number];

export const MEETING_MODES = ['office', 'video', 'phone'] as const;
export type MeetingMode = (typeof MEETING_MODES)[number];

/** Hours offered for a meeting, 24-hour. */
export const MEETING_HOURS = [10, 12, 15, 17] as const;
export type MeetingHour = (typeof MEETING_HOURS)[number];

/** Officer levels in the company directory (design 42), most senior first. */
export const OFFICER_LEVELS = [
  'md',
  'ceo',
  'gm',
  'agm',
  'stateHead',
  'projectHead',
  'projectManager',
  'procurementHead',
  'hrHead',
  'adminHead',
  'fleetManager',
  'siteEngineer',
] as const;
export type OfficerLevel = (typeof OFFICER_LEVELS)[number];

/** Kinds of tender on "Tender & BOQ" (design 41); `boq` is a bill of quantities alone. */
export const TENDER_TYPES = ['tender', 'workOrder', 'subcontract', 'boq'] as const;
export type TenderType = (typeof TENDER_TYPES)[number];

/** Who can see a tender a company publishes (design 65). */
export const TENDER_AUDIENCES = ['allVerified', 'registered'] as const;
export type TenderAudience = (typeof TENDER_AUDIENCES)[number];

/** How far away a requirement can be and still raise an alert; null means all India. */
export const ALERT_DISTANCES_KM = [50, 150, 300, null] as const;
export type AlertDistanceKm = (typeof ALERT_DISTANCES_KM)[number];

/** Ways an alert can reach the user (design 66). */
export const ALERT_CHANNELS = ['app', 'whatsapp', 'sms'] as const;
export type AlertChannel = (typeof ALERT_CHANNELS)[number];
