"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/axios";
import type {
  PortalApplicationDetail,
  PortalApplicationListResponse,
  PortalApplicationsQuery,
  WithdrawApplicationPayload,
} from "@/lib/api/types";

export const portalApplicationKeys = {
  all: ["portal", "applications"] as const,
  list: (params: PortalApplicationsQuery) =>
    ["portal", "applications", "list", params] as const,
  detail: (id: string) => ["portal", "applications", "detail", id] as const,
};

export function usePortalApplications(
  params: PortalApplicationsQuery,
  enabled = true
) {
  return useQuery({
    queryKey: portalApplicationKeys.list(params),
    enabled,
    queryFn: async () => {
      const cleaned = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v !== undefined)
      );
      const res = await api.get<PortalApplicationListResponse>(
        "/portal/applications",
        { params: cleaned }
      );
      return res.data;
    },
  });
}

export function usePortalApplicationDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: portalApplicationKeys.detail(id),
    enabled: enabled && Boolean(id),
    queryFn: async () => {
      const res = await api.get<PortalApplicationDetail>(
        `/portal/applications/${id}`
      );
      return res.data;
    },
  });
}

export function useWithdrawApplication(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: WithdrawApplicationPayload) => {
      const res = await api.post<PortalApplicationDetail>(
        `/portal/applications/${id}/withdraw`,
        payload
      );
      return res.data;
    },
    onSuccess: async (updated) => {
      queryClient.setQueryData(portalApplicationKeys.detail(id), updated);
      await queryClient.invalidateQueries({
        queryKey: portalApplicationKeys.all,
      });
    },
  });
}