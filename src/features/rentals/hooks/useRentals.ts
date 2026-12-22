import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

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
