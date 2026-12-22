import { addSite, fetchMySites, resetDemoSites } from '../api/sitesApi';
import { addSiteSchema, EMPTY_SITE } from '../schemas/addSiteSchema';

describe('sitesApi (demo mode)', () => {
  beforeEach(() => resetDemoSites());

  it('adds a new site first, at 0% with its first stage under way', async () => {
    const values = addSiteSchema.parse({
      ...EMPTY_SITE,
      name: 'Agarwal House',
      address: 'Plot 14, Pratap Nagar, Jaipur',
      startDate: '2027-01-05',
      budget: '1800000',
    });
    const site = await addSite('demo-user', values);

    const [first] = await fetchMySites('demo-user');
    expect(first?.id).toBe(site.id);
    expect(first?.progressPercent).toBe(0);
    expect(first?.spent).toBe(0);
    expect(first?.stages[0]?.status).toBe('current');
  });
});
