import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { AttendanceMark } from '../constants/labour';
import type { AddAdvanceValues } from '../schemas/addAdvanceSchema';
import type { AddSiteWorkerValues } from '../schemas/addSiteWorkerSchema';
import {
  createSampleAdvances,
  createSampleAttendance,
  createSampleWorkers,
} from './sampleLabour';
import type { Advance, AttendanceEntry, SiteWorker } from './types';

/**
 * Workers, daily attendance and advances for a site. In demo mode they live
 * in memory for this app session, starting from the sample site. In live mode
 * they are read from and saved to Supabase.
 */

const WORKERS_TABLE = 'site_workers';
const ATTENDANCE_TABLE = 'site_attendance';
const ADVANCES_TABLE = 'site_advances';
const DEMO_DELAY_MS = 250;

let demoWorkers: SiteWorker[] = [];
let demoAttendance: (AttendanceEntry & { siteId: string })[] = [];
let demoAdvances: Advance[] = [];

/** Puts the demo labour back to the samples. Used by tests and between users. */
export function resetDemoLabour(): void {
  demoWorkers = createSampleWorkers();
  demoAttendance = createSampleAttendance().map(entry => ({
    ...entry,
    siteId: 'site-1',
  }));
  demoAdvances = createSampleAdvances();
}
resetDemoLabour();

interface WorkerRow {
  id: string;
  site_id: string;
  name: string;
  skill: SiteWorker['skill'];
  daily_rate: number;
  phone: string | null;
}

interface AttendanceRow {
  worker_id: string;
  date: string;
  mark: AttendanceMark;
}

interface AdvanceRow {
  id: string;
  site_id: string;
  worker_id: string;
  amount: number;
  date: string;
  method: Advance['method'];
  note: string | null;
}

function fail(message: string): never {
  throw new Error(message);
}

export async function fetchSiteWorkers(siteId: string): Promise<SiteWorker[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoWorkers.filter(worker => worker.siteId === siteId);
  }
  const { data, error } = await supabase
    .from(WORKERS_TABLE)
    .select('id, site_id, name, skill, daily_rate, phone')
    .eq('site_id', siteId)
    .order('created_at')
    .returns<WorkerRow[]>();
  if (error) {
    fail(error.message);
  }
  return data.map(row => ({
    id: row.id,
    siteId: row.site_id,
    name: row.name,
    skill: row.skill,
    dailyRate: row.daily_rate,
    phone: row.phone,
  }));
}

export async function addSiteWorker(
  siteId: string,
  values: AddSiteWorkerValues,
): Promise<SiteWorker> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const worker: SiteWorker = { id: `sw-${Date.now()}`, siteId, ...values };
    demoWorkers = [...demoWorkers, worker];
    return worker;
  }
  const { data, error } = await supabase
    .from(WORKERS_TABLE)
    .insert({
      site_id: siteId,
      name: values.name,
      skill: values.skill,
      daily_rate: values.dailyRate,
      phone: values.phone,
    })
    .select('id')
    .single<{ id: string }>();
  if (error) {
    fail(error.message);
  }
  return { id: data.id, siteId, ...values };
}

/** Attendance on a site between two ISO dates, both included. */
export async function fetchAttendance(
  siteId: string,
  from: string,
  to: string,
): Promise<AttendanceEntry[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoAttendance
      .filter(entry => entry.siteId === siteId && entry.date >= from && entry.date <= to)
      .map(({ workerId, date, mark }) => ({ workerId, date, mark }));
  }
  const { data, error } = await supabase
    .from(ATTENDANCE_TABLE)
    .select('worker_id, date, mark')
    .eq('site_id', siteId)
    .gte('date', from)
    .lte('date', to)
    .returns<AttendanceRow[]>();
  if (error) {
    fail(error.message);
  }
  return data.map(row => ({ workerId: row.worker_id, date: row.date, mark: row.mark }));
}

/** Saves one day's marks for a site, replacing what was saved for those workers. */
export async function saveAttendance(
  siteId: string,
  date: string,
  marks: Record<string, AttendanceMark>,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const workerIds = Object.keys(marks);
    demoAttendance = [
      ...demoAttendance.filter(
        entry =>
          !(
            entry.siteId === siteId &&
            entry.date === date &&
            workerIds.includes(entry.workerId)
          ),
      ),
      ...Object.entries(marks).map(([workerId, mark]) => ({
        siteId,
        workerId,
        date,
        mark,
      })),
    ];
    return;
  }
  const { error } = await supabase.from(ATTENDANCE_TABLE).upsert(
    Object.entries(marks).map(([workerId, mark]) => ({
      site_id: siteId,
      worker_id: workerId,
      date,
      mark,
    })),
    { onConflict: 'worker_id,date' },
  );
  if (error) {
    fail(error.message);
  }
}

/** Advances on a site between two ISO dates, both included. */
export async function fetchAdvances(
  siteId: string,
  from: string,
  to: string,
): Promise<Advance[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoAdvances.filter(
      advance => advance.siteId === siteId && advance.date >= from && advance.date <= to,
    );
  }
  const { data, error } = await supabase
    .from(ADVANCES_TABLE)
    .select('id, site_id, worker_id, amount, date, method, note')
    .eq('site_id', siteId)
    .gte('date', from)
    .lte('date', to)
    .returns<AdvanceRow[]>();
  if (error) {
    fail(error.message);
  }
  return data.map(row => ({
    id: row.id,
    siteId: row.site_id,
    workerId: row.worker_id,
    amount: row.amount,
    date: row.date,
    method: row.method,
    note: row.note ?? '',
  }));
}

export async function addAdvance(
  siteId: string,
  values: AddAdvanceValues,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoAdvances = [...demoAdvances, { id: `adv-${Date.now()}`, siteId, ...values }];
    return;
  }
  const { error } = await supabase.from(ADVANCES_TABLE).insert({
    site_id: siteId,
    worker_id: values.workerId,
    amount: values.amount,
    date: values.date,
    method: values.method,
    note: values.note || null,
  });
  if (error) {
    fail(error.message);
  }
}
