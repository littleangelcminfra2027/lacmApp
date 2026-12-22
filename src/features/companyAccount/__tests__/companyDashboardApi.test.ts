import {
  resetDemoCompanyRegistrations,
  saveCompanyRegistration,
} from '../api/companyAccountApi';
import {
  decideVendorApplication,
  fetchCompanyDashboard,
  resetDemoCompanyDashboard,
} from '../api/companyDashboardApi';
import { EMPTY_COMPANY_SIGNUP } from '../schemas/companySignupSchema';

const USER_ID = 'company-user';

describe('companyDashboardApi (demo)', () => {
  beforeEach(() => {
    resetDemoCompanyRegistrations();
    resetDemoCompanyDashboard();
  });

  it('has no dashboard before the company registers', async () => {
    expect(await fetchCompanyDashboard(USER_ID)).toBeNull();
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

    const dashboard = await fetchCompanyDashboard(USER_ID);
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

    await decideVendorApplication('va-1', 'declined');
    const after = await fetchCompanyDashboard(USER_ID);
    expect(after?.vendorApplications.map(application => application.id)).toEqual([
      'va-2',
    ]);
  });
});
