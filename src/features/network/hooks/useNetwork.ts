import { useQuery } from '@tanstack/react-query';

import {
  fetchCompanies,
  fetchCompany,
  fetchProject,
  fetchProjects,
} from '../api/networkApi';
import type { CompanyFilters, ProjectFilters } from '../api/types';

export const networkQueryKeys = {
  companies: (filters: CompanyFilters) => ['network', 'companies', filters] as const,
  company: (companyId: string) => ['network', 'company', companyId] as const,
  projects: (filters: ProjectFilters) => ['network', 'projects', filters] as const,
  project: (projectId: string) => ['network', 'project', projectId] as const,
};

/** The network changes slowly, so keep what was loaded for a few minutes. */
const STALE_MS = 5 * 60_000;

export function useCompanies(filters: CompanyFilters) {
  return useQuery({
    queryKey: networkQueryKeys.companies(filters),
    queryFn: () => fetchCompanies(filters),
    staleTime: STALE_MS,
  });
}

export function useCompany(companyId: string) {
  return useQuery({
    queryKey: networkQueryKeys.company(companyId),
    queryFn: () => fetchCompany(companyId),
    staleTime: STALE_MS,
  });
}

export function useProjects(filters: ProjectFilters) {
  return useQuery({
    queryKey: networkQueryKeys.projects(filters),
    queryFn: () => fetchProjects(filters),
    staleTime: STALE_MS,
  });
}

/** Waits (stays pending) while `projectId` is missing. */
export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: networkQueryKeys.project(projectId ?? ''),
    queryFn: () => fetchProject(projectId ?? ''),
    enabled: projectId !== undefined,
    staleTime: STALE_MS,
  });
}
