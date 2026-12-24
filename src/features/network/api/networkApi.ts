import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import { summarizeCompanies } from '../utils/summaries';

import { SAMPLE_COMPANIES, SAMPLE_PROJECTS } from './sampleNetwork';
import type {
  Company,
  CompanyFilters,
  CompanySummary,
  OfficeContact,
  Project,
  ProjectDocument,
  ProjectFilters,
  ProjectNeed,
} from './types';

/**
 * The corporate infrastructure network (designs 35 to 39): companies, their
 * projects and what each project needs. Everyone signed in can read it; only
 * company accounts will write to it. Demo mode uses the sample companies.
 */

const DEMO_DELAY_MS = 200;

interface CompanyRow {
  id: string;
  name: string;
  sector: Company['sector'];
  head_office: string;
  state: Company['state'];
  states_count: number;
  verified: boolean;
  vendor_count: number;
  contacts: OfficeContact[];
}

interface NeedRow {
  id: string;
  kind: ProjectNeed['kind'];
  title: string;
  detail: string;
  quantity: number;
  rate_unit: ProjectNeed['rateUnit'];
}

interface ProjectRow {
  id: string;
  company_id: string;
  name: string;
  sector: Project['sector'];
  capacity: string;
  city: string;
  state: Project['state'];
  value_crore: number;
  stage: Project['stage'];
  starts_on: string;
  ends_on: string;
  progress: number;
  documents: ProjectDocument[];
  contacts: OfficeContact[];
  companies: { name: string } | null;
  project_needs: NeedRow[];
}

const COMPANY_COLUMNS =
  'id, name, sector, head_office, state, states_count, verified, vendor_count, contacts';
const PROJECT_COLUMNS =
  'id, company_id, name, sector, capacity, city, state, value_crore, stage, starts_on, ends_on, progress, documents, contacts, companies(name), project_needs(id, kind, title, detail, quantity, rate_unit)';

function companyFromRow(row: CompanyRow): Company {
  return {
    id: row.id,
    name: row.name,
    sector: row.sector,
    headOffice: row.head_office,
    state: row.state,
    statesCount: row.states_count,
    verified: row.verified,
    vendorCount: row.vendor_count,
    contacts: row.contacts,
  };
}

function projectFromRow(row: ProjectRow): Project {
  return {
    id: row.id,
    companyId: row.company_id,
    companyName: row.companies?.name ?? '',
    name: row.name,
    sector: row.sector,
    capacity: row.capacity,
    city: row.city,
    state: row.state,
    valueCrore: row.value_crore,
    stage: row.stage,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    progress: row.progress,
    needs: row.project_needs.map(need => ({
      id: need.id,
      kind: need.kind,
      title: need.title,
      detail: need.detail,
      quantity: need.quantity,
      rateUnit: need.rate_unit,
    })),
    documents: row.documents,
    contacts: row.contacts,
  };
}

async function loadCompanies(filters: CompanyFilters): Promise<Company[]> {
  if (!supabase) {
    return SAMPLE_COMPANIES.filter(
      company => !filters.sector || company.sector === filters.sector,
    );
  }
  let query = supabase.from('companies').select(COMPANY_COLUMNS).order('name');
  if (filters.sector) {
    query = query.eq('sector', filters.sector);
  }
  const { data, error } = await query.returns<CompanyRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(companyFromRow);
}

/** Projects, newest start first, optionally for one company. */
async function loadProjects(
  filters: ProjectFilters & { companyId?: string },
): Promise<Project[]> {
  if (!supabase) {
    return SAMPLE_PROJECTS.filter(
      project =>
        (!filters.state || project.state === filters.state) &&
        (!filters.sector || project.sector === filters.sector) &&
        (!filters.companyId || project.companyId === filters.companyId),
    );
  }
  let query = supabase
    .from('projects')
    .select(PROJECT_COLUMNS)
    .order('starts_on', { ascending: false });
  if (filters.state) {
    query = query.eq('state', filters.state);
  }
  if (filters.sector) {
    query = query.eq('sector', filters.sector);
  }
  if (filters.companyId) {
    query = query.eq('company_id', filters.companyId);
  }
  const { data, error } = await query.returns<ProjectRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(projectFromRow);
}

export async function fetchCompanies(filters: CompanyFilters): Promise<CompanySummary[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
  }
  const [companies, projects] = await Promise.all([
    loadCompanies(filters),
    loadProjects({ state: null, sector: filters.sector }),
  ]);
  return summarizeCompanies(companies, projects);
}

export interface CompanyDetail {
  company: CompanySummary;
  projects: Project[];
}

/** A company with its projects, or null when there is no such company. */
export async function fetchCompany(companyId: string): Promise<CompanyDetail | null> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
  }
  const projects = await loadProjects({ state: null, sector: null, companyId });
  let company: Company | null;
  if (!supabase) {
    company = SAMPLE_COMPANIES.find(item => item.id === companyId) ?? null;
  } else {
    const { data, error } = await supabase
      .from('companies')
      .select(COMPANY_COLUMNS)
      .eq('id', companyId)
      .maybeSingle<CompanyRow>();
    if (error) {
      throw new Error(error.message);
    }
    company = data ? companyFromRow(data) : null;
  }
  if (!company) {
    return null;
  }
  const [summary] = summarizeCompanies([company], projects);
  return summary ? { company: summary, projects } : null;
}

export async function fetchProjects(filters: ProjectFilters): Promise<Project[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
  }
  return loadProjects(filters);
}

/** One project, or null when there is no such project. */
export async function fetchProject(projectId: string): Promise<Project | null> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return SAMPLE_PROJECTS.find(project => project.id === projectId) ?? null;
  }
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_COLUMNS)
    .eq('id', projectId)
    .maybeSingle<ProjectRow>();
  if (error) {
    throw new Error(error.message);
  }
  return data ? projectFromRow(data) : null;
}
