import { useMutation } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import { submitReview, type ReviewSubject } from '../api/reviewsApi';
import type { ReviewValues } from '../schemas/reviewSchema';

export function useSubmitReview(subject: ReviewSubject) {
  const userId = useSessionStore(state => state.user?.id);
  return useMutation({
    mutationFn: (values: ReviewValues) => {
      if (!userId) {
        throw new Error('Sign in to write a review');
      }
      return submitReview(userId, subject, values);
    },
  });
}
