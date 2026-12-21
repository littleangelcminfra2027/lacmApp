import { delay } from '@/utils/delay';

import { SAMPLE_HOME_FEED } from './sampleHomeFeed';
import type { HomeFeed } from './types';

/**
 * Listings shown on the customer home screen.
 *
 * Returns sample data for now in both demo and live mode, because the Supabase
 * tables for workers, machines and suppliers don't exist yet. When they do,
 * only this function changes; the hook and screens stay the same.
 */
export async function fetchHomeFeed(): Promise<HomeFeed> {
  await delay(400);
  return SAMPLE_HOME_FEED;
}
