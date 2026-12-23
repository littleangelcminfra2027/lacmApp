/**
 * Limits that keep layouts intact from small 320 dp phones to tablets.
 */

/**
 * The app is built for phones. On tablets and unfolded foldables it stays a
 * centred column this wide instead of stretching cards across the screen.
 */
export const MAX_APP_WIDTH = 720;

/**
 * Text follows the phone's font size setting up to this much larger, so
 * people who need big text get it without labels breaking out of buttons.
 */
export const MAX_FONT_SCALE = 1.35;
