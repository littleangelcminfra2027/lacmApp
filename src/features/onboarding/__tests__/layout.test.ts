import { onboardingIllustrationHeight } from '../utils/layout';

describe('onboardingIllustrationHeight', () => {
  it('keeps the design size on normal and tall phones', () => {
    expect(onboardingIllustrationHeight(915)).toBe(260);
    expect(onboardingIllustrationHeight(812)).toBe(260);
  });

  it('shrinks on short phones, but not below a readable size', () => {
    expect(onboardingIllustrationHeight(640)).toBe(205);
    expect(onboardingIllustrationHeight(568)).toBe(182);
    expect(onboardingIllustrationHeight(480)).toBe(170);
  });
});
