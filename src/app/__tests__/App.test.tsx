import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react-native';
import { onlineManager } from '@tanstack/react-query';

import { Alert, Dimensions, type ScaledSize } from 'react-native';

import { resetDemoChats } from '@/features/chat/api/chatApi';
import { resetDemoCompanyDashboard } from '@/features/companyAccount/api/companyDashboardApi';
import { resetDemoContracts } from '@/features/contracts/api/contractsApi';
import {
  demoCompanyRegistration,
  resetDemoCompanyRegistrations,
} from '@/features/companyAccount/api/companyAccountApi';
import { resetDemoExpenses } from '@/features/expenses/api/expensesApi';
import { resetDemoJobs } from '@/features/jobs/api/jobsApi';
import { resetDemoLabour } from '@/features/labour/api/labourApi';
import { resetDemoMaterials } from '@/features/materials/api/materialsApi';
import {
  demoCompanyRequests,
  resetDemoCompanyRequests,
} from '@/features/network/api/requestsApi';
import { fetchProject, resetDemoCompanyPosts } from '@/features/network/api/networkApi';
import { useAlertSettingsStore } from '@/features/network/store/alertSettingsStore';
import { resetDemoNotifications } from '@/features/notifications/api/notificationsApi';
import { resetDemoProfiles } from '@/features/profile/api/profileApi';
import { resetDemoProvider } from '@/features/provider/api/providerApi';
import { useAvailabilityStore } from '@/features/provider/store/availabilityStore';
import { resetDemoPurchases } from '@/features/purchases/api/purchasesApi';
import { resetDemoBookings } from '@/features/rentals/api/rentalsApi';
import { resetDemoReports } from '@/features/reports/api/reportsApi';
import { demoReviewsWritten, resetDemoReviews } from '@/features/reviews/api/reviewsApi';
import { useSearchFiltersStore } from '@/features/search/store/searchFiltersStore';
import { useSavedStore } from '@/features/saved/store/savedStore';
import { addSite, resetDemoSites } from '@/features/sites/api/sitesApi';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';
import { toIsoDate } from '@/utils/date';

import App from '../App';
import { queryClient } from '../queryClient';

const SCREEN_TIMEOUT = { timeout: 3000 };

/** Welcome -> skip the intro slides -> phone and demo OTP -> pick a role. */
async function signInAs(phone: string, roleName: string) {
  await render(<App />);

  await fireEvent.press(await screen.findByText('Get started'));
  await fireEvent.press(await screen.findByText('Skip'));
  await logInAs(phone, roleName);
}

/** From the login screen: phone, demo OTP, then a role. */
async function logInAs(phone: string, roleName: string) {
  await fireEvent.changeText(await screen.findByLabelText('Mobile number'), phone);
  await fireEvent.press(screen.getByText('Send OTP'));
  await fireEvent.changeText(
    await screen.findByLabelText('Enter the 6-digit code'),
    '123456',
  );

  await fireEvent.press(await screen.findByText(roleName, {}, SCREEN_TIMEOUT));
  await fireEvent.press(screen.getByText(`Continue as ${roleName}`));
}

/** Fills the shared address section used by every signup form. */
async function fillAddress() {
  await fireEvent.changeText(screen.getByLabelText('Address'), 'Plot 14, Kumawat Colony');
  await fireEvent.changeText(screen.getByLabelText('City'), 'Jaipur');
  await fireEvent.changeText(screen.getByLabelText('Pincode'), '302012');
  await fireEvent.changeText(screen.getByLabelText('District'), 'Jaipur');
  await fireEvent.changeText(screen.getByLabelText('State'), 'Rajasthan');
}

/** Signs in as a new worker and fills the worker profile. */
async function signUpWorker(phone: string) {
  await signInAs(phone, 'Worker / Contractor');
  await fireEvent.changeText(
    await screen.findByLabelText('Full name', {}, SCREEN_TIMEOUT),
    'Ramesh Kumawat',
  );
  await fireEvent.press(screen.getByText('Mason'));
  await fireEvent.changeText(screen.getByLabelText('Daily rate'), '900');
  await fillAddress();
  await fireEvent.press(screen.getByText('Save profile'));
}

/** Registers a company in demo mode with the fewest steps, ending on its dashboard. */
async function registerCompany(phone: string) {
  await signInAs(phone, 'Company');
  await fireEvent.changeText(
    await screen.findByLabelText('Company name', {}, SCREEN_TIMEOUT),
    'Suryaveer Renewables Pvt Ltd',
  );
  await fireEvent.changeText(screen.getByLabelText('GSTIN'), '08ABCDE1234F1Z5');
  await fireEvent.changeText(screen.getByLabelText('Head office'), 'Jaipur');
  await fireEvent.press(screen.getByText('Solar'));
  await fireEvent.press(screen.getByText('Rajasthan'));
  await fireEvent.changeText(screen.getByLabelText('Name'), 'Rohit Agarwal');
  await fireEvent.changeText(
    screen.getByLabelText('Work email'),
    'rohit@suryaveer.example',
  );
  await fireEvent.press(screen.getByText('Next: Add officers'));
  await fireEvent.press(
    await screen.findByText('Submit for verification', {}, SCREEN_TIMEOUT),
  );
  await fireEvent.press(await screen.findByText('Go to home', {}, SCREEN_TIMEOUT));
  await screen.findByText('Quick actions', {}, SCREEN_TIMEOUT);
}

async function expectHome() {
  await waitFor(
    () => expect(screen.getByText(/All construction solutions/)).toBeTruthy(),
    SCREEN_TIMEOUT,
  );
}

/**
 * Walks the sign-up flow in demo mode for each role, through any signup form,
 * to Home. Catches screens that crash or links that go nowhere.
 */
describe('App sign-up flow (demo mode)', () => {
  // Stores live for the whole file, so start every test signed out.
  beforeEach(async () => {
    resetDemoJobs();
    resetDemoSites();
    resetDemoLabour();
    resetDemoMaterials();
    resetDemoExpenses();
    resetDemoReports();
    await resetDemoBookings();
    resetDemoProvider();
    await resetDemoPurchases();
    resetDemoNotifications();
    resetDemoReviews();
    resetDemoChats();
    resetDemoCompanyRequests();
    useAlertSettingsStore.setState({ byUser: {} });
    resetDemoProfiles();
    await resetDemoCompanyRegistrations();
    resetDemoCompanyDashboard();
    resetDemoContracts();
    resetDemoCompanyPosts();
    useSavedStore.setState({ byUser: {} });
    useSearchFiltersStore.getState().clearFilters();
    useAvailabilityStore.setState({ byUser: {} });
    useSessionStore.getState().clearSession();
    usePreferencesStore.setState({
      languageCode: null,
      hasCompletedOnboarding: false,
      homeMode: 'full',
    });
  });

  it('signs a customer in and opens a worker profile from Home', async () => {
    await signInAs('98290 41234', 'Customer');
    await expectHome();

    await fireEvent.press(await screen.findByText('Ramesh Kumawat', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Top rated')).toBeTruthy();

    // "See all" on reviews opens work photos and the rating breakdown.
    const seeAll = screen.getAllByText('See all');
    await fireEvent.press(seeAll[seeAll.length - 1]!);
    expect(
      await screen.findByText('Work photos and reviews', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.getByLabelText('5 stars: 104 reviews')).toBeTruthy();
    expect(screen.getByText('Showing the latest 2 reviews.')).toBeTruthy();
  }, 20000);

  it('narrows worker search with all filters', async () => {
    await signInAs('98290 41259', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByLabelText('Search'));
    await fireEvent.press(await screen.findByLabelText('Filters', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Plaster', {}, SCREEN_TIMEOUT));
    await fireEvent.press(screen.getByText('4.5★ & up'));
    expect(await screen.findByText('Show 2 workers', {}, SCREEN_TIMEOUT)).toBeTruthy();

    await fireEvent(screen.getByLabelText('Highest daily rate'), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    await fireEvent(screen.getByLabelText('Highest daily rate'), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(await screen.findByText('Show 2 workers', {}, SCREEN_TIMEOUT)).toBeTruthy();
    await fireEvent.press(screen.getByText('Show 2 workers'));

    expect(
      await screen.findByText('2 workers near you', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.getByLabelText('Filters · 3')).toBeTruthy();
  }, 30000);

  it('logs a company officer in with their work email', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('Get started'));
    await fireEvent.press(await screen.findByText('Skip'));
    await fireEvent.press(
      await screen.findByText('Company or officer? Log in with work email'),
    );

    // An email no company has added doesn't get in.
    await fireEvent.changeText(
      await screen.findByLabelText('Work email', {}, SCREEN_TIMEOUT),
      'stranger@example.com',
    );
    await fireEvent.press(screen.getByText('Send code'));
    await fireEvent.changeText(
      await screen.findByLabelText('Enter the 6-digit code', {}, SCREEN_TIMEOUT),
      '123456',
    );
    expect(
      await screen.findByText(
        'No company has added this email. Ask your company admin to add you.',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText('Change'));
    await fireEvent.changeText(
      screen.getByLabelText('Work email'),
      'Rohit.Agarwal@suryaveer.example',
    );
    await fireEvent.press(screen.getByText('Send code'));
    await fireEvent.changeText(
      await screen.findByLabelText('Enter the 6-digit code', {}, SCREEN_TIMEOUT),
      '123456',
    );

    expect(
      await screen.findByText(
        'Logged in as Rohit Agarwal · Procurement Head',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();
    expect(useSessionStore.getState().role).toBe('company_officer');

    // Companies have their own tabs: Projects lists theirs, Company is their profile.
    await fireEvent.press(screen.getByRole('tab', { name: 'Projects' }));
    expect(
      await screen.findByText('Bikaner Solar Block C', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Company' }));
    expect(
      await screen.findByText('rohit.agarwal@suryaveer.example', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
  }, 30000);

  it('asks a new worker for their profile before Home', async () => {
    await signInAs('98290 41235', 'Worker / Contractor');

    // Saving an empty form shows the errors instead of moving on.
    await fireEvent.press(await screen.findByText('Save profile', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Pick 1 to 5 skills')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Full name'), 'Ramesh Kumawat');
    await fireEvent.press(screen.getByText('Mason'));
    await fireEvent.changeText(screen.getByLabelText('Daily rate'), '900');
    await fillAddress();
    await fireEvent.press(screen.getByText('Save profile'));

    await expectHome();
  }, 20000);

  it('asks a new machine owner for their first machine before Home', async () => {
    await signInAs('98290 41236', 'Machine owner');

    await fireEvent.press(await screen.findByText('Save machine', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText(/Enter the number plate/)).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Model'), 'JCB 3DX Super');
    await fireEvent.changeText(screen.getByLabelText('Year'), '2021');
    await fireEvent.changeText(screen.getByLabelText('Number plate'), 'RJ 14 GB 4521');
    await fireEvent.changeText(screen.getByLabelText('Per hour'), '1100');
    await fireEvent.changeText(screen.getByLabelText('Per day'), '8500');
    await fireEvent.changeText(screen.getByLabelText('Operator name'), 'Sohan Lal');
    await fillAddress();
    await fireEvent.press(screen.getByText('Save machine'));

    await expectHome();
  }, 20000);

  it('asks a new supplier for their shop before Home', async () => {
    await signInAs('98290 41237', 'Supplier');

    await fireEvent.press(await screen.findByText('Save shop', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Pick at least one thing you sell')).toBeTruthy();

    await fireEvent.changeText(
      screen.getByLabelText('Shop name'),
      'Shree Balaji Building Material',
    );
    await fireEvent.changeText(screen.getByLabelText('Owner name'), 'Mahesh Agarwal');
    await fireEvent.press(screen.getByText('Cement'));
    await fillAddress();
    await fireEvent.press(screen.getByText('Save shop'));

    await expectHome();
  }, 20000);

  it('lets a customer post a job and hire someone who applied', async () => {
    await signInAs('98290 41238', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Post Job'));
    await fireEvent.press(await screen.findByText('Plumber'));
    await fireEvent.changeText(
      screen.getByLabelText('Work details'),
      'Kitchen sink line and two bathroom taps.',
    );
    await fireEvent.changeText(screen.getByLabelText('Site location'), 'Vaishali Nagar');
    await fireEvent.changeText(screen.getByLabelText('Amount'), '800');
    await fireEvent.press(screen.getByText('Post job'));

    // The new job shows first in My jobs, ahead of the sample jobs.
    expect(
      await screen.findByText(
        'Kitchen sink line and two bathroom taps.',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();

    const [hireRamesh] = screen.getAllByText('Hire');
    if (!hireRamesh) {
      throw new Error('Expected a Hire button on the sample job');
    }
    await fireEvent.press(hireRamesh);
    expect(
      await screen.findByText('Ramesh Kumawat is hired', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    // The hired screen opens a chat about the job.
    await fireEvent.press(screen.getByText('Chat with Ramesh'));
    expect(
      await screen.findByText(
        'Ramesh ji, can you start Monday with 2 more masons? Wall is 120 ft.',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();
    expect(screen.getByText('View job')).toBeTruthy();

    await fireEvent.changeText(
      screen.getByLabelText('Type a message...'),
      'Please bring the level too.',
    );
    await fireEvent.press(screen.getByLabelText('Send message'));
    expect(
      await screen.findByText('Please bring the level too.', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
  }, 25000);

  it('shows a site and adds a new one', async () => {
    await signInAs('98290 41239', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Sites'));
    await fireEvent.press(await screen.findByText('Kumawat Villa', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText(/^On budget/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Back'));

    await fireEvent.press(await screen.findByLabelText('Add a site'));
    await fireEvent.changeText(
      await screen.findByLabelText('Site name'),
      'Agarwal House',
    );
    await fireEvent.changeText(screen.getByLabelText('Address'), 'Plot 14, Pratap Nagar');
    await fireEvent.press(screen.getByLabelText('Start date'));
    const now = new Date();
    const fifteenth = new Date(now.getFullYear(), now.getMonth(), 15);
    await fireEvent.press(
      screen.getByLabelText(
        fifteenth.toLocaleDateString('en', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ),
    );
    await fireEvent.changeText(screen.getByLabelText('Budget'), '1800000');
    await fireEvent.press(screen.getByText('Save site'));

    // Saving opens the new site's overview.
    expect(await screen.findByText('Agarwal House', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getAllByText('Not started')).toHaveLength(4);
  }, 20000);

  it('marks attendance on a site and opens the wage tracker', async () => {
    await signInAs('98290 41240', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Sites'));
    await fireEvent.press(await screen.findByText('Kumawat Villa', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Labour'));

    // Today starts unmarked, so saving is off until something changes.
    const rameshMarks = await screen.findByLabelText(
      'Ramesh Kumawat',
      {},
      SCREEN_TIMEOUT,
    );
    await fireEvent.press(within(rameshMarks).getByText('Present'));
    await fireEvent.press(screen.getByText('Save attendance'));
    expect(await screen.findByText('Attendance saved', {}, SCREEN_TIMEOUT)).toBeTruthy();

    await fireEvent.press(screen.getByText('Wage tracker'));
    expect(await screen.findByText('Balance due', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('Per worker')).toBeTruthy();
  }, 20000);

  it('logs material on a site and opens its expenses', async () => {
    await signInAs('98290 41241', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Sites'));
    await fireEvent.press(await screen.findByText('Kumawat Villa', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Materials'));
    expect(
      await screen.findAllByText('Low stock, reorder', {}, SCREEN_TIMEOUT),
    ).toHaveLength(2);

    await fireEvent.press(screen.getByText('Add material received'));
    await fireEvent.changeText(await screen.findByLabelText('Quantity'), '40');
    await fireEvent.changeText(screen.getByLabelText('Supplier'), 'Shree Balaji');
    await fireEvent.changeText(screen.getByLabelText('Rate per bag'), '385');
    await fireEvent.press(screen.getByText('Save entry'));
    // 46 + 40 bags of cement is no longer low.
    await waitFor(
      () => expect(screen.getAllByText('Low stock, reorder')).toHaveLength(1),
      SCREEN_TIMEOUT,
    );

    await fireEvent.press(screen.getByText('Overview'));
    await fireEvent.press(await screen.findByText('See all expenses'));
    expect(
      await screen.findByText('Expenses this month', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.getAllByText('Materials').length).toBeGreaterThan(0);
  }, 20000);

  it('writes a daily report and takes the material used off the stock', async () => {
    await signInAs('98290 41242', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Sites'));
    await fireEvent.press(await screen.findByText('Kumawat Villa', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Daily report', {}, SCREEN_TIMEOUT));

    await fireEvent.changeText(
      await screen.findByLabelText('Work done', {}, SCREEN_TIMEOUT),
      'First floor slab shuttering finished.',
    );
    await fireEvent.press(screen.getByText('Add material used'));
    await fireEvent.press(screen.getByText('Cement'));
    await fireEvent.changeText(screen.getByLabelText('Quantity of Cement'), '14');
    await fireEvent.press(screen.getByText('Save report'));
    expect(await screen.findByText('Report saved', {}, SCREEN_TIMEOUT)).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Back'));
    await fireEvent.press(await screen.findByText('Materials'));
    // 46 bags of cement less the 14 used today.
    expect(await screen.findByText('32', {}, SCREEN_TIMEOUT)).toBeTruthy();
  }, 20000);

  it('books a machine for a site', async () => {
    await signInAs('98290 41243', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Sites'));
    await fireEvent.press(await screen.findByText('Kumawat Villa', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Machines'));
    expect(await screen.findByText('Confirmed', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('Requested')).toBeTruthy();

    await fireEvent.press(screen.getByText('Book a machine'));
    await fireEvent.press(
      await screen.findByText('JCB 3DX Super backhoe loader', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.press(await screen.findByText('Book now', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Total estimate', {}, SCREEN_TIMEOUT)).toBeTruthy();
    await fireEvent.press(screen.getByText('Request booking'));

    expect(
      await screen.findByText('Booking request sent', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Chat with Prakash Gurjar'));
    expect(
      await screen.findByLabelText('Call Prakash Gurjar', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
  }, 20000);

  it('lets a worker answer requests, send a quote and remind a customer', async () => {
    await signUpWorker('98290 41244');
    await expectHome();

    await fireEvent.press(await screen.findByText('4 new requests', {}, SCREEN_TIMEOUT));
    expect(
      await screen.findByText('Boundary wall · 3 masons needed', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    // Newest first: the job is the first card with Accept.
    await fireEvent.press(screen.getAllByText('Accept')[0]!);
    expect(await screen.findByText('Job accepted', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('₹900 a day')).toBeTruthy();
    expect(screen.getByText('Chat with Anil')).toBeTruthy();
    await fireEvent.press(screen.getByText('Back to requests'));
    expect(await screen.findByText('Accepted', {}, SCREEN_TIMEOUT)).toBeTruthy();

    await fireEvent.press(screen.getByText('Quotes · 1'));
    await fireEvent.press(screen.getByText('Send quote'));
    await fireEvent.press(await screen.findByText('Send quote · ₹0', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Name this item')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Item'), 'Tile laying labour');
    await fireEvent.changeText(screen.getByLabelText('Amount'), '6160');
    await fireEvent.press(screen.getByText('Send quote · ₹6,160'));
    expect(await screen.findByText(/^Quote sent to /, {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('₹6,160')).toBeTruthy();
    await fireEvent.press(screen.getByText('Back to requests'));
    expect(
      await screen.findByText('Quote sent · ₹6,160', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText('Earnings'));
    expect(await screen.findByText('Pending payments', {}, SCREEN_TIMEOUT)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Remind Anil Sharma'));
    expect(
      await screen.findByLabelText('Anil Sharma reminded', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
  }, 25000);

  it('asks shops for cement quotes from a site and orders the cheapest', async () => {
    await signInAs('98290 41245', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Sites'));
    await fireEvent.press(await screen.findByText('Kumawat Villa', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Materials'));
    await fireEvent.press(await screen.findByText('Get quotes', {}, SCREEN_TIMEOUT));

    await fireEvent.changeText(
      await screen.findByLabelText('Item', {}, SCREEN_TIMEOUT),
      'OPC 53 grade cement',
    );
    await fireEvent.changeText(screen.getByLabelText('Quantity'), '120');
    await fireEvent.press(
      await screen.findByText('Ask 5 shops for quotes', {}, SCREEN_TIMEOUT),
    );

    expect(
      await screen.findByText('3 quotes received · 2 more asked', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Accept quote')[0]!);

    expect(
      await screen.findByText(
        'Order placed with Shree Balaji Building Material',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Add to material log'));
    expect(await screen.findByText('Material received', {}, SCREEN_TIMEOUT)).toBeTruthy();
  }, 25000);
  it('opens a notification and rates the worker it asks about', async () => {
    await signInAs('98290 41247', 'Customer');
    await expectHome();

    await fireEvent.press(
      await screen.findByLabelText('Notifications, 4 new', {}, SCREEN_TIMEOUT),
    );
    expect(
      await screen.findByText('Wages due on Saturday', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Rate Hemraj Prajapat'));

    // Sending without stars asks for a rating first.
    await fireEvent.press(await screen.findByText('Submit review', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Pick from 1 to 5 stars')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('4 stars'));
    expect(await screen.findByText('Very good')).toBeTruthy();
    await fireEvent.press(screen.getByText('On time'));
    await fireEvent.press(screen.getByText('Submit review'));

    expect(await screen.findByText('Mark all read', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(demoReviewsWritten()).toEqual([
      expect.objectContaining({ rating: 4, tags: ['onTime'] }),
    ]);
  }, 25000);

  it('finds a company from Home and opens one of its projects', async () => {
    await signInAs('98290 41249', 'Customer');
    await expectHome();

    await fireEvent.press(await screen.findByText('Companies', {}, SCREEN_TIMEOUT));
    await fireEvent.changeText(
      await screen.findByLabelText('Company, city or project', {}, SCREEN_TIMEOUT),
      'Jaisalmer',
    );
    await fireEvent.press(
      await screen.findByText('Suryaveer Renewables Pvt Ltd', {}, SCREEN_TIMEOUT),
    );
    expect(
      await screen.findByText(/Authorised contacts/, {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText('Jaisalmer Solar Park, Phase 2'));
    expect(
      await screen.findByText(/What this project needs/, {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.getByText('Civil subcontract')).toBeTruthy();
    expect(screen.getByText('₹1,450 Cr')).toBeTruthy();
  }, 25000);

  it('applies for work on a project with a fleet and a rate', async () => {
    await signInAs('98290 41250', 'Customer');
    await expectHome();

    await fireEvent.press(
      await screen.findByText('All India Projects', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.press(
      await screen.findByText('Jaisalmer Solar Park, Phase 2', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.press(
      await screen.findByText('Apply for this work', {}, SCREEN_TIMEOUT),
    );

    // Nothing offered yet.
    await fireEvent.press(
      await screen.findByText('Send application', {}, SCREEN_TIMEOUT),
    );
    expect(await screen.findByText('Add at least one thing you can supply')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Machine owner'));
    const dumpers = await screen.findByLabelText(
      'How many Dumpers, 10 wheel you can supply',
    );
    const increment = { nativeEvent: { actionName: 'increment' } };
    await fireEvent(dumpers, 'accessibilityAction', increment);
    await fireEvent(dumpers, 'accessibilityAction', increment);
    await fireEvent.changeText(
      await screen.findByLabelText('Dumpers, 10 wheel: rate per month'),
      '1,45,000',
    );

    await fireEvent.press(screen.getByLabelText('Available from'));
    await fireEvent.press(screen.getByLabelText('Next'));
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() + 1, 15);
    await fireEvent.press(
      screen.getByLabelText(
        start.toLocaleDateString('en', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ),
    );
    await fireEvent.press(screen.getByText('Send application'));

    expect(await screen.findByText('Application sent', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(demoCompanyRequests().applications).toEqual([
      {
        projectId: 'pr-1',
        role: 'machineOwner',
        lines: [{ needId: 'pr-1-n2', quantity: 2, rate: 145000 }],
        availableFrom: toIsoDate(start),
      },
    ]);
  }, 30000);

  it('registers as a vendor and asks a company for a meeting', async () => {
    await signInAs('98290 41251', 'Customer');
    await expectHome();

    await fireEvent.press(await screen.findByText('Companies', {}, SCREEN_TIMEOUT));
    await fireEvent.press(
      await screen.findByText('Suryaveer Renewables Pvt Ltd', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.press(
      await screen.findByText('Register as vendor', {}, SCREEN_TIMEOUT),
    );

    await fireEvent.press(await screen.findByLabelText('Manpower', {}, SCREEN_TIMEOUT));
    await fireEvent.changeText(
      screen.getByLabelText('Business name'),
      'Gurjar Labour Supply',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Base location'),
      'Vaishali Nagar, Jaipur',
    );
    await fireEvent.changeText(screen.getByLabelText('Can work in'), 'Rajasthan');
    await fireEvent.press(screen.getByText('Send to company'));
    expect(
      await screen.findByText('Vendor request sent', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText('Back to company'));
    await fireEvent.press(await screen.findByText('Request meeting', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Video call', {}, SCREEN_TIMEOUT));
    await fireEvent.press(screen.getByLabelText('Preferred date'));
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    if (tomorrow.getMonth() !== now.getMonth()) {
      await fireEvent.press(screen.getByLabelText('Next'));
    }
    await fireEvent.press(
      screen.getByLabelText(
        tomorrow.toLocaleDateString('en', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ),
    );
    await fireEvent.press(screen.getByText('Send request'));

    expect(
      await screen.findByText('Meeting request sent', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    const { vendorRequests, meetingRequests } = demoCompanyRequests();
    expect(vendorRequests).toEqual([
      expect.objectContaining({ companyId: 'co-1', supplies: ['manpower'] }),
    ]);
    expect(meetingRequests).toEqual([
      expect.objectContaining({
        companyId: 'co-1',
        contactId: 'co-1-c1',
        mode: 'video',
        date: toIsoDate(tomorrow),
      }),
    ]);
  }, 30000);

  it('lists live requirements and narrows them with alert settings', async () => {
    await signInAs('98290 41252', 'Customer');
    await expectHome();

    // The second "See all" on Home is the one next to Live requirements.
    await screen.findByText('Live requirements', {}, SCREEN_TIMEOUT);
    const seeAll = screen.getAllByText('See all');
    const liveSeeAll = seeAll[1];
    if (!liveSeeAll) {
      throw new Error('Expected See all next to Live requirements');
    }
    await fireEvent.press(liveSeeAll);
    expect(
      await screen.findByText('Dumpers, 10 wheel · 10 needed', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Alert settings'));
    await fireEvent(await screen.findByLabelText('Vehicles'), 'valueChange', false);
    await fireEvent.press(screen.getByText('Save settings'));

    expect(
      await screen.findByText('Hydra crane, 14 tonne · 6 needed', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.queryByText('Dumpers, 10 wheel · 10 needed')).toBeNull();
  }, 25000);

  it('filters tenders and finds an officer in the directory', async () => {
    await signInAs('98290 41253', 'Customer');
    await expectHome();

    await fireEvent.press(await screen.findByText('Tender & BOQ', {}, SCREEN_TIMEOUT));
    expect(
      await screen.findByText('Civil works, 80 MW solar block', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Work orders'));
    expect(
      await screen.findByText('Wind tower foundations, 25 nos', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.queryByText('Civil works, 80 MW solar block')).toBeNull();

    await fireEvent.press(screen.getByLabelText('Back'));
    await fireEvent.press(
      await screen.findByText('Company Directory', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.press(
      await screen.findByLabelText('Project Manager', {}, SCREEN_TIMEOUT),
    );
    expect(await screen.findByText('Project Manager · 3')).toBeTruthy();

    const [meetVikram] = screen.getAllByText('Request meeting');
    if (!meetVikram) {
      throw new Error('Expected a Request meeting button');
    }
    await fireEvent.press(meetVikram);
    expect(await screen.findByText('How to meet', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('Vikram Singh Shekhawat')).toBeTruthy();
  }, 25000);

  it('edits the profile and shows the new name', async () => {
    await signInAs('98290 41254', 'Customer');
    await expectHome();

    await fireEvent.press(await screen.findByText('Profile', {}, SCREEN_TIMEOUT));
    await fireEvent.press(
      await screen.findByLabelText('Edit profile', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.changeText(
      await screen.findByLabelText('Name', {}, SCREEN_TIMEOUT),
      'A',
    );
    await fireEvent.press(screen.getByText('Save changes'));
    expect(await screen.findByText('Enter your name')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Name'), 'Anil Sharma');
    await fireEvent.changeText(screen.getByLabelText('Area'), 'Mansarovar, Jaipur');
    await fireEvent.press(screen.getByText('Save changes'));

    expect(await screen.findByText('Anil Sharma', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText(/Mansarovar, Jaipur/)).toBeTruthy();
  }, 25000);

  it('shows the offline strip under the header while offline', async () => {
    await signInAs('98290 41255', 'Customer');
    await expectHome();

    await act(() => onlineManager.setOnline(false));
    expect(
      await screen.findByText("You're offline. Showing what was already loaded."),
    ).toBeTruthy();
    await act(() => onlineManager.setOnline(true));
    await waitFor(() =>
      expect(
        screen.queryByText("You're offline. Showing what was already loaded."),
      ).toBeNull(),
    );
  }, 20000);

  it('registers a company, then shortlists a vendor and posts a requirement', async () => {
    await signInAs('98290 41256', 'Company');

    await fireEvent.changeText(
      await screen.findByLabelText('Company name', {}, SCREEN_TIMEOUT),
      'Suryaveer Renewables Pvt Ltd',
    );
    await fireEvent.changeText(screen.getByLabelText('GSTIN'), '08abcde1234f1z5');
    await fireEvent.changeText(
      screen.getByLabelText('Head office'),
      'Malviya Nagar, Jaipur',
    );
    await fireEvent.press(screen.getByText('Solar'));
    await fireEvent.press(screen.getByText('Rajasthan'));
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Rohit Agarwal');
    await fireEvent.changeText(
      screen.getByLabelText('Work email'),
      'procurement@suryaveer.example',
    );
    await fireEvent.press(screen.getByText('Next: Add officers'));

    await fireEvent.press(
      await screen.findByText('Add another officer', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.changeText(
      await screen.findByLabelText('Name'),
      'Vikram Singh Shekhawat',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Work email'),
      'procurement@suryaveer.example',
    );
    await fireEvent.press(screen.getByText('Submit for verification'));
    expect(await screen.findByText('Each officer needs their own email')).toBeTruthy();

    await fireEvent.changeText(
      screen.getByLabelText('Work email'),
      'pm@suryaveer.example',
    );
    await fireEvent.press(screen.getByText('Submit for verification'));
    expect(
      await screen.findByText('Company sent for verification', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    const userId = useSessionStore.getState().user?.id ?? '';
    expect(await demoCompanyRegistration(userId)).toMatchObject({
      gstin: '08ABCDE1234F1Z5',
      sectors: ['solar'],
      officers: [
        { name: 'Rohit Agarwal', level: 'procurementHead', listed: true },
        { name: 'Vikram Singh Shekhawat', email: 'pm@suryaveer.example', listed: false },
      ],
    });

    await fireEvent.press(screen.getByText('Go to home'));
    expect(
      await screen.findByText(
        'Logged in as Rohit Agarwal · Procurement Head',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();
    expect(screen.getByText('Suryaveer Renewables Pvt Ltd')).toBeTruthy();

    // Shortlisting a vendor takes them off the waiting list.
    await fireEvent.press(
      await screen.findByLabelText('Shortlist Gurjar Earthmovers', {}, SCREEN_TIMEOUT),
    );
    await waitFor(
      () => expect(screen.queryByText('Gurjar Earthmovers')).toBeNull(),
      SCREEN_TIMEOUT,
    );

    // The middle tab posts a requirement on one of the company's projects.
    await fireEvent.press(screen.getByLabelText('Post need'));
    await fireEvent.press(screen.getByText('Post and send alerts'));
    expect(await screen.findByText('Pick a project')).toBeTruthy();

    await fireEvent.press(screen.getByText('Bikaner Solar Block C'));
    expect(screen.getByLabelText('Site location').props.value).toBe('Bikaner');
    await fireEvent(
      screen.getByLabelText('How many Labour and helpers'),
      'accessibilityAction',
      {
        nativeEvent: { actionName: 'increment' },
      },
    );
    await fireEvent(screen.getByLabelText('How many Dumpers'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    await fireEvent.press(screen.getByLabelText('Start date'));
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    if (tomorrow.getMonth() !== now.getMonth()) {
      await fireEvent.press(screen.getByLabelText('Next'));
    }
    await fireEvent.press(
      screen.getByLabelText(
        tomorrow.toLocaleDateString('en', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ),
    );
    await fireEvent.changeText(screen.getByLabelText('Labour rate a day, from'), '650');
    await fireEvent.changeText(screen.getByLabelText('Up to'), '750');
    await fireEvent.press(screen.getByText('Post and send alerts'));

    expect(
      await screen.findByText('Requirement posted', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.getByText('1 labour')).toBeTruthy();
    expect(screen.getByText('1 dumper')).toBeTruthy();
    const posted = await fetchProject('pr-2');
    expect(posted?.needs.slice(0, 2)).toEqual([
      expect.objectContaining({
        kind: 'labour',
        title: 'Labour and helpers',
        quantity: 1,
        detail: expect.stringMatching(
          /^₹650 to ₹750 a day · From .* for 3 months · Bikaner · Bills paid in 30 days$/,
        ),
      }),
      expect.objectContaining({ kind: 'vehicle', title: 'Dumpers', rateUnit: 'month' }),
    ]);

    await fireEvent.press(screen.getByText('Go to dashboard'));
    expect(await screen.findByText('Quick actions', {}, SCREEN_TIMEOUT)).toBeTruthy();
  }, 40000);

  it('lets a company review a work order and approve its bill', async () => {
    await registerCompany('98290 41257');

    // The Contracts shortcut jumps to the company's Contracts tab.
    await fireEvent.press(screen.getByRole('button', { name: 'Contracts' }));
    expect(screen.getByRole('tab', { name: 'Contracts', selected: true })).toBeTruthy();
    await fireEvent.press(
      await screen.findByText('Dumpers, 6 nos · Gurjar Earthmovers', {}, SCREEN_TIMEOUT),
    );
    expect(
      await screen.findByText(/INV-2412-0458 · waiting for approval/, {}, SCREEN_TIMEOUT),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText('Review bill INV-2412-0458'));
    expect(
      await screen.findByLabelText('Vendor receives, ₹10,06,068', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Approve bill'));

    expect(await screen.findByText('Bill approved', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('₹10,26,600')).toBeTruthy();

    await fireEvent.press(screen.getByText('Back to contracts'));
    expect(await screen.findByText('Approved', {}, SCREEN_TIMEOUT)).toBeTruthy();
  }, 40000);

  it('lets a company publish a tender and find it on Tender & BOQ', async () => {
    await registerCompany('98290 41258');

    await fireEvent.press(screen.getByLabelText('Upload tender'));
    await fireEvent.press(await screen.findByText('Publish tender', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Enter a title')).toBeTruthy();

    await fireEvent.press(screen.getByText('BOQ only'));
    await fireEvent.changeText(screen.getByLabelText('Title'), 'BOQ, cable trenching');
    await fireEvent.press(screen.getByText('Bikaner Solar Block C'));
    await fireEvent.changeText(screen.getByLabelText('Value in crore'), '6.5');
    await fireEvent.press(screen.getByLabelText('Last date'));
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    if (tomorrow.getMonth() !== now.getMonth()) {
      await fireEvent.press(screen.getByLabelText('Next'));
    }
    await fireEvent.press(
      screen.getByLabelText(
        tomorrow.toLocaleDateString('en', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ),
    );
    await fireEvent.press(screen.getByText('Publish tender'));

    expect(await screen.findByText('Tender published', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('₹6.5 Cr')).toBeTruthy();
    await fireEvent.press(screen.getByText('See all tenders'));
    expect(
      await screen.findByText('BOQ, cable trenching', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
  }, 40000);

  it('goes back from every signup form to the role screen', async () => {
    await signInAs('98290 41260', 'Worker / Contractor');
    const forms = [
      { save: 'Save profile', next: 'Machine owner' },
      { save: 'Save machine', next: 'Supplier' },
      { save: 'Save shop', next: 'Company' },
      { save: 'Next: Add officers', next: 'Customer' },
    ];
    for (const { save, next } of forms) {
      await screen.findByText(save, {}, SCREEN_TIMEOUT);
      await fireEvent.press(screen.getByLabelText('Back'));
      await fireEvent.press(await screen.findByText(next, {}, SCREEN_TIMEOUT));
      await fireEvent.press(screen.getByText(`Continue as ${next}`));
    }
    await expectHome();
  }, 30000);

  it('sends a phone user who picks officer to the work email login', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await signInAs('98290 41261', 'Customer');
    await expectHome();
    await fireEvent.press(screen.getByRole('tab', { name: 'Profile' }));
    await fireEvent.press(
      await screen.findByLabelText('Switch role', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.press(await screen.findByText('Company officer', {}, SCREEN_TIMEOUT));
    expect(screen.queryByText('Continue as Company officer')).toBeNull();
    await fireEvent.press(screen.getByText('Company login'));

    const buttons = alert.mock.calls[0]?.[2];
    alert.mockRestore();
    await act(async () =>
      buttons?.find(button => button.text === 'Log out')?.onPress?.(),
    );
    expect(
      await screen.findByText(
        'Company or officer? Log in with work email',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();
    expect(useSessionStore.getState().role).toBeNull();
  }, 20000);

  it('lets a company whose registration is gone sign up again', async () => {
    await registerCompany('98290 41262');
    await resetDemoCompanyRegistrations();
    await act(() => queryClient.resetQueries());

    expect(
      await screen.findByText(
        "We couldn't find your company account",
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Projects' }));
    const [signUpAgain] = await screen.findAllByRole(
      'button',
      { name: 'Register your company' },
      SCREEN_TIMEOUT,
    );
    await fireEvent.press(signUpAgain!);
    expect(
      await screen.findByText('Next: Add officers', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
  }, 30000);

  it('finds machines and materials from Home and Search', async () => {
    await signInAs('98290 41263', 'Customer');
    await expectHome();
    await screen.findByText('Suppliers near you', {}, SCREEN_TIMEOUT);

    // Live requirements, workers, machines and suppliers each have a "See all".
    const seeAll = screen.getAllByText('See all');
    await fireEvent.press(seeAll[seeAll.length - 2]!);
    expect(
      await screen.findByText('Water tanker 6,000 litres', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Back'));
    await fireEvent.press(seeAll[seeAll.length - 1]!);
    expect(
      await screen.findByText('Browse by category', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Back'));

    await fireEvent.press(screen.getByRole('tab', { name: 'Search' }));
    const searchBox = await screen.findByPlaceholderText(
      'Search mason, plumber, electrician…',
      {},
      SCREEN_TIMEOUT,
    );
    await fireEvent.changeText(searchBox, 'JCB');
    expect(
      await screen.findByLabelText('JCB 3DX Super backhoe loader', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.queryByText('No workers match')).toBeNull();

    await fireEvent.changeText(searchBox, 'steel');
    await fireEvent.press(
      await screen.findByLabelText('Steel / TMT', {}, SCREEN_TIMEOUT),
    );
    expect(
      await screen.findByPlaceholderText(
        'For example, 12 mm TMT bars',
        {},
        SCREEN_TIMEOUT,
      ),
    ).toBeTruthy();
  }, 30000);

  it('applies for a tender with a price', async () => {
    await signInAs('98290 41264', 'Customer');
    await expectHome();
    await fireEvent.press(await screen.findByText('Tender & BOQ', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Subcontracts', {}, SCREEN_TIMEOUT));
    await waitFor(
      () => expect(screen.getAllByText('Apply')).toHaveLength(1),
      SCREEN_TIMEOUT,
    );
    await fireEvent.press(screen.getByText('Apply'));

    await fireEvent.press(
      await screen.findByText('Send application', {}, SCREEN_TIMEOUT),
    );
    expect(await screen.findByText('Enter your price in crore')).toBeTruthy();
    expect(screen.getByText('Pick the day you can start')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Your price in crore'), '8.2');
    const today = new Date();
    await fireEvent.press(screen.getByLabelText('Available from'));
    await fireEvent.press(
      screen.getByLabelText(
        today.toLocaleDateString('en', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      ),
    );
    await fireEvent.press(screen.getByText('Send application'));
    expect(await screen.findByText('Application sent', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('Pipe rack fabrication')).toBeTruthy();
    expect(demoCompanyRequests().tenderApplications).toEqual([
      { tenderId: 'td-3', priceCrore: 8.2, availableFrom: toIsoDate(today) },
    ]);
    expect(demoCompanyRequests().applications).toEqual([]);
  }, 30000);

  it('lists a machine booked from Home and a material order in Profile', async () => {
    await signInAs('98290 41265', 'Customer');
    await expectHome();

    await fireEvent.press(screen.getByText('Vehicles & Machines'));
    await fireEvent.press(
      await screen.findByText('Water tanker 6,000 litres', {}, SCREEN_TIMEOUT),
    );
    await fireEvent.press(await screen.findByText('Book now', {}, SCREEN_TIMEOUT));
    await fireEvent.changeText(
      await screen.findByLabelText('Where to bring it', {}, SCREEN_TIMEOUT),
      'Plot 9, Tonk Road',
    );
    await fireEvent.press(screen.getByText('Request booking'));
    await fireEvent.press(await screen.findByText('Back to home', {}, SCREEN_TIMEOUT));

    await fireEvent.press(await screen.findByText('Raw Materials', {}, SCREEN_TIMEOUT));
    await fireEvent.changeText(
      await screen.findByLabelText('Item', {}, SCREEN_TIMEOUT),
      'OPC 53 grade cement',
    );
    await fireEvent.changeText(screen.getByLabelText('Quantity'), '50');
    await fireEvent.changeText(screen.getByLabelText('Deliver to'), 'Plot 9, Tonk Road');
    await fireEvent.press(
      await screen.findByText('Ask 5 shops for quotes', {}, SCREEN_TIMEOUT),
    );
    await screen.findByText('3 quotes received · 2 more asked', {}, SCREEN_TIMEOUT);
    await fireEvent.press(screen.getAllByText('Accept quote')[0]!);
    await fireEvent.press(await screen.findByText('Back to home', {}, SCREEN_TIMEOUT));

    await fireEvent.press(await screen.findByRole('tab', { name: 'Profile' }));
    await fireEvent.press(
      await screen.findByText('My machine bookings', {}, SCREEN_TIMEOUT),
    );
    expect(
      await screen.findByText('Tata 1109 · Ganesh Water Supply', {}, SCREEN_TIMEOUT),
    ).toBeTruthy();
    expect(screen.getByText('Plot 9, Tonk Road')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Back'));

    await fireEvent.press(
      await screen.findByText('My material orders', {}, SCREEN_TIMEOUT),
    );
    expect(await screen.findByText('Ordered', {}, SCREEN_TIMEOUT)).toBeTruthy();
    await fireEvent.press(screen.getByText('OPC 53 grade cement'));
    expect(await screen.findByText('Compare quotes', {}, SCREEN_TIMEOUT)).toBeTruthy();
  }, 40000);

  it('shows the next user nothing of the one who logged out', async () => {
    await signInAs('98290 41266', 'Customer');
    await expectHome();
    const firstUser = useSessionStore.getState().user!.id;
    await addSite(firstUser, {
      name: 'Private Villa',
      address: 'Plot 14, Pratap Nagar',
      workType: 'house',
      floorsAboveGround: 1,
      startDate: toIsoDate(new Date()),
      budget: 1800000,
    });
    await fireEvent.press(screen.getByRole('tab', { name: 'Sites' }));
    expect(await screen.findByText('Private Villa', {}, SCREEN_TIMEOUT)).toBeTruthy();
    useAvailabilityStore.getState().setAvailable(firstUser, false);
    useSearchFiltersStore.setState(state => ({
      filters: { ...state.filters, verifiedOnly: true },
    }));

    await act(() => useSessionStore.getState().clearSession());
    expect(queryClient.getQueryCache().getAll()).toEqual([]);

    await logInAs('98290 41267', 'Machine owner');
    await act(() => useSessionStore.getState().markSignupComplete('machine_owner'));
    await fireEvent.press(await screen.findByRole('tab', { name: 'Sites' }));
    expect(await screen.findByText('Kumawat Villa', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.queryByText('Private Villa')).toBeNull();
    expect(useSearchFiltersStore.getState().filters.verifiedOnly).toBe(false);

    await fireEvent.press(screen.getByRole('tab', { name: 'Home' }));
    await fireEvent.press(await screen.findByLabelText(/^Requests/, {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Available', {}, SCREEN_TIMEOUT)).toBeTruthy();
  }, 30000);

  it('saves a worker and finds them in Saved', async () => {
    await signInAs('98290 41248', 'Customer');
    await expectHome();

    await fireEvent.press(await screen.findByText('Ramesh Kumawat', {}, SCREEN_TIMEOUT));
    await fireEvent.press(
      await screen.findByLabelText('Save Ramesh Kumawat', {}, SCREEN_TIMEOUT),
    );
    expect(await screen.findByLabelText('Remove Ramesh Kumawat from saved')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Back'));
    await fireEvent.press(await screen.findByText('Profile', {}, SCREEN_TIMEOUT));
    await fireEvent.press(await screen.findByText('Saved', {}, SCREEN_TIMEOUT));
    expect(await screen.findByText('Workers · 1', {}, SCREEN_TIMEOUT)).toBeTruthy();
    expect(screen.getByText('Ramesh Kumawat')).toBeTruthy();
  }, 25000);
});

/**
 * The same flows on the smallest phones still sold (320 × 568 dp) with the
 * largest text we allow, and on a tablet. Jest doesn't lay screens out, so this
 * catches size-dependent code that crashes or hides a step, not overlaps.
 */
describe('App on small and large screens', () => {
  const original = Dimensions.get('window');

  const useWindow = (window: ScaledSize) => Dimensions.set({ window, screen: window });

  beforeEach(async () => {
    resetDemoSites();
    resetDemoMaterials();
    await resetDemoPurchases();
    useSessionStore.getState().clearSession();
    usePreferencesStore.setState({
      languageCode: null,
      hasCompletedOnboarding: false,
      homeMode: 'full',
    });
  });

  afterEach(() => useWindow(original));

  it.each([
    [
      'a small phone with large text',
      { width: 320, height: 568, scale: 2, fontScale: 1.35 },
    ],
    ['a tablet', { width: 1280, height: 800, scale: 2, fontScale: 1 }],
  ])(
    'signs in and asks for quotes on %s',
    async (_, window) => {
      useWindow(window);
      await signInAs('98290 41246', 'Customer');
      await expectHome();

      await fireEvent.press(screen.getByText('Raw Materials'));
      expect(
        await screen.findByText('Browse by category', {}, SCREEN_TIMEOUT),
      ).toBeTruthy();
      expect(
        await screen.findByText('Ask 5 shops for quotes', {}, SCREEN_TIMEOUT),
      ).toBeTruthy();
    },
    25000,
  );
});
