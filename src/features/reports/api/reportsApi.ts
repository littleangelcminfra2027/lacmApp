import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { DailyReport } from './types';

/**
 * Daily site reports (design screen 31). In demo mode they live in memory for
 * this app session; in live mode they are read from and saved to Supabase.
 * One report per site per day: saving again replaces it.
 */

const REPORTS_TABLE = 'daily_reports';
const DEMO_DELAY_MS = 250;

let demoReports: DailyReport[] = [];

/** Clears the demo reports. Used by tests and between users. */
export function resetDemoReports(): void {
  demoReports = [];
}

interface ReportRow {
  site_id: string;
  date: string;
  work_done: string;
  issues: string | null;
}

export async function fetchDailyReport(
  siteId: string,
  date: string,
): Promise<DailyReport | null> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return (
      demoReports.find(report => report.siteId === siteId && report.date === date) ?? null
    );
  }
  const { data, error } = await supabase
    .from(REPORTS_TABLE)
    .select('site_id, date, work_done, issues')
    .eq('site_id', siteId)
    .eq('date', date)
    .maybeSingle<ReportRow>();
  if (error) {
    throw new Error(error.message);
  }
  return data
    ? {
        siteId: data.site_id,
        date: data.date,
        workDone: data.work_done,
        issues: data.issues ?? '',
      }
    : null;
}

export async function saveDailyReport(report: DailyReport): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoReports = [
      ...demoReports.filter(
        saved => !(saved.siteId === report.siteId && saved.date === report.date),
      ),
      report,
    ];
    return;
  }
  const { error } = await supabase.from(REPORTS_TABLE).upsert(
    {
      site_id: report.siteId,
      date: report.date,
      work_done: report.workDone,
      issues: report.issues || null,
    },
    { onConflict: 'site_id,date' },
  );
  if (error) {
    throw new Error(error.message);
  }
}
