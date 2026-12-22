import { SAMPLE_WORKERS } from '../api/sampleWorkers';
import { ratingShares } from '../utils/ratings';

describe('ratingShares', () => {
  it('gives each star row its share of all reviews', () => {
    expect(ratingShares({ 5: 3, 4: 1, 3: 0, 2: 0, 1: 0 })).toEqual({
      5: 75,
      4: 25,
      3: 0,
      2: 0,
      1: 0,
    });
  });

  it('is all zero with no reviews', () => {
    expect(ratingShares({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })[5]).toBe(0);
  });

  it('matches each sample worker’s review count and average', () => {
    for (const worker of SAMPLE_WORKERS) {
      const counts = Object.entries(worker.ratingCounts);
      const total = counts.reduce((sum, [, count]) => sum + count, 0);
      const average =
        counts.reduce((sum, [stars, count]) => sum + Number(stars) * count, 0) / total;
      expect(total).toBe(worker.reviewCount);
      expect(Math.abs(average - worker.rating)).toBeLessThan(0.05);
    }
  });
});
