import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { PostJobValues } from '../schemas/postJobSchema';
import { createSampleJobs } from './sampleJobs';
import type { Job, JobStatus } from './types';

/**
 * Jobs a customer posts. In demo mode they live in memory for this app session,
 * starting from the sample jobs. In live mode they are saved to Supabase; who
 * applied comes in once workers can apply from their side (design screen 40),
 * so live jobs show no applicants yet. Only this file changes when that lands.
 */

const JOBS_TABLE = 'jobs';
const APPLICATIONS_TABLE = 'job_applications';
const DEMO_DELAY_MS = 300;

let demoJobs: Job[] = createSampleJobs();

/** Puts the demo jobs back to the samples. Used by tests and between users. */
export function resetDemoJobs(): void {
  demoJobs = createSampleJobs();
}

interface JobRow {
  id: string;
  trade: Job['trade'];
  description: string;
  site_location: string;
  start_date: string;
  workers_needed: number;
  pay_type: Job['payType'];
  budget: number;
  urgent: boolean;
  status: JobStatus;
  created_at: string;
}

function fromRow(row: JobRow): Job {
  return {
    id: row.id,
    trade: row.trade,
    description: row.description,
    siteLocation: row.site_location,
    startDate: row.start_date,
    workersNeeded: row.workers_needed,
    payType: row.pay_type,
    budget: row.budget,
    urgent: row.urgent,
    status: row.status,
    postedAt: row.created_at,
    applicants: [],
  };
}

/** The signed-in customer's jobs, newest first. */
export async function fetchMyJobs(customerId: string): Promise<Job[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return [...demoJobs].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  }
  const { data, error } = await supabase
    .from(JOBS_TABLE)
    .select(
      'id, trade, description, site_location, start_date, workers_needed, pay_type, budget, urgent, status, created_at',
    )
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })
    .returns<JobRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(fromRow);
}

export async function postJob(
  customerId: string,
  phone: string,
  values: PostJobValues,
): Promise<Job> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const job: Job = {
      id: `job-${Date.now()}`,
      ...values,
      status: 'open',
      postedAt: new Date().toISOString(),
      applicants: [],
    };
    demoJobs = [job, ...demoJobs];
    return job;
  }
  const { data, error } = await supabase
    .from(JOBS_TABLE)
    .insert({
      customer_id: customerId,
      phone,
      trade: values.trade,
      description: values.description,
      site_location: values.siteLocation,
      start_date: values.startDate,
      workers_needed: values.workersNeeded,
      pay_type: values.payType,
      budget: values.budget,
      urgent: values.urgent,
    })
    .select(
      'id, trade, description, site_location, start_date, workers_needed, pay_type, budget, urgent, status, created_at',
    )
    .single<JobRow>();
  if (error) {
    throw new Error(error.message);
  }
  return fromRow(data);
}

/**
 * Marks an applicant as hired. A job moves to "in progress" once it has as
 * many hired workers as it asked for.
 */
export async function hireApplicant(jobId: string, workerId: string): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoJobs = demoJobs.map(job => {
      if (job.id !== jobId) {
        return job;
      }
      const applicants = job.applicants.map(applicant =>
        applicant.workerId === workerId ? { ...applicant, hired: true } : applicant,
      );
      const hiredCount = applicants.filter(applicant => applicant.hired).length;
      const status: JobStatus =
        hiredCount >= job.workersNeeded ? 'inProgress' : job.status;
      return { ...job, applicants, status };
    });
    return;
  }
  const { error } = await supabase
    .from(APPLICATIONS_TABLE)
    .update({ status: 'hired' })
    .eq('job_id', jobId)
    .eq('worker_id', workerId);
  if (error) {
    throw new Error(error.message);
  }
}
