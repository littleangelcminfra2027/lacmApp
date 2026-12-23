import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  PostJob: undefined;
  Sites: undefined;
  Profile: undefined;
};

/** A site passed along when booking from it, so the booking knows where to go. */
export interface SiteRef {
  id: string;
  name: string;
  address: string;
}

export type RootStackParamList = {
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
  Main: NavigatorScreenParams<MainTabParamList>;
  LanguageSheet: undefined;
  WorkerProfile: { workerId: string };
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
  Requests: undefined;
  SendQuote: { requestId: string };
  Earnings: undefined;
  Materials: { site?: SiteRef } | undefined;
  CompareQuotes: { requestId: string };
  OrderPlaced: { requestId: string };
  Notifications: undefined;
  RateReview: { name: string; work: string; area: string; finishedOn: string };
  Saved: { tab?: 'workers' | 'machines' | 'suppliers' } | undefined;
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
