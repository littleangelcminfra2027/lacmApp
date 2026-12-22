import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  fetchCompanies,
  fetchCompany,
  fetchDirectory,
  fetchLiveRequirements,
  fetchProject,
  fetchProjects,
  fetchTenders,
  postProjectNeeds,
  publishTender,
  type NewProjectNeed,
} from '../api/networkApi';
import type { AlertSettings, CompanyFilters, ProjectFilters } from '../api/types';
import type { TenderType } from '../constants/network';

export const networkQueryKeys = {
  companies: (filters: CompanyFilters) => ['network', 'companies', filters] as const,
  company: (companyId: string) => ['network', 'company', companyId] as const,
  projects: (filters: ProjectFilters) => ['network', 'projects', filters] as const,
  project: (projectId: string) => ['network', 'project', projectId] as const,
  live: (settings: Pick<AlertSettings, 'kinds' | 'distanceKm'>) =>
    ['network', 'live', settings] as const,
  tenders: (type: TenderType | null) => ['network', 'tenders', type] as const,
  directory: () => ['network', 'directory'] as const,
};

/** Live requirements are checked again every minute while the screen is open. */
const LIVE_REFRESH_MS = 60_000;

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

export function useLiveRequirements(
  settings: Pick<AlertSettings, 'kinds' | 'distanceKm'>,
) {
  return useQuery({
    queryKey: networkQueryKeys.live(settings),
    queryFn: () => fetchLiveRequirements(settings),
    refetchInterval: LIVE_REFRESH_MS,
  });
}

export function useTenders(type: TenderType | null) {
  return useQuery({
    queryKey: networkQueryKeys.tenders(type),
    queryFn: () => fetchTenders(type),
    staleTime: STALE_MS,
  });
}

export function useDirectory() {
  return useQuery({
    queryKey: networkQueryKeys.directory(),
    queryFn: fetchDirectory,
    staleTime: STALE_MS,
  });
}

/** Posts needs on a project, then reloads everything that lists them. */
export function usePostProjectNeeds() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      needs,
    }: {
      projectId: string;
      needs: readonly NewProjectNeed[];
    }) => postProjectNeeds(projectId, needs),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['network'] }),
  });
}

/** Publishes a tender, then reloads every list that shows tenders. */
export function usePublishTender() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: publishTender,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['network'] }),
  });
}
