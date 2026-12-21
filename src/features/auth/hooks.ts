"use client";

import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/axios";
import type {
  ApplicantProfile,
  LoginPayload,
  RegisterPayload,
} from "@/lib/api/types";

export const portalAuthKeys = {
  me: ["portal", "me"] as const,
};

export function usePortalMe() {
  return useQuery<ApplicantProfile | null>({
    queryKey: portalAuthKeys.me,
    queryFn: async () => {
      try {
        const res = await api.get<ApplicantProfile>("/portal/me");
        return res.data;
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function usePortalRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const res = await axios.post("/api/portal/auth/register", payload);
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: portalAuthKeys.me });
    },
  });
}

export function usePortalLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const res = await axios.post("/api/portal/auth/login", payload);
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: portalAuthKeys.me });
    },
  });
}

export function usePortalLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await axios.post("/api/portal/auth/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(portalAuthKeys.me, null);
      queryClient.removeQueries({ queryKey: ["portal"] });
    },
  });
}