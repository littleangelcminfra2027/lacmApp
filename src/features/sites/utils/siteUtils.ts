import { ON_BUDGET_MARGIN, SITE_STAGES } from '../constants/sites';
import type { Site, SiteStage } from '../api/types';

/** "G", "G+1", "G+2" ... */
export function floorsLabel(floorsAboveGround: number): string {
  return floorsAboveGround === 0 ? 'G' : `G+${floorsAboveGround}`;
}

/** Stages for a new site: the first is under way, the rest not started. */
export function initialStages(): SiteStage[] {
  return SITE_STAGES.map((key, index) => ({
    key,
    status: index === 0 ? 'current' : 'upcoming',
    doneOn: null,
  }));
}

export function currentStage(site: Site): SiteStage | undefined {
  return site.stages.find(stage => stage.status === 'current');
}

export type BudgetHealth = 'onBudget' | 'overBudget';

/**
 * Compares money spent with work done. Spending a little ahead of progress
 * (within ON_BUDGET_MARGIN points) still counts as on budget.
 */
export function budgetHealth(site: Site): {
  health: BudgetHealth;
  spentPercent: number;
} {
  const spentPercent = site.budget > 0 ? Math.round((site.spent / site.budget) * 100) : 0;
  const health =
    spentPercent <= site.progressPercent + ON_BUDGET_MARGIN ? 'onBudget' : 'overBudget';
  return { health, spentPercent };
}
