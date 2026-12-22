import { createSampleSites } from '../api/sampleSites';
import type { Site } from '../api/types';
import {
  budgetHealth,
  currentStage,
  floorsLabel,
  initialStages,
} from '../utils/siteUtils';

function sampleSite(overrides: Partial<Site>): Site {
  const [site] = createSampleSites();
  if (!site) {
    throw new Error('Expected a sample site');
  }
  return { ...site, ...overrides };
}

describe('siteUtils', () => {
  it('labels floors the way builders say them', () => {
    expect(floorsLabel(0)).toBe('G');
    expect(floorsLabel(2)).toBe('G+2');
  });

  it('starts a new site on its first stage', () => {
    const stages = initialStages();
    expect(stages[0]?.status).toBe('current');
    expect(stages.slice(1).every(stage => stage.status === 'upcoming')).toBe(true);
  });

  it('finds the stage under way', () => {
    expect(currentStage(sampleSite({}))?.key).toBe('structure');
  });

  it('calls a site on budget while spending keeps pace with work', () => {
    expect(
      budgetHealth(sampleSite({ budget: 100, spent: 59, progressPercent: 62 })),
    ).toEqual({ health: 'onBudget', spentPercent: 59 });
    expect(
      budgetHealth(sampleSite({ budget: 100, spent: 66, progressPercent: 62 })).health,
    ).toBe('onBudget');
    expect(
      budgetHealth(sampleSite({ budget: 100, spent: 80, progressPercent: 62 })).health,
    ).toBe('overBudget');
  });
});
