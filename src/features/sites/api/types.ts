import type { SiteStageKey, SiteWorkType } from '../constants/sites';

export type SiteStageStatus = 'done' | 'current' | 'upcoming';

export interface SiteStage {
  key: SiteStageKey;
  status: SiteStageStatus;
  /** ISO date the stage finished, for done stages. */
  doneOn: string | null;
}

export interface Site {
  id: string;
  name: string;
  address: string;
  workType: SiteWorkType;
  /** Floors above ground: 0 is ground only, 1 is "G+1". */
  floorsAboveGround: number;
  /** ISO dates. */
  startDate: string;
  handoverDate: string | null;
  ownerName: string | null;
  engineerName: string | null;
  budget: number;
  spent: number;
  spentThisMonth: number;
  workersToday: number;
  /** 0 to 100. */
  progressPercent: number;
  stages: SiteStage[];
}
