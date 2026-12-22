import { fetchMyJobs, hireApplicant, postJob, resetDemoJobs } from '../api/jobsApi';
import { emptyPostJob, postJobSchema } from '../schemas/postJobSchema';

const CUSTOMER_ID = 'demo-user';

describe('jobsApi (demo mode)', () => {
  beforeEach(() => resetDemoJobs());

  it('lists the newest job first', async () => {
    const jobs = await fetchMyJobs(CUSTOMER_ID);
    const postedTimes = jobs.map(job => job.postedAt);
    expect(postedTimes).toEqual([...postedTimes].sort().reverse());
  });

  it('adds a posted job as open with no applicants', async () => {
    const values = postJobSchema.parse({
      ...emptyPostJob(),
      trade: 'plumber',
      description: 'Kitchen sink line and two bathroom taps.',
      siteLocation: 'Vaishali Nagar, Jaipur',
      budget: '800',
    });
    const job = await postJob(CUSTOMER_ID, '+919829041234', values);

    const [newest] = await fetchMyJobs(CUSTOMER_ID);
    expect(newest?.id).toBe(job.id);
    expect(newest?.status).toBe('open');
    expect(newest?.applicants).toEqual([]);
  });

  it('moves a job to in progress once enough workers are hired', async () => {
    const [jobId, workersNeeded] = ['job-1', 3];
    const applicantIds = ['w-1', 'w-4', 'w-5'];

    for (const [index, workerId] of applicantIds.entries()) {
      await hireApplicant(jobId, workerId);
      const job = (await fetchMyJobs(CUSTOMER_ID)).find(item => item.id === jobId);
      expect(job?.applicants.find(a => a.workerId === workerId)?.hired).toBe(true);
      expect(job?.status).toBe(index + 1 < workersNeeded ? 'open' : 'inProgress');
    }
  });
});
