import { EMPTY_REVIEW, reviewSchema } from '../schemas/reviewSchema';

describe('review schema', () => {
  it('needs a star rating', () => {
    const result = reviewSchema.safeParse(EMPTY_REVIEW);
    expect(result.error?.issues[0]?.message).toBe('reviews.errors.rating');
  });

  it('takes a rating with optional tags and text', () => {
    expect(
      reviewSchema.parse({
        rating: 4,
        tags: ['onTime', 'polite'],
        text: '  Good finish  ',
      }),
    ).toEqual({ rating: 4, tags: ['onTime', 'polite'], text: 'Good finish' });
  });
});
