import { z } from 'zod';

import { REVIEW_MAX_LENGTH, REVIEW_TAGS } from '../constants/reviews';

/** Error messages are i18n keys so the screen can show them in any language. */
export const reviewSchema = z.object({
  rating: z.number().int().min(1, { message: 'reviews.errors.rating' }).max(5),
  tags: z.array(z.enum(REVIEW_TAGS)),
  text: z.string().trim().max(REVIEW_MAX_LENGTH),
});

export type ReviewInput = z.input<typeof reviewSchema>;
export type ReviewValues = z.output<typeof reviewSchema>;

/** No stars picked yet, so a review is never sent with a rating the user didn't choose. */
export const EMPTY_REVIEW: ReviewInput = { rating: 0, tags: [], text: '' };
