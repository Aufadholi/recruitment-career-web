"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/axios";
import type {
  ApplicantFileItem,
  ApplicantProfile,
  RegionListResponse,
  UpdateProfilePayload,
} from "@/lib/api/types";
import { portalAuthKeys } from "@/features/auth/hooks";

export type UploadFileTarget = "cv" | "photo" | "ijazah";

export const MAX_FILE_SIZE_BYTES = 500 * 1024; // 500 KB

export const regionKeys = {
  provinces: ["regions", "provinces"] as const,
  regencies: (provinceCode: string) =>
    ["regions", "regencies", provinceCode] as const,
};

export function useProvinces() {
  return useQuery({
    queryKey: regionKeys.provinces,
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: async () => {
      const res = await api.get<RegionListResponse>("/regions/provinces");
      return res.data.data ?? [];
    },
  });
}

export function useRegencies(provinceCode?: string) {
  return useQuery({
    queryKey: regionKeys.regencies(provinceCode ?? ""),
    enabled: Boolean(provinceCode),
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: async () => {
      const res = await api.get<RegionListResponse>(
        `/regions/provinces/${provinceCode}/regencies`
      );
      return res.data.data ?? [];
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const res = await api.put<ApplicantProfile>("/portal/profile", payload);
      return res.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(portalAuthKeys.me, updated);
    },
  });
}

export function useUploadProfileFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      target,
      file,
    }: {
      target: UploadFileTarget;
      file: File;
    }) => {
      if (file.size === 0) {
        throw new Error("File tidak boleh kosong.");
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        throw new Error("Ukuran file melebihi batas maksimal 500 KB.");
      }

      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post<ApplicantFileItem>(
        `/portal/profile/files/${target}`,
        formData
      );
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: portalAuthKeys.me });
    },
  });
}

export function getPortalFileUrl(fileId: string): string {
  return `/api/proxy/portal/files/${fileId}`;
}