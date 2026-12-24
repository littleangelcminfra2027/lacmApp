import { fetchDirectory, fetchLiveRequirements, fetchTenders } from '../api/networkApi';
import { alertSettingsSchema } from '../schemas/alertSettingsSchema';
import { DEFAULT_ALERT_SETTINGS } from '../store/alertSettingsStore';

describe('fetchLiveRequirements (demo)', () => {
  it('keeps only the chosen kinds within the distance, newest first', async () => {
    const live = await fetchLiveRequirements({ kinds: ['machine'], distanceKm: 150 });
    expect(live.map(item => item.need.id)).toEqual(['pr-1-n3', 'pr-3-n1']);
    const times = live.map(item => item.need.postedAt);
    expect([...times].sort().reverse()).toEqual(times);
  });

  it('shows needs from anywhere for all India', async () => {
    const live = await fetchLiveRequirements({ kinds: ['machine'], distanceKm: null });
    expect(live.map(item => item.project.id)).toContain('pr-4');
  });
});

describe('fetchTenders (demo)', () => {
  it('filters by type and lists the soonest closing first', async () => {
    const tenders = await fetchTenders('tender');
    expect(tenders.map(tender => tender.id)).toEqual(['td-1', 'td-2', 'td-5']);
  });
});

describe('fetchDirectory (demo)', () => {
  it('lists every officer with their company', async () => {
    const entries = await fetchDirectory();
    expect(entries).toHaveLength(11);
    expect(entries[0]).toMatchObject({
      companyId: 'co-1',
      companyName: 'Suryaveer Renewables Pvt Ltd',
      officer: { name: 'Vikram Singh Shekhawat', level: 'projectManager' },
    });
  });
});

describe('alertSettingsSchema', () => {
  it('accepts the defaults and needs at least one kind', () => {
    expect(alertSettingsSchema.safeParse(DEFAULT_ALERT_SETTINGS).success).toBe(true);
    expect(
      alertSettingsSchema.safeParse({ ...DEFAULT_ALERT_SETTINGS, kinds: [] }).success,
    ).toBe(false);
  });
});
