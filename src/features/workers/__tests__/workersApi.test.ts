import { searchWorkers } from '../api/workersApi';

const noFilters = {
  query: '',
  maxDistanceKm: null,
  verifiedOnly: false,
  availableTodayOnly: false,
};

describe('searchWorkers', () => {
  it('matches skills and names, nearest first', async () => {
    const masons = await searchWorkers({ ...noFilters, query: 'mason' });
    expect(masons.length).toBeGreaterThan(0);
    expect(
      masons.every(worker => worker.skills.some(skill => /mason/i.test(skill))),
    ).toBe(true);
    const distances = masons.map(worker => worker.distanceKm);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });

  it('applies the distance, verified and available filters', async () => {
    const results = await searchWorkers({
      query: '',
      maxDistanceKm: 10,
      verifiedOnly: true,
      availableTodayOnly: true,
    });
    expect(
      results.every(
        worker => worker.distanceKm <= 10 && worker.verified && worker.availableToday,
      ),
    ).toBe(true);
  });
});
