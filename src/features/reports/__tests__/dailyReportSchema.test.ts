import { dailyReportSchema, EMPTY_DAILY_REPORT } from '../schemas/dailyReportSchema';

describe('dailyReportSchema', () => {
  it('accepts a report with material used', () => {
    const result = dailyReportSchema.parse({
      ...EMPTY_DAILY_REPORT,
      workDone: ' First floor slab shuttering finished. ',
      materialUsed: [{ material: 'cement', quantity: '14', unit: 'bags' }],
    });
    expect(result.workDone).toBe('First floor slab shuttering finished.');
    expect(result.materialUsed).toEqual([
      { material: 'cement', quantity: 14, unit: 'bags' },
    ]);
  });

  it('asks for the work done and a real quantity', () => {
    const result = dailyReportSchema.safeParse({
      ...EMPTY_DAILY_REPORT,
      workDone: 'ok',
      materialUsed: [{ material: 'steel', quantity: '0', unit: 'tonne' }],
    });
    expect(result.error?.issues.map(issue => issue.message)).toEqual([
      'reports.errors.workDone',
      'reports.errors.quantity',
    ]);
  });
});
