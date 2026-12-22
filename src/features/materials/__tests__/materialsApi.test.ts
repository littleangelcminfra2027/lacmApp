import { toIsoDate } from '@/utils/date';

import {
  addMaterialReceipt,
  fetchMaterialReceipts,
  fetchMaterialUsage,
  resetDemoMaterials,
  saveMaterialUsage,
} from '../api/materialsApi';

describe('materialsApi (demo mode)', () => {
  beforeEach(() => resetDemoMaterials());

  it('adds a delivery with its total and lists it first', async () => {
    await addMaterialReceipt('site-1', {
      material: 'cement',
      quantity: 120,
      unit: 'bags',
      supplier: 'Shree Balaji Building Material',
      rate: 385,
      receivedBy: '',
      date: toIsoDate(new Date()),
    });
    const [newest] = await fetchMaterialReceipts('site-1');
    expect(newest).toMatchObject({ quantity: 120, total: 46200 });
  });
});

describe('saveMaterialUsage (demo mode)', () => {
  beforeEach(() => resetDemoMaterials());

  it('replaces a day of use instead of adding to it', async () => {
    const day = toIsoDate(new Date());
    await saveMaterialUsage('site-1', day, [
      { material: 'cement', quantity: 14, unit: 'bags' },
    ]);
    await saveMaterialUsage('site-1', day, [
      { material: 'cement', quantity: 10, unit: 'bags' },
    ]);

    const today = (await fetchMaterialUsage('site-1')).filter(used => used.date === day);
    expect(today).toEqual([
      { siteId: 'site-1', material: 'cement', quantity: 10, unit: 'bags', date: day },
    ]);
  });
});
