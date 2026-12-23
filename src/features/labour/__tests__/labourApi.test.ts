import { toIsoDate } from '@/utils/date';

import {
  addAdvance,
  fetchAdvances,
  fetchAttendance,
  fetchSiteWorkers,
  resetDemoLabour,
  saveAttendance,
} from '../api/labourApi';

const SITE = 'site-1';

describe('labourApi (demo mode)', () => {
  beforeEach(() => resetDemoLabour());

  it('has the sample workers on the sample site only', async () => {
    expect(await fetchSiteWorkers(SITE)).toHaveLength(6);
    expect(await fetchSiteWorkers('site-2')).toEqual([]);
  });

  it('leaves today unmarked and saves new marks over old ones', async () => {
    const today = toIsoDate(new Date());
    expect(await fetchAttendance(SITE, today, today)).toEqual([]);

    await saveAttendance(SITE, today, { 'sw-1': 'present', 'sw-2': 'half' });
    await saveAttendance(SITE, today, { 'sw-2': 'absent' });

    const saved = await fetchAttendance(SITE, today, today);
    expect(saved).toHaveLength(2);
    expect(saved.find(entry => entry.workerId === 'sw-2')?.mark).toBe('absent');
  });

  it('adds an advance to the site', async () => {
    const today = toIsoDate(new Date());
    await addAdvance(SITE, {
      workerId: 'sw-2',
      amount: 1500,
      date: today,
      method: 'upi',
      note: '',
    });
    const advances = await fetchAdvances(SITE, today, today);
    expect(
      advances.some(advance => advance.workerId === 'sw-2' && advance.amount === 1500),
    ).toBe(true);
  });
});
