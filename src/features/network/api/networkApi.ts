import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { TenderAudience, TenderType } from '../constants/network';
import { summarizeCompanies } from '../utils/summaries';

import { SAMPLE_COMPANIES, SAMPLE_PROJECTS, SAMPLE_TENDERS } from './sampleNetwork';
import type {
  AlertSettings,
  Company,
  CompanyFilters,
  CompanySummary,
  LiveRequirement,
  OfficeContact,
  Officer,
  Project,
  ProjectDocument,
  ProjectFilters,
  ProjectNeed,
  Tender,
} from './types';

/**
 * The corporate infrastructure network (designs 35 to 39): companies, their
 * projects and what each project needs. Everyone signed in can read it; only
 * company accounts will write to it. Demo mode uses the sample companies.
 */

const DEMO_DELAY_MS = 200;

/** A need as a company posts it; the server adds the id and the time. */
export type NewProjectNeed = Omit<ProjectNeed, 'id' | 'postedAt'>;

/** A tender as a company publishes it (design 65). */
export interface NewTender {
  projectId: string;
  type: TenderType;
  title: string;
  valueCrore: number;
  /** ISO date bids close. */
  lastDate: string;
  audience: TenderAudience;
}

/** What company accounts posted in demo mode: needs by project, and tenders. */
let demoPostedNeeds: Record<string, ProjectNeed[]> = {};
let demoTenders: Tender[] = [];
let demoPostCount = 0;

/** Forgets needs and tenders posted in demo mode. Used by tests. */
export function resetDemoCompanyPosts(): void {
  demoPostedNeeds = {};
  demoTenders = [];
  demoPostCount = 0;
}

/** A sample project with the needs posted to it in demo mode on top. */
function withPostedNeeds(project: Project): Project {
  const posted = demoPostedNeeds[project.id];
  return posted ? { ...project, needs: [...posted, ...project.needs] } : project;
}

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
  officers: Officer[];
}

interface NeedRow {
  id: string;
  kind: ProjectNeed['kind'];
  title: string;
  detail: string;
  quantity: number;
  rate_unit: ProjectNeed['rateUnit'];
  created_at: string;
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
  'id, name, sector, head_office, state, states_count, verified, vendor_count, contacts, officers';
const PROJECT_COLUMNS =
  'id, company_id, name, sector, capacity, city, state, value_crore, stage, starts_on, ends_on, progress, documents, contacts, companies(name), project_needs(id, kind, title, detail, quantity, rate_unit, created_at)';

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
    officers: row.officers,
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
    // Distances need the user's location, which the app doesn't use yet.
    distanceKm: null,
    needs: row.project_needs.map(need => ({
      id: need.id,
      kind: need.kind,
      title: need.title,
      detail: need.detail,
      quantity: need.quantity,
      rateUnit: need.rate_unit,
      postedAt: need.created_at,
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
    ).map(withPostedNeeds);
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
    const project = SAMPLE_PROJECTS.find(item => item.id === projectId);
    return project ? withPostedNeeds(project) : null;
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

/**
 * Posts new needs on one of the company's own projects (design 47). They show
 * at once on the project and in "Live requirements", which is what alerts
 * matching vendors and workers.
 */
export async function postProjectNeeds(
  projectId: string,
  needs: readonly NewProjectNeed[],
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const postedAt = new Date().toISOString();
    const posted = needs.map(need => {
      demoPostCount += 1;
      return { ...need, id: `posted-${demoPostCount}`, postedAt };
    });
    demoPostedNeeds = {
      ...demoPostedNeeds,
      [projectId]: [...posted, ...(demoPostedNeeds[projectId] ?? [])],
    };
    return;
  }
  const { error } = await supabase.from('project_needs').insert(
    needs.map(need => ({
      project_id: projectId,
      kind: need.kind,
      title: need.title,
      detail: need.detail,
      quantity: need.quantity,
      rate_unit: need.rateUnit,
    })),
  );
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Open needs that match the user's alert settings, newest first (design 43).
 * A project with no known distance is kept, so nothing is hidden by mistake.
 */
export async function fetchLiveRequirements(
  settings: Pick<AlertSettings, 'kinds' | 'distanceKm'>,
): Promise<LiveRequirement[]> {
  const projects = await fetchProjects({ state: null, sector: null });
  return projects
    .filter(
      project =>
        settings.distanceKm === null ||
        project.distanceKm === null ||
        project.distanceKm <= settings.distanceKm,
    )
    .flatMap(project =>
      project.needs
        .filter(need => settings.kinds.includes(need.kind))
        .map(need => ({ need, project })),
    )
    .sort((a, b) => b.need.postedAt.localeCompare(a.need.postedAt));
}

interface TenderRow {
  id: string;
  project_id: string;
  type: TenderType;
  title: string;
  value_crore: number;
  last_date: string;
  boq_url: string | null;
  projects: { city: string; companies: { name: string } | null } | null;
}

/** Open tenders, work orders and subcontracts, closing soonest first (design 41). */
export async function fetchTenders(type: TenderType | null): Promise<Tender[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return [...demoTenders, ...SAMPLE_TENDERS]
      .filter(tender => !type || tender.type === type)
      .sort((a, b) => a.lastDate.localeCompare(b.lastDate));
  }
  let query = supabase
    .from('tenders')
    .select(
      'id, project_id, type, title, value_crore, last_date, boq_url, projects(city, companies(name))',
    )
    .gte('last_date', new Date().toISOString().slice(0, 10))
    .order('last_date');
  if (type) {
    query = query.eq('type', type);
  }
  const { data, error } = await query.returns<TenderRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(row => ({
    id: row.id,
    projectId: row.project_id,
    companyName: row.projects?.companies?.name ?? '',
    type: row.type,
    title: row.title,
    city: row.projects?.city ?? '',
    valueCrore: row.value_crore,
    lastDate: row.last_date,
    boqUrl: row.boq_url ?? undefined,
  }));
}

/**
 * Publishes a tender, work order, subcontract or BOQ on one of the company's
 * projects (design 65). It shows on "Tender & BOQ" at once.
 */
export async function publishTender(tender: NewTender): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const project = SAMPLE_PROJECTS.find(item => item.id === tender.projectId);
    demoPostCount += 1;
    demoTenders = [
      {
        id: `published-${demoPostCount}`,
        projectId: tender.projectId,
        companyName: project?.companyName ?? '',
        type: tender.type,
        title: tender.title,
        city: project?.city ?? '',
        valueCrore: tender.valueCrore,
        lastDate: tender.lastDate,
      },
      ...demoTenders,
    ];
    return;
  }
  const { error } = await supabase.from('tenders').insert({
    project_id: tender.projectId,
    type: tender.type,
    title: tender.title,
    value_crore: tender.valueCrore,
    last_date: tender.lastDate,
    audience: tender.audience,
  });
  if (error) {
    throw new Error(error.message);
  }
}

/** An officer listed in the directory, with the company they work for. */
export interface DirectoryEntry {
  officer: Officer;
  companyId: string;
  companyName: string;
}

/** Every company officer who chose to be listed (design 42). */
export async function fetchDirectory(): Promise<DirectoryEntry[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
  }
  const companies = await loadCompanies({ sector: null });
  return companies.flatMap(company =>
    company.officers.map(officer => ({
      officer,
      companyId: company.id,
      companyName: company.name,
    })),
  );
}
