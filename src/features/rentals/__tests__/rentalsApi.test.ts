import { toIsoDate } from '@/utils/date';

import {
  fetchMachine,
  fetchMyBookings,
  requestBooking,
  resetDemoBookings,
} from '../api/rentalsApi';
import { bookingSchema, emptyBooking } from '../schemas/bookingSchema';

describe('rentalsApi (demo mode)', () => {
  beforeEach(() => resetDemoBookings());

  it('sends a booking request with its estimate', async () => {
    const jcb = await fetchMachine('m-1');
    const values = bookingSchema.parse({
      ...emptyBooking('hour', 'Kumawat Villa, Jagatpura'),
      quantity: 6,
    });
    const booking = await requestBooking('demo-user', jcb, 'site-1', values);

    expect(booking).toMatchObject({
      status: 'requested',
      estimate: 7100,
      operatorIncluded: true,
      site: { id: 'site-1', label: 'Kumawat Villa, Jagatpura' },
    });
    expect(
      (await fetchMyBookings('demo-user')).some(item => item.id === booking.id),
    ).toBe(true);
    // Phones are shared: the next user must not see it.
    expect(
      (await fetchMyBookings('someone-else')).some(item => item.id === booking.id),
    ).toBe(false);
  });

  it('never books an operator for a machine that has none', async () => {
    const tanker = await fetchMachine('m-3');
    const values = bookingSchema.parse({
      ...emptyBooking('trip', 'Agarwal House'),
      quantity: 3,
    });
    const booking = await requestBooking('demo-user', tanker, null, values);
    expect(booking.operatorIncluded).toBe(false);
    expect(booking.estimate).toBe(2400);
  });

  it('only accepts days in the booking window', () => {
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const result = bookingSchema.safeParse({
      ...emptyBooking('hour', 'Agarwal House'),
      date: toIsoDate(lastMonth),
    });
    expect(result.error?.issues[0]?.message).toBe('rentals.errors.date');
  });
});
