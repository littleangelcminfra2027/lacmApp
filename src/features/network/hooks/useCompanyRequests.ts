import { useMutation } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import {
  submitMeetingRequest,
  submitVendorRequest,
  submitWorkApplication,
} from '../api/requestsApi';
import type { MeetingRequest, VendorRequest, WorkApplication } from '../api/requestTypes';

function useSignedInUserId(): () => string {
  const userId = useSessionStore(state => state.user?.id);
  return () => {
    if (!userId) {
      throw new Error('Sign in to contact companies');
    }
    return userId;
  };
}

export function useSubmitWorkApplication() {
  const requireUser = useSignedInUserId();
  return useMutation({
    mutationFn: (application: WorkApplication) =>
      submitWorkApplication(requireUser(), application),
  });
}

export function useSubmitVendorRequest() {
  const requireUser = useSignedInUserId();
  return useMutation({
    mutationFn: (request: VendorRequest) => submitVendorRequest(requireUser(), request),
  });
}

export function useSubmitMeetingRequest() {
  const requireUser = useSignedInUserId();
  return useMutation({
    mutationFn: (request: MeetingRequest) => submitMeetingRequest(requireUser(), request),
  });
}
