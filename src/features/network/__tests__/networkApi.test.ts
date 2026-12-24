import {
  fetchCompanies,
  fetchCompany,
  fetchLiveRequirements,
  fetchProject,
  fetchProjects,
  fetchTenders,
  postProjectNeeds,
  publishTender,
  resetDemoCompanyPosts,
} from '../api/networkApi';

describe('networkApi (demo)', () => {
  it('filters companies by sector', async () => {
    const companies = await fetchCompanies({ sector: 'wind' });
    expect(companies.map(company => company.name)).toEqual(['Pavanveer Wind Energy Ltd']);
  });

  it('filters projects by state and sector together', async () => {
    const gujarat = await fetchProjects({ state: 'GJ', sector: null });
    expect(gujarat.map(project => project.id)).toEqual(['pr-4']);
    expect(await fetchProjects({ state: 'GJ', sector: 'solar' })).toEqual([]);
  });

  it('returns a company with only its own projects', async () => {
    const detail = await fetchCompany('co-1');
    expect(detail?.projects.map(project => project.id)).toEqual(['pr-1', 'pr-2']);
  });

  it('returns null for an unknown company or project', async () => {
    expect(await fetchCompany('nope')).toBeNull();
    expect(await fetchProject('nope')).toBeNull();
  });
});

describe('postProjectNeeds (demo)', () => {
  afterEach(() => resetDemoCompanyPosts());

  it('lists posted needs first on the project and in live requirements', async () => {
    await postProjectNeeds('pr-2', [
      {
        kind: 'vehicle',
        title: 'Dumpers',
        detail: 'From 5 Jan 2027 for 3 months',
        quantity: 10,
        rateUnit: 'month',
      },
    ]);

    const project = await fetchProject('pr-2');
    expect(project?.needs[0]).toMatchObject({ title: 'Dumpers', quantity: 10 });

    const live = await fetchLiveRequirements({ kinds: ['vehicle'], distanceKm: null });
    expect(live[0]?.need.title).toBe('Dumpers');

    resetDemoCompanyPosts();
    expect((await fetchProject('pr-2'))?.needs[0]?.title).not.toBe('Dumpers');
  });
});

describe('publishTender (demo)', () => {
  afterEach(() => resetDemoCompanyPosts());

  it('lists a published tender with its company and city', async () => {
    await publishTender({
      projectId: 'pr-2',
      type: 'boq',
      title: 'BOQ, module mounting',
      valueCrore: 12,
      lastDate: '2027-01-20',
      audience: 'registered',
    });

    expect(await fetchTenders('boq')).toEqual([
      expect.objectContaining({
        title: 'BOQ, module mounting',
        companyName: 'Suryaveer Renewables',
        city: 'Bikaner',
      }),
    ]);
  });
});
