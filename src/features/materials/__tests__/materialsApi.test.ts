import { toIsoDate } from '@/utils/date';

import {
  addMaterialReceipt,
  fetchMaterialReceipts,
  resetDemoMaterials,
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
