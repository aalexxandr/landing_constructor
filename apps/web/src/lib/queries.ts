'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import type {
  Landing,
  LandingListItem,
  CreateLandingInput,
  UpdateLandingInput,
} from '@workspace/shared';

export const landingKeys = {
  all: ['landings'] as const,
  lists: () => [...landingKeys.all, 'list'] as const,
  detail: (id: string) => [...landingKeys.all, 'detail', id] as const,
};

export function useLandings() {
  return useQuery<LandingListItem[]>({
    queryKey: landingKeys.lists(),
    queryFn: async () => {
      const { data } = await api.get<LandingListItem[]>('/landings');
      return data;
    },
  });
}

export function useLanding(id: string) {
  return useQuery<Landing>({
    queryKey: landingKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<Landing>(`/landings/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateLanding() {
  const queryClient = useQueryClient();
  return useMutation<Landing, Error, CreateLandingInput>({
    mutationFn: async (input) => {
      const { data } = await api.post<Landing>('/landings', input);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landingKeys.lists() });
    },
  });
}

export function useUpdateLanding(id: string) {
  const queryClient = useQueryClient();
  return useMutation<Landing, Error, UpdateLandingInput>({
    mutationFn: async (input) => {
      const { data } = await api.patch<Landing>(`/landings/${id}`, input);
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(landingKeys.detail(id), updated);
      void queryClient.invalidateQueries({ queryKey: landingKeys.lists() });
    },
  });
}

export function usePublishLanding() {
  const queryClient = useQueryClient();
  return useMutation<Landing, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.post<Landing>(`/landings/${id}/publish`);
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(landingKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: landingKeys.lists() });
    },
  });
}

export function useUnpublishLanding() {
  const queryClient = useQueryClient();
  return useMutation<Landing, Error, string>({
    mutationFn: async (id) => {
      const { data } = await api.post<Landing>(`/landings/${id}/unpublish`);
      return data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(landingKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: landingKeys.lists() });
    },
  });
}

export function useDeleteLanding() {
  const queryClient = useQueryClient();
  return useMutation<undefined, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`/landings/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landingKeys.lists() });
    },
  });
}
