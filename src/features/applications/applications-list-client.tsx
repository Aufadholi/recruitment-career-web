"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Briefcase01Icon,
  Clock01Icon,
  File01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { usePortalMe } from "@/features/auth/hooks";
import { usePortalApplications } from "@/features/applications/hooks";
import { getStatusMeta } from "@/features/applications/status";
import { extractApiError } from "@/lib/api/axios";
import type { PortalApplicationsQuery } from "@/lib/api/types";
import { formatDateTime } from "@/lib/utils/format";

const STATUS_FILTER_OPTIONS: {
  label: string;
  value: NonNullable<PortalApplicationsQuery["status"]>;
}[] = [
  { label: "Semua Status", value: "" },
  { label: "Lamaran Masuk", value: "APPLIED" },
  { label: "Psikotest", value: "PSIKOTEST" },
  { label: "Tes DISC", value: "DISC" },
  { label: "Tes Kraepelin", value: "KRAEPELIN" },
  { label: "Diterima", value: "ACCEPTED" },
  { label: "Tidak Lolos", value: "REJECTED" },
  { label: "Ditarik Pelamar", value: "WITHDRAW" },
];

export function ApplicationsListClient() {
  const { data: me, isLoading: isMeLoading } = usePortalMe();
  const [status, setStatus] =
    useState<NonNullable<PortalApplicationsQuery["status"]>>("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = usePortalApplications(
    { page, limit: 10, status },
    Boolean(me)
  );

  if (isMeLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!me) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">
          Masuk untuk Melihat Lamaran
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Pantau seluruh progres seleksi Anda setelah masuk ke akun pelamar.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/login?next=/applications"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Masuk
          </Link>
          <Link
            href="/register?next=/applications"
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Daftar
          </Link>
        </div>
      </div>
    );
  }

  const items = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Lamaran Saya
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau status setiap lamaran beserta riwayat tahapan seleksi Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter status lamaran"
            value={status}
            onChange={(e) => {
              setStatus(
                e.target.value as NonNullable<
                  PortalApplicationsQuery["status"]
                >
              );
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-slate-900"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <Icon icon={Briefcase01Icon} size={16} />
            Cari Lowongan
          </Link>
        </div>
      </section>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <Icon icon={AlertCircleIcon} size={20} className="shrink-0" />
          <div>
            <p className="font-medium">Gagal memuat riwayat lamaran</p>
            <p className="mt-1">
              {extractApiError(error, "Terjadi kesalahan saat mengambil data.")}
            </p>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Icon icon={File01Icon} size={22} />
          </div>
          <p className="mt-3 text-base font-medium text-slate-900">
            {status
              ? "Tidak ada lamaran pada status ini"
              : "Belum ada lamaran yang dikirim"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {status
              ? "Coba pilih filter status lain."
              : "Mulai jelajahi lowongan yang tersedia dan kirim lamaran pertama Anda."}
          </p>
          {!status && (
            <Link
              href="/jobs"
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Lihat Lowongan
              <Icon icon={ArrowRight01Icon} size={16} />
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => {
              const badge = getStatusMeta(item.status);
              const lastBadge = item.status_last
                ? getStatusMeta(item.status_last)
                : null;

              return (
                <Link
                  key={item.id}
                  href={`/applications/${item.id}`}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-400 hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-slate-500">
                        {item.code}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.badgeClass}`}
                      >
                        {badge.label}
                      </span>
                      {lastBadge && (
                        <span className="text-xs text-slate-500">
                          (Terakhir di: {lastBadge.label})
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-semibold text-slate-900 group-hover:text-slate-700">
                      {item.job.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>{item.job.code}</span>
                      <span>{item.job.work_mode}</span>
                      <span className="inline-flex items-center gap-1">
                        <Icon icon={Clock01Icon} size={14} />
                        Dikirim {formatDateTime(item.submitted_at)}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-slate-900">
                    Lihat Progres
                    <Icon icon={ArrowRight01Icon} size={16} />
                  </span>
                </Link>
              );
            })}
          </div>

          {meta && meta.total_pages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-slate-600">
                Halaman {meta.page} dari {meta.total_pages} ({meta.total_items}{" "}
                lamaran)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  <Icon icon={ArrowLeft01Icon} size={16} />
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  Berikutnya
                  <Icon icon={ArrowRight01Icon} size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}