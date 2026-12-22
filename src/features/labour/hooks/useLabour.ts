import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { AttendanceMark } from '../constants/labour';
import {
  addAdvance,
  addSiteWorker,
  fetchAdvances,
  fetchAttendance,
  fetchSiteWorkers,
  saveAttendance,
} from '../api/labourApi';
import type { AddAdvanceValues } from '../schemas/addAdvanceSchema';
import type { AddSiteWorkerValues } from '../schemas/addSiteWorkerSchema';

export const labourQueryKeys = {
  site: (siteId: string) => ['labour', siteId] as const,
  workers: (siteId: string) => [...labourQueryKeys.site(siteId), 'workers'] as const,
  attendance: (siteId: string, from: string, to: string) =>
    [...labourQueryKeys.site(siteId), 'attendance', from, to] as const,
  advances: (siteId: string, from: string, to: string) =>
    [...labourQueryKeys.site(siteId), 'advances', from, to] as const,
};

export function useSiteWorkers(siteId: string) {
  return useQuery({
    queryKey: labourQueryKeys.workers(siteId),
    queryFn: () => fetchSiteWorkers(siteId),
  });
}

export function useAttendance(siteId: string, from: string, to: string = from) {
  return useQuery({
    queryKey: labourQueryKeys.attendance(siteId, from, to),
    queryFn: () => fetchAttendance(siteId, from, to),
  });
}

export function useAdvances(siteId: string, from: string, to: string) {
  return useQuery({
    queryKey: labourQueryKeys.advances(siteId, from, to),
    queryFn: () => fetchAdvances(siteId, from, to),
  });
}

/** Refreshes everything cached for one site after a change. */
function useInvalidateSite(siteId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: labourQueryKeys.site(siteId) });
}

export function useSaveAttendance(siteId: string) {
  const invalidate = useInvalidateSite(siteId);
  return useMutation({
    mutationFn: ({
      date,
      marks,
    }: {
      date: string;
      marks: Record<string, AttendanceMark>;
    }) => saveAttendance(siteId, date, marks),
    onSuccess: invalidate,
  });
}

export function useAddSiteWorker(siteId: string) {
  const invalidate = useInvalidateSite(siteId);
  return useMutation({
    mutationFn: (values: AddSiteWorkerValues) => addSiteWorker(siteId, values),
    onSuccess: invalidate,
  });
}

export function useAddAdvance(siteId: string) {
  const invalidate = useInvalidateSite(siteId);
  return useMutation({
    mutationFn: (values: AddAdvanceValues) => addAdvance(siteId, values),
    onSuccess: invalidate,
  });
}
