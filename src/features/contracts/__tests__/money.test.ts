import { SAMPLE_BILLS, SAMPLE_WORK_ORDERS } from '../api/sampleContracts';
import { billTotals, contractStats, moneySplit, pendingBillsTotal } from '../utils/money';

const december = {
  lines: [{ label: 'Dumpers, 6 nos · December', amountRupees: 870_000 }],
  taxes: [
    { kind: 'cgst' as const, percent: 9 },
    { kind: 'sgst' as const, percent: 9 },
  ],
};

describe('contract money', () => {
  it('adds CGST and SGST to the invoice', () => {
    expect(billTotals(december)).toEqual({
      taxable: 870_000,
      taxes: [
        { kind: 'cgst', percent: 9, amount: 78_300 },
        { kind: 'sgst', percent: 9, amount: 78_300 },
      ],
      total: 1_026_600,
    });
  });

  it('takes LACM fee on the amount before tax, plus GST on the fee', () => {
    expect(moneySplit(december)).toEqual({
      companyPays: 1_026_600,
      lacmFee: 17_400,
      gstOnFee: 3_132,
      vendorReceives: 1_006_068,
    });
  });

  it('counts work orders by where they stand', () => {
    expect(contractStats(SAMPLE_WORK_ORDERS)).toEqual({
      active: 3,
      awaitingSign: 1,
      totalValue: 47_826_000,
    });
  });

  it('totals only the bills still waiting for approval', () => {
    const [first, second] = SAMPLE_BILLS;
    if (!first || !second) {
      throw new Error('sample bills missing');
    }
    expect(pendingBillsTotal([first, { ...second, status: 'approved' }])).toBe(1_026_600);
  });
});
