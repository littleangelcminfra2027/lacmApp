import {
  fetchEarnings,
  fetchRequests,
  remindPayment,
  resetDemoProvider,
  respondToRequest,
  sendQuote,
} from '../api/providerApi';

describe('provider demo API', () => {
  beforeEach(resetDemoProvider);

  it('lists requests newest first and saves an answer', async () => {
    const requests = await fetchRequests();
    expect(requests.map(request => request.kind)).toEqual([
      'job',
      'quote',
      'booking',
      'hire',
    ]);

    await respondToRequest('rq-4', 'declined');
    const hire = (await fetchRequests()).find(request => request.id === 'rq-4');
    expect(hire?.status).toBe('declined');
  });

  it('answers a quote request only with a quote', async () => {
    await expect(respondToRequest('rq-2', 'accepted')).rejects.toThrow();

    await sendQuote({
      requestId: 'rq-2',
      lineItems: [{ title: 'Tile laying labour', detail: '', amount: 6160 }],
      total: 6160,
      startDate: '2026-12-23',
      finishBy: '2026-12-27',
      note: '',
      validUntil: null,
    });
    const quote = (await fetchRequests()).find(request => request.id === 'rq-2');
    expect(quote).toMatchObject({ status: 'quoted', quotedTotal: 6160 });
  });

  it('marks a payment reminder', async () => {
    const unpaid = (await fetchEarnings()).find(item => item.paidOn === null);
    expect(unpaid).toBeDefined();
    const reminded = await remindPayment(unpaid!.id);
    expect(reminded.remindedOn).not.toBeNull();
  });
});
