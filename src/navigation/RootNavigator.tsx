import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { CompanyLoginScreen, LoginScreen, RoleSelectScreen } from '@/features/auth';
import { ChatScreen } from '@/features/chat';
import { CompanySignupScreen, UploadTenderScreen } from '@/features/companyAccount';
import { BillingScreen, ContractsScreen, WorkOrderScreen } from '@/features/contracts';
import { AddExpenseScreen, SiteExpensesScreen } from '@/features/expenses';
import { MyJobsScreen, WorkerHiredScreen } from '@/features/jobs';
import {
  AddAdvanceScreen,
  AddSiteWorkerScreen,
  WageTrackerScreen,
} from '@/features/labour';
import { LanguageScreen, LanguageSheetScreen } from '@/features/language';
import { OnboardingScreen, WelcomeScreen } from '@/features/onboarding';
import { MachineSignupScreen } from '@/features/machines';
import { MaterialReceivedScreen } from '@/features/materials';
import {
  AlertSettingsScreen,
  ApplyForTenderScreen,
  ApplyForWorkScreen,
  CompaniesScreen,
  CompanyProfileScreen,
  DepartmentsScreen,
  DirectoryScreen,
  LiveRequirementsScreen,
  ProjectDetailScreen,
  ProjectsScreen,
  RequestMeetingScreen,
  TendersScreen,
  VendorRegistrationScreen,
} from '@/features/network';
import { NotificationsScreen } from '@/features/notifications';
import { EditProfileScreen } from '@/features/profile';
import {
  EarningsScreen,
  RequestAcceptedScreen,
  RequestsInboxScreen,
  SendQuoteScreen,
} from '@/features/provider';
import {
  BookingSentScreen,
  MachineBookingScreen,
  MachineListScreen,
  MachineProfileScreen,
  MyBookingsScreen,
} from '@/features/rentals';
import {
  CompareQuotesScreen,
  MaterialsScreen,
  MyMaterialOrdersScreen,
  OrderPlacedScreen,
} from '@/features/purchases';
import { DailyReportScreen } from '@/features/reports';
import { RateReviewScreen } from '@/features/reviews';
import { SavedScreen } from '@/features/saved';
import { SearchFiltersScreen } from '@/features/search';
import { AddSiteScreen, SiteOverviewScreen } from '@/features/sites';
import { SupplierSignupScreen } from '@/features/suppliers';
import {
  WorkerProfileScreen,
  WorkerReviewsScreen,
  WorkerSignupScreen,
} from '@/features/workers';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';
import { roleNeedsSignup } from '@/types/user';

import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Which screens exist depends on the session, so signed-out users can't reach
 * Home and signed-in users can't go back to Login:
 *   signed out          -> welcome, language, intro slides, login (phone, or work
 *                          email for company officers)
 *   signed in, no role  -> role selection
 *   role with a signup form not yet filled in -> that form
 *     (worker profile, machine listing or supplier shop)
 *   signed in with role -> main tabs
 * Returning users who already saw the intro start at Login.
 *
 * A screen name must not appear in two of these sets, or the user stays on it
 * when the session changes. That is why changing role later uses SwitchRole.
 */
export function RootNavigator() {
  const user = useSessionStore(state => state.user);
  const role = useSessionStore(state => state.role);
  const completedSignups = useSessionStore(state => state.completedSignups);
  const needsSignup =
    role !== null && roleNeedsSignup(role) && !completedSignups.includes(role);
  const hasCompletedOnboarding = usePreferencesStore(
    state => state.hasCompletedOnboarding,
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        statusBarStyle: 'light',
      }}
    >
      {!user ? (
        hasCompletedOnboarding ? (
          <Stack.Group>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="CompanyLogin" component={CompanyLoginScreen} />
            <Stack.Screen name="Language" component={LanguageScreen} />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Language" component={LanguageScreen} />
            <Stack.Screen
              name="Onboarding"
              component={OnboardingScreen}
              options={{ statusBarStyle: 'dark' }}
            />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="CompanyLogin" component={CompanyLoginScreen} />
          </Stack.Group>
        )
      ) : !role ? (
        <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
      ) : needsSignup ? (
        role === 'worker' ? (
          <Stack.Screen name="WorkerSignup" component={WorkerSignupScreen} />
        ) : role === 'machine_owner' ? (
          <Stack.Screen name="MachineSignup" component={MachineSignupScreen} />
        ) : role === 'company' ? (
          <Stack.Screen name="CompanySignup" component={CompanySignupScreen} />
        ) : (
          <Stack.Screen name="SupplierSignup" component={SupplierSignupScreen} />
        )
      ) : (
        <Stack.Group>
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen name="Language" component={LanguageScreen} />
          <Stack.Screen name="SwitchRole" component={RoleSelectScreen} />
          <Stack.Screen name="WorkerProfile" component={WorkerProfileScreen} />
          <Stack.Screen name="WorkerReviews" component={WorkerReviewsScreen} />
          <Stack.Screen name="MyJobs" component={MyJobsScreen} />
          <Stack.Screen name="AddSite" component={AddSiteScreen} />
          <Stack.Screen name="SiteOverview" component={SiteOverviewScreen} />
          <Stack.Screen name="WageTracker" component={WageTrackerScreen} />
          <Stack.Screen name="AddAdvance" component={AddAdvanceScreen} />
          <Stack.Screen name="AddSiteWorker" component={AddSiteWorkerScreen} />
          <Stack.Screen name="MaterialReceived" component={MaterialReceivedScreen} />
          <Stack.Screen name="SiteExpenses" component={SiteExpensesScreen} />
          <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
          <Stack.Screen name="DailyReport" component={DailyReportScreen} />
          <Stack.Screen name="MachineList" component={MachineListScreen} />
          <Stack.Screen name="MachineProfile" component={MachineProfileScreen} />
          <Stack.Screen name="MachineBooking" component={MachineBookingScreen} />
          <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
          <Stack.Screen name="Requests" component={RequestsInboxScreen} />
          <Stack.Screen name="SendQuote" component={SendQuoteScreen} />
          <Stack.Screen name="RequestAccepted" component={RequestAcceptedScreen} />
          <Stack.Screen name="Earnings" component={EarningsScreen} />
          <Stack.Screen name="Materials" component={MaterialsScreen} />
          <Stack.Screen name="CompareQuotes" component={CompareQuotesScreen} />
          <Stack.Screen name="MyMaterialOrders" component={MyMaterialOrdersScreen} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} />
          <Stack.Screen
            name="SearchFilters"
            component={SearchFiltersScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen name="Contracts" component={ContractsScreen} />
          <Stack.Screen name="WorkOrder" component={WorkOrderScreen} />
          <Stack.Screen name="Billing" component={BillingScreen} />
          <Stack.Screen name="UploadTender" component={UploadTenderScreen} />
          <Stack.Screen name="RateReview" component={RateReviewScreen} />
          <Stack.Screen name="Saved" component={SavedScreen} />
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen name="Departments" component={DepartmentsScreen} />
          <Stack.Screen name="Companies" component={CompaniesScreen} />
          <Stack.Screen name="CompanyProfile" component={CompanyProfileScreen} />
          <Stack.Screen name="Projects" component={ProjectsScreen} />
          <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} />
          <Stack.Screen name="ApplyForWork" component={ApplyForWorkScreen} />
          <Stack.Screen name="ApplyForTender" component={ApplyForTenderScreen} />
          <Stack.Screen name="VendorRegistration" component={VendorRegistrationScreen} />
          <Stack.Screen name="RequestMeeting" component={RequestMeetingScreen} />
          <Stack.Screen name="LiveRequirements" component={LiveRequirementsScreen} />
          <Stack.Screen name="AlertSettings" component={AlertSettingsScreen} />
          <Stack.Screen name="Tenders" component={TendersScreen} />
          <Stack.Screen name="Directory" component={DirectoryScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen
            name="OrderPlaced"
            component={OrderPlacedScreen}
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen
            name="BookingSent"
            component={BookingSentScreen}
            options={{ gestureEnabled: false }}
          />
          <Stack.Screen
            name="WorkerHired"
            component={WorkerHiredScreen}
            options={{ gestureEnabled: false }}
          />
        </Stack.Group>
      )}
      <Stack.Screen
        name="LanguageSheet"
        component={LanguageSheetScreen}
        options={{ presentation: 'transparentModal', animation: 'fade' }}
      />
    </Stack.Navigator>
  );
}
