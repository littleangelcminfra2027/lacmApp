import { fetchWorkerSkills, searchWorkers } from '../api/workersApi';
import type { WorkerSearchFilters } from '../api/types';

const noFilters: WorkerSearchFilters = {
  query: '',
  maxDistanceKm: null,
  verifiedOnly: false,
  availableTodayOnly: false,
  skills: [],
  minRating: null,
  dailyRate: null,
  language: null,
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
      ...noFilters,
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

describe('searchWorkers with the full filters', () => {
  it('keeps workers with any picked skill, enough rating and a rate in range', async () => {
    const results = await searchWorkers({
      ...noFilters,
      skills: ['Plaster', 'POP'],
      minRating: 4.5,
      dailyRate: { min: 700, max: 850 },
    });
    expect(results.map(worker => worker.name)).toEqual([
      'Bhanwar Lal Jat',
      'Hemraj Prajapat',
    ]);
  });

  it('filters by a language the worker speaks', async () => {
    const results = await searchWorkers({ ...noFilters, language: 'gu' });
    expect(results.every(worker => worker.languages.includes('gu'))).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });

  it('lists every skill once, in order', async () => {
    const skills = await fetchWorkerSkills();
    expect(skills).toEqual([...new Set(skills)].sort((a, b) => a.localeCompare(b)));
    expect(skills).toContain('Tile Mason');
  });
});
