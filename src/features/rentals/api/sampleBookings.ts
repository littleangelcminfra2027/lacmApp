import { toIsoDate } from '@/utils/date';

import type { MachineBooking } from './types';

function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

/** Bookings for the sample site "Kumawat Villa", matching design screen 29. */
export function createSampleBookings(): MachineBooking[] {
  return [
    {
      id: 'bk-1',
      machineId: 'm-1',
      machineTitle: 'JCB 3DX Super',
      machineType: 'jcb',
      ownerId: 'mo-1',
      ownerName: 'Prakash Gurjar',
      ownerPhone: '+910000000201',
      site: { id: 'site-1', label: 'Kumawat Villa, Jagatpura' },
      date: daysFromNow(2),
      startHour: 8,
      rateUnit: 'hour',
      quantity: 6,
      operatorIncluded: true,
      estimate: 7100,
      status: 'confirmed',
    },
    {
      id: 'bk-2',
      machineId: 'm-2',
      machineTitle: 'Transit mixer with pump',
      machineType: 'transitMixer',
      ownerId: 'mo-2',
      ownerName: 'Shyam RMC',
      ownerPhone: '+910000000202',
      site: { id: 'site-1', label: 'Kumawat Villa, Jagatpura' },
      date: daysFromNow(8),
      startHour: 7,
      rateUnit: 'trip',
      quantity: 4,
      operatorIncluded: true,
      estimate: 18000,
      status: 'requested',
    },
  ];
}
