import { SAMPLE_COMPANIES, SAMPLE_PROJECTS } from '../api/sampleNetwork';
import { matchesCompanyQuery, summarizeCompanies } from '../utils/summaries';

describe('summarizeCompanies', () => {
  const summaries = summarizeCompanies(SAMPLE_COMPANIES, SAMPLE_PROJECTS);
  const suryaveer = summaries.find(company => company.id === 'co-1');

  it('counts each company’s projects and open needs', () => {
    expect(suryaveer).toMatchObject({ projectCount: 2, openNeedCount: 6 });
  });

  it('finds a company by name, city or one of its projects', () => {
    if (!suryaveer) {
      throw new Error('Expected the sample company');
    }
    expect(matchesCompanyQuery(suryaveer, 'surya')).toBe(true);
    expect(matchesCompanyQuery(suryaveer, 'JAIPUR')).toBe(true);
    expect(matchesCompanyQuery(suryaveer, 'bikaner')).toBe(true);
    expect(matchesCompanyQuery(suryaveer, 'kutch')).toBe(false);
    expect(matchesCompanyQuery(suryaveer, '  ')).toBe(true);
  });
});
