import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PurchaseCategory } from '@/features/purchases';

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  PostJob: undefined;
  Sites: undefined;
  Profile: undefined;
};

/** The person a chat is with, as the screen that opened the chat knows them. */
export interface ChatPeerRef {
  /** Their user id. Sample data uses the sample worker or owner id. */
  id: string;
  name: string;
  /** E.164 phone number, for the call button. */
  phone: string;
  verified: boolean;
}

/** The job a chat is about, shown in the bar under the chat header. */
export interface ChatJobRef {
  jobId: string;
  /** Already translated, e.g. "Mason · 3 workers". */
  title: string;
  area: string;
  /** ISO date, e.g. "2026-12-22". */
  startDate: string;
}

/** Sectors in the corporate infrastructure network; kept in step with the network feature. */
export type NetworkSector = 'infra' | 'solar' | 'wind' | 'steel' | 'refinery' | 'roads';

/** A site passed along when booking from it, so the booking knows where to go. */
export interface SiteRef {
  id: string;
  name: string;
  address: string;
}

export type RootStackParamList = {
  /** Work-email login for company admins and officers (design 56). */
  CompanyLogin: undefined;
  Welcome: undefined;
  Language: { mode: 'onboarding' | 'settings' };
  Onboarding: undefined;
  Login: undefined;
  /** Role pick right after the first sign-in. */
  RoleSelect: undefined;
  /** The same screen opened from Profile to change role. */
  SwitchRole: undefined;
  /** Signup forms shown once after a user picks one of these roles. */
  WorkerSignup: undefined;
  MachineSignup: undefined;
  SupplierSignup: undefined;
  CompanySignup: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  LanguageSheet: undefined;
  WorkerProfile: { workerId: string };
  /** A worker's past work and all reviews (design 55). */
  WorkerReviews: { workerId: string };
  /** Jobs the customer posted, with who applied. */
  MyJobs: undefined;
  /** Confirmation after hiring an applicant. */
  WorkerHired: { jobId: string; workerId: string };
  AddSite: undefined;
  SiteOverview: { siteId: string };
  /** Site labour screens get the site's name for their header. */
  WageTracker: { siteId: string; siteName: string };
  AddAdvance: { siteId: string; siteName: string; workerId?: string };
  AddSiteWorker: { siteId: string; siteName: string };
  MaterialReceived: { siteId: string; siteName: string };
  SiteExpenses: { siteId: string; siteName: string };
  AddExpense: { siteId: string; siteName: string };
  DailyReport: { siteId: string; siteName: string };
  MachineList: { site?: SiteRef } | undefined;
  MachineProfile: { machineId: string; site?: SiteRef };
  MachineBooking: { machineId: string; site?: SiteRef };
  BookingSent: { bookingId: string };
  /** Every machine the customer booked. */
  MyBookings: undefined;
  Requests: undefined;
  SendQuote: { requestId: string };
  /** Confirmation after accepting a job, hire or booking (design 72). */
  RequestAccepted: { requestId: string };
  Earnings: undefined;
  /** `category` is picked to start with, e.g. from a search for "cement". */
  Materials: { site?: SiteRef; category?: PurchaseCategory } | undefined;
  CompareQuotes: { requestId: string };
  OrderPlaced: { requestId: string };
  /** Every quote request and material order the customer made. */
  MyMaterialOrders: undefined;
  Notifications: undefined;
  RateReview: { name: string; work: string; area: string; finishedOn: string };
  Saved: { tab?: 'workers' | 'machines' | 'suppliers' } | undefined;
  /** All worker search filters; `query` is what is typed on Search, for the match count. */
  SearchFilters: { query: string };
  Chat: { peer: ChatPeerRef; job?: ChatJobRef };
  /** A company's contracts (design 48); `tab` is one of the contracts feature's tabs. */
  Contracts: {
    companyId: string;
    tab?: 'workOrders' | 'agreements' | 'bills' | 'payments';
  };
  WorkOrder: { workOrderId: string; companyId: string };
  /** Publish a tender on one of the company's projects (design 65). */
  UploadTender: { companyId: string };
  /** A vendor bill to approve (49); without `billId`, the bill due soonest. */
  Billing: { companyId: string; billId?: string };
  /** Corporate infrastructure network. `sector` is one of the network's sector keys. */
  Departments: undefined;
  Companies: { sector?: NetworkSector } | undefined;
  CompanyProfile: { companyId: string };
  Projects: { sector?: NetworkSector } | undefined;
  ProjectDetail: { projectId: string };
  ApplyForWork: { projectId: string };
  ApplyForTender: { tenderId: string };
  LiveRequirements: undefined;
  AlertSettings: undefined;
  Tenders: undefined;
  Directory: undefined;
  EditProfile: undefined;
  VendorRegistration: { companyId: string };
  /** With a contact from the company, or from the project when `projectId` is given. */
  RequestMeeting: { companyId: string; contactId: string; projectId?: string };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
