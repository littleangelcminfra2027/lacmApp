import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSessionStore } from '@/store/sessionStore';

import { fetchMyProfile, updateMyProfile, type MyProfile } from '../api/profileApi';

export const profileQueryKeys = {
  mine: (userId: string) => ['profile', userId] as const,
};

export function useMyProfile() {
  const userId = useSessionStore(state => state.user?.id ?? '');
  return useQuery({
    queryKey: profileQueryKeys.mine(userId),
    queryFn: () => fetchMyProfile(userId),
    enabled: userId !== '',
  });
}

export function useUpdateMyProfile() {
  const userId = useSessionStore(state => state.user?.id);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (profile: MyProfile) => {
      if (!userId) {
        throw new Error('Sign in to edit your profile');
      }
      return updateMyProfile(userId, profile);
    },
    onSuccess: (_, profile) => {
      if (userId) {
        queryClient.setQueryData(profileQueryKeys.mine(userId), profile);
      }
    },
  });
}
