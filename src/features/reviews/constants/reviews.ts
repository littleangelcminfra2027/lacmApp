/** "What went well?" chips on design screen 83. */
export const REVIEW_TAGS = [
  'onTime',
  'neatWork',
  'fairPrice',
  'polite',
  'cleanedUp',
] as const;
export type ReviewTag = (typeof REVIEW_TAGS)[number];

export const RATINGS = [1, 2, 3, 4, 5] as const;
export type Rating = (typeof RATINGS)[number];

export function isRating(value: number): value is Rating {
  return (RATINGS as readonly number[]).includes(value);
}

export const REVIEW_MAX_LENGTH = 500;
