import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSaveMaterialUsage } from '@/features/materials';

import { fetchDailyReport, saveDailyReport } from '../api/reportsApi';
import type { DailyReportValues } from '../schemas/dailyReportSchema';

export const reportQueryKeys = {
  day: (siteId: string, date: string) => ['reports', siteId, date] as const,
};

export function useDailyReport(siteId: string, date: string) {
  return useQuery({
    queryKey: reportQueryKeys.day(siteId, date),
    queryFn: () => fetchDailyReport(siteId, date),
  });
}

/** Saves the report and the day's material use together. */
export function useSaveDailyReport(siteId: string) {
  const queryClient = useQueryClient();
  const saveUsage = useSaveMaterialUsage(siteId);

  return useMutation({
    mutationFn: async ({ date, values }: { date: string; values: DailyReportValues }) => {
      await saveDailyReport({
        siteId,
        date,
        workDone: values.workDone,
        issues: values.issues,
      });
      await saveUsage.mutateAsync({ date, entries: values.materialUsed });
    },
    onSuccess: (_, { date }) =>
      queryClient.invalidateQueries({ queryKey: reportQueryKeys.day(siteId, date) }),
  });
}
