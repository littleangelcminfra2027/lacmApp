import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { ReviewValues } from '../schemas/reviewSchema';

/** Who and what is being rated, as the notification or job gave it. */
export interface ReviewSubject {
  name: string;
  work: string;
  area: string;
  /** ISO date the work was finished. */
  finishedOn: string;
}

export interface SavedReview extends ReviewValues {
  id: string;
  subject: ReviewSubject;
  createdAt: string;
}

const TABLE = 'reviews';
const DEMO_DELAY_MS = 250;

let demoReviews: SavedReview[] = [];

/** Clears the demo reviews. Used by tests. */
export function resetDemoReviews(): void {
  demoReviews = [];
}

/** Reviews written in demo mode, newest last. Used by tests. */
export function demoReviewsWritten(): readonly SavedReview[] {
  return demoReviews;
}

export async function submitReview(
  reviewerId: string,
  subject: ReviewSubject,
  values: ReviewValues,
): Promise<void> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    demoReviews = [
      ...demoReviews,
      { ...values, subject, id: `rv-${Date.now()}`, createdAt: new Date().toISOString() },
    ];
    return;
  }
  const { error } = await supabase.from(TABLE).insert({
    reviewer_id: reviewerId,
    subject_name: subject.name,
    work: subject.work,
    area: subject.area,
    finished_on: subject.finishedOn,
    rating: values.rating,
    tags: values.tags,
    text: values.text || null,
  });
  if (error) {
    throw new Error(error.message);
  }
}
