import type { ReviewStars } from '../api/types';

/** Star rows on the rating breakdown, highest first. */
export const STAR_ROWS: readonly ReviewStars[] = [5, 4, 3, 2, 1];

/** Each row's share of all reviews, 0 to 100, for the breakdown bars. */
export function ratingShares(
  counts: Record<ReviewStars, number>,
): Record<ReviewStars, number> {
  const total = STAR_ROWS.reduce((sum, stars) => sum + counts[stars], 0);
  const share = (stars: ReviewStars) =>
    total === 0 ? 0 : Math.round((counts[stars] / total) * 100);
  return { 5: share(5), 4: share(4), 3: share(3), 2: share(2), 1: share(1) };
}
