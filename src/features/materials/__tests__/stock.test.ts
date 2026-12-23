import { createSampleReceipts, createSampleUsage } from '../api/sampleMaterials';
import type { MaterialReceipt } from '../api/types';
import { formatQuantity, stockLeft } from '../utils/stock';

describe('stockLeft', () => {
  it('takes use away from what was received, per material', () => {
    const stock = stockLeft(createSampleReceipts(), createSampleUsage());
    expect(stock.map(item => [item.material, item.left, item.low])).toEqual([
      ['cement', 46, true],
      ['steel', 0.8, false],
      ['sand', 2, true],
      ['bricks', 3200, false],
    ]);
  });

  it('keeps different units apart and never goes below zero', () => {
    const [first] = createSampleReceipts();
    if (!first) {
      throw new Error('Expected a sample receipt');
    }
    const cementInKg: MaterialReceipt = { ...first, id: 'kg', unit: 'kg', quantity: 25 };
    const stock = stockLeft(
      [first, cementInKg],
      [
        {
          siteId: 'site-1',
          material: 'cement',
          quantity: 100,
          unit: 'bags',
          date: first.date,
        },
      ],
    );
    expect(stock).toHaveLength(2);
    expect(stock.find(item => item.unit === 'bags')?.left).toBe(0);
    // Low stock is only judged in the usual unit.
    expect(stock.find(item => item.unit === 'kg')?.low).toBe(false);
  });

  it('writes quantities like a site register', () => {
    expect(formatQuantity(3200)).toBe('3,200');
    expect(formatQuantity(0.8)).toBe('0.8');
  });
});
