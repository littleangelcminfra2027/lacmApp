import {
  fetchCompanies,
  fetchCompany,
  fetchProject,
  fetchProjects,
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
