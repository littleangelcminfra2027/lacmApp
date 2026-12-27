import {
  resetDemoCompanyRegistrations,
  saveCompanyRegistration,
} from '../api/companyAccountApi';
import {
  decideVendorApplication,
  fetchCompanyDashboard,
  findOfficerAccount,
  resetDemoCompanyDashboard,
} from '../api/companyDashboardApi';
import { EMPTY_COMPANY_SIGNUP } from '../schemas/companySignupSchema';

const USER_ID = 'company-user';

describe('companyDashboardApi (demo)', () => {
  beforeEach(async () => {
    await resetDemoCompanyRegistrations();
    resetDemoCompanyDashboard();
  });

  it('has no dashboard before the company registers', async () => {
    expect(await fetchCompanyDashboard({ id: USER_ID })).toBeNull();
  });

  it('still knows a registered company after the app restarts', async () => {
    await saveCompanyRegistration(USER_ID, '+919829041256', {
      ...EMPTY_COMPANY_SIGNUP,
      companyName: 'Suryaveer Renewables Pvt Ltd',
      officers: [
        {
          name: 'Rohit Agarwal',
          level: 'procurementHead',
          email: 'procurement@suryaveer.example',
          listed: true,
        },
      ],
    });

    // Fresh copies of the modules hold nothing in memory, like a new launch.
    // Only the phone's storage is the same.
    const phoneStorage =
      jest.requireActual<typeof import('@/services/storage')>('@/services/storage');
    await jest.isolateModulesAsync(async () => {
      jest.doMock('@/services/storage', () => phoneStorage);
      const restarted = jest.requireActual<typeof import('../api/companyDashboardApi')>(
        '../api/companyDashboardApi',
      );
      const dashboard = await restarted.fetchCompanyDashboard({ id: USER_ID });
      expect(dashboard?.account.name).toBe('Suryaveer Renewables Pvt Ltd');
    });
    jest.dontMock('@/services/storage');
  });

  it('links a registered company to the sample company', async () => {
    await saveCompanyRegistration(USER_ID, '+919829041256', {
      ...EMPTY_COMPANY_SIGNUP,
      companyName: 'Suryaveer Renewables Pvt Ltd',
      officers: [
        {
          name: 'Rohit Agarwal',
          level: 'procurementHead',
          email: 'procurement@suryaveer.example',
          listed: true,
        },
      ],
    });

    const dashboard = await fetchCompanyDashboard({ id: USER_ID });
    expect(dashboard?.account).toEqual({
      name: 'Suryaveer Renewables Pvt Ltd',
      status: 'approved',
      companyId: 'co-1',
      officerName: 'Rohit Agarwal',
      officerLevel: 'procurementHead',
    });
    expect(dashboard?.vendorApplications.map(application => application.id)).toEqual([
      'va-1',
      'va-2',
    ]);

    // An officer the company added logs in with their work email instead.
    const officer = await fetchCompanyDashboard({
      id: 'officer-user',
      email: 'procurement@suryaveer.example',
    });
    expect(officer?.account.officerName).toBe('Rohit Agarwal');
    expect(await findOfficerAccount('stranger@example.com')).toBeNull();

    await decideVendorApplication('va-1', 'declined');
    const after = await fetchCompanyDashboard({ id: USER_ID });
    expect(after?.vendorApplications.map(application => application.id)).toEqual([
      'va-2',
    ]);
  });
});
