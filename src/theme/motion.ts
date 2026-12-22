import {
  FadeIn,
  FadeInDown,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  ZoomIn,
} from 'react-native-reanimated';

/**
 * Shared animation presets. They only move opacity and transforms, which the
 * UI thread can do without laying the screen out again, so they stay smooth on
 * low-end phones. Every preset is skipped when the phone has animations turned
 * off or "Remove animations" on (ReduceMotion.System).
 */

export const DURATION = {
  press: 90,
  fast: 180,
  normal: 240,
} as const;

export const motion = {
  /** A screen section fading in once its data arrives. */
  fadeIn: FadeIn.duration(DURATION.normal).reduceMotion(ReduceMotion.System),
  /** A row or card rising a little into place. */
  enterUp: FadeInDown.duration(DURATION.normal).reduceMotion(ReduceMotion.System),
  /** A row leaving the list, e.g. a declined request. */
  exit: FadeOut.duration(DURATION.fast).reduceMotion(ReduceMotion.System),
  /** Rows below a removed row sliding up into its place. */
  layout: LinearTransition.duration(DURATION.normal).reduceMotion(ReduceMotion.System),
  /** The tick on a "done" screen. */
  pop: ZoomIn.springify().damping(14).stiffness(180).reduceMotion(ReduceMotion.System),
};

/**
 * Only the first rows of a list come in, one after another. Rows further down
 * appear without animation, so scrolling a long list costs nothing extra.
 */
const ANIMATED_ROWS = 6;
const STAGGER_MS = 40;

/** Entering animation for the row at `index` in a list, or none past the first rows. */
export function listItemEntering(index: number) {
  return index < ANIMATED_ROWS ? motion.enterUp.delay(index * STAGGER_MS) : undefined;
}
