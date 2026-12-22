const DESIGN_HEIGHT = 260;
const SMALLEST_HEIGHT = 170;
/** Share of the screen height the drawing may take. */
const SCREEN_SHARE = 0.32;

/**
 * Height of the onboarding drawing: the design's 260 on most phones, smaller
 * on short ones so the title, text and buttons still fit without scrolling.
 */
export function onboardingIllustrationHeight(windowHeight: number): number {
  return Math.round(
    Math.min(DESIGN_HEIGHT, Math.max(SMALLEST_HEIGHT, windowHeight * SCREEN_SHARE)),
  );
}
