import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { useSessionStore } from '@/store/sessionStore';
import { matchesWords } from '@/utils/matchesWords';

import {
  fetchMachine,
  fetchMachines,
  fetchMyBookings,
  requestBooking,
} from '../api/rentalsApi';
import type { RentalMachine } from '../api/types';
import type { BookingValues } from '../schemas/bookingSchema';

export const rentalQueryKeys = {
  machines: ['rentals', 'machines'] as const,
  machine: (machineId: string) => ['rentals', 'machines', machineId] as const,
  bookings: (customerId: string) => ['rentals', 'bookings', customerId] as const,
};

export function useMachines() {
  return useQuery({ queryKey: rentalQueryKeys.machines, queryFn: fetchMachines });
}

/** Machines for hire that match the words typed on Search; none until something is typed. */
export function useMachineSearch(query: string) {
  const { t } = useTranslation();
  return useQuery({
    queryKey: rentalQueryKeys.machines,
    queryFn: fetchMachines,
    select: machines =>
      machines.filter(machine =>
        matchesWords(query, [
          machine.title,
          machine.model,
          t(`machineTypes.${machine.machineType}`),
          machine.ownerName,
          machine.area,
        ]),
      ),
  });
}

export function useMachine(machineId: string) {
  return useQuery({
    queryKey: rentalQueryKeys.machine(machineId),
    queryFn: () => fetchMachine(machineId),
  });
}

function useMyBookingsQueryOptions() {
  const userId = useSessionStore(state => state.user?.id ?? '');
  return {
    queryKey: rentalQueryKeys.bookings(userId),
    queryFn: () => fetchMyBookings(userId),
    enabled: userId !== '',
  };
}

export function useMyBookings() {
  return useQuery(useMyBookingsQueryOptions());
}

export function useMyBooking(bookingId: string) {
  return useQuery({
    ...useMyBookingsQueryOptions(),
    select: bookings => bookings.find(booking => booking.id === bookingId),
  });
}

export function useRequestBooking() {
  const userId = useSessionStore(state => state.user?.id);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      machine,
      siteId,
      values,
    }: {
      machine: RentalMachine;
      siteId: string | null;
      values: BookingValues;
    }) => {
      if (!userId) {
        throw new Error('Sign in to book a machine');
      }
      return requestBooking(userId, machine, siteId, values);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rentals', 'bookings'] }),
  });
}
