import { fetchDailyReport, resetDemoReports, saveDailyReport } from '../api/reportsApi';

describe('reportsApi (demo mode)', () => {
  beforeEach(() => resetDemoReports());

  it('keeps one report per site per day', async () => {
    const day = { siteId: 'site-1', date: '2026-12-16' };
    expect(await fetchDailyReport(day.siteId, day.date)).toBeNull();

    await saveDailyReport({ ...day, workDone: 'Slab shuttering', issues: '' });
    await saveDailyReport({
      ...day,
      workDone: 'Slab shuttering finished',
      issues: 'Sand low',
    });

    expect(await fetchDailyReport(day.siteId, day.date)).toEqual({
      ...day,
      workDone: 'Slab shuttering finished',
      issues: 'Sand low',
    });
  });
});
