import type { Company, CompanySummary, Project } from '../api/types';

/** Adds each company's project and open-need counts. */
export function summarizeCompanies(
  companies: readonly Company[],
  projects: readonly Project[],
): CompanySummary[] {
  return companies.map(company => {
    const own = projects.filter(project => project.companyId === company.id);
    return {
      ...company,
      projectCount: own.length,
      openNeedCount: own.reduce((sum, project) => sum + project.needs.length, 0),
      projectNames: own.map(project => project.name),
    };
  });
}

/** True when the company's name, city or any of its project names contains the query. */
export function matchesCompanyQuery(company: CompanySummary, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === '') {
    return true;
  }
  return [company.name, company.headOffice, ...company.projectNames].some(text =>
    text.toLowerCase().includes(needle),
  );
}
