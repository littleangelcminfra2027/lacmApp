import {
  approveBill,
  fetchBills,
  fetchWorkOrder,
  fetchWorkOrders,
  resetDemoContracts,
} from '../api/contractsApi';

describe('contractsApi (demo)', () => {
  afterEach(() => resetDemoContracts());

  it('serves contracts only to the sample company', async () => {
    expect((await fetchWorkOrders('co-1')).length).toBeGreaterThan(0);
    expect(await fetchWorkOrders('co-2')).toEqual([]);
    expect(await fetchBills('co-2')).toEqual([]);
    expect(await fetchWorkOrder('nope')).toBeNull();
  });

  it('records an approval', async () => {
    await approveBill('bill-0458');
    const bills = await fetchBills('co-1');
    expect(bills.find(bill => bill.id === 'bill-0458')?.status).toBe('approved');

    resetDemoContracts();
    const again = await fetchBills('co-1');
    expect(again.find(bill => bill.id === 'bill-0458')?.status).toBe('pending');
  });
});
