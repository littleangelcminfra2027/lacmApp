import { supabase } from '@/services/supabase/client';
import { delay } from '@/utils/delay';

import type { AddSiteValues } from '../schemas/addSiteSchema';
import { initialStages } from '../utils/siteUtils';
import { createSampleSites } from './sampleSites';
import type { Site, SiteStage } from './types';

/**
 * A customer's or contractor's building sites. In demo mode they live in
 * memory for this app session, starting from the sample sites. In live mode
 * they are saved to Supabase. Money spent and workers today will add up from
 * attendance, wages and expenses (design screens 26 to 31); until those are
 * built, live sites show zero for them. Only this file changes when they land.
 */

const SITES_TABLE = 'sites';
const DEMO_DELAY_MS = 300;

let demoSites: Site[] = createSampleSites();

/** Puts the demo sites back to the samples. Used by tests and between users. */
export function resetDemoSites(): void {
  demoSites = createSampleSites();
}

interface SiteRow {
  id: string;
  name: string;
  address: string;
  work_type: Site['workType'];
  floors_above_ground: number;
  start_date: string;
  handover_date: string | null;
  owner_name: string | null;
  engineer_name: string | null;
  budget: number;
  progress_percent: number;
  stages: SiteStage[];
}

const SITE_COLUMNS =
  'id, name, address, work_type, floors_above_ground, start_date, handover_date, owner_name, engineer_name, budget, progress_percent, stages';

function fromRow(row: SiteRow): Site {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    workType: row.work_type,
    floorsAboveGround: row.floors_above_ground,
    startDate: row.start_date,
    handoverDate: row.handover_date,
    ownerName: row.owner_name,
    engineerName: row.engineer_name,
    budget: row.budget,
    spent: 0,
    spentThisMonth: 0,
    workersToday: 0,
    progressPercent: row.progress_percent,
    stages: row.stages,
  };
}

export async function fetchMySites(userId: string): Promise<Site[]> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    return demoSites;
  }
  const { data, error } = await supabase
    .from(SITES_TABLE)
    .select(SITE_COLUMNS)
    .eq('created_by', userId)
    .order('created_at', { ascending: false })
    .returns<SiteRow[]>();
  if (error) {
    throw new Error(error.message);
  }
  return data.map(fromRow);
}

export async function addSite(userId: string, values: AddSiteValues): Promise<Site> {
  if (!supabase) {
    await delay(DEMO_DELAY_MS);
    const site: Site = {
      id: `site-${Date.now()}`,
      ...values,
      handoverDate: null,
      ownerName: null,
      engineerName: null,
      spent: 0,
      spentThisMonth: 0,
      workersToday: 0,
      progressPercent: 0,
      stages: initialStages(),
    };
    demoSites = [site, ...demoSites];
    return site;
  }
  const { data, error } = await supabase
    .from(SITES_TABLE)
    .insert({
      created_by: userId,
      name: values.name,
      address: values.address,
      work_type: values.workType,
      floors_above_ground: values.floorsAboveGround,
      start_date: values.startDate,
      budget: values.budget,
      stages: initialStages(),
    })
    .select(SITE_COLUMNS)
    .single<SiteRow>();
  if (error) {
    throw new Error(error.message);
  }
  return fromRow(data);
}
