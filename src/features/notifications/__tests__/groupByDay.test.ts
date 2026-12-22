import { createSampleNotifications } from '../api/sampleNotifications';
import { groupByDay } from '../utils/groupByDay';

describe('groupByDay', () => {
  it("splits today's notifications from earlier ones", () => {
    const now = new Date(2026, 11, 22, 15, 0);
    const { today, earlier } = groupByDay(createSampleNotifications(now), now);
    expect(today.map(item => item.kind)).toEqual([
      'quotesReceived',
      'bookingConfirmed',
      'newApplicants',
      'wagesDue',
    ]);
    expect(earlier.map(item => item.kind)).toEqual(['verified', 'rateWorker']);
  });
});
