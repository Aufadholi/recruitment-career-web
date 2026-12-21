"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  Briefcase01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  File01Icon,
  Loading03Icon,
  UserIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { usePortalMe } from "@/features/auth/hooks";
import {
  usePortalApplicationDetail,
  useWithdrawApplication,
} from "@/features/applications/hooks";
import {
  getStatusMeta,
  isTerminalStatus,
} from "@/features/applications/status";
import { StatusProgress } from "@/features/applications/status-progress";
import { getPortalFileUrl } from "@/features/profile/hooks";
import { extractApiError } from "@/lib/api/axios";
import {
  formatDate,
  formatDateTime,
  formatFileSize,
} from "@/lib/utils/format";

const ACTOR_LABELS: Record<string, string> = {
  APPLICANT: "Pelamar",
  ADMIN: "Tim HR",
  SYSTEM: "Sistem",
};

export function ApplicationDetailClient() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = typeof params?.id === "string" ? params.id : "";
  const justSubmitted = searchParams.get("submitted") === "1";

  const { data: me, isLoading: isMeLoading } = usePortalMe();
  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = usePortalApplicationDetail(id, Boolean(me));
  const withdrawMutation = useWithdrawApplication(id);

  const [showWithdrawBox, setShowWithdrawBox] = useState(false);
  const [withdrawNote, setWithdrawNote] = useState("");
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  const handleWithdraw = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setWithdrawError(null);
    try {
      await withdrawMutation.mutateAsync({
        note: withdrawNote.trim() || undefined,
      });
      setShowWithdrawBox(false);
      setWithdrawNote("");
    } catch (err) {
      setWithdrawError(
        extractApiError(err, "Gagal menarik lamaran. Silakan coba lagi.")
      );
    }
  };

  if (isMeLoading || isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-44 animate-pulse rounded-2xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!me) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">
          Masuk untuk Melihat Detail Lamaran
        </h1>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href={`/login?next=${encodeURIComponent(`/applications/${id}`)}`}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Masuk
          </Link>
        </div>
      </div>
    );
  }

  if (isError || !detail) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p className="font-medium">Detail lamaran tidak ditemukan</p>
        <p className="mt-1">
          {extractApiError(error, "Periksa kembali tautan lamaran Anda.")}
        </p>
        <Link
          href="/applications"
          className="mt-4 inline-flex items-center gap-1.5 font-medium text-slate-900 underline underline-offset-4"
        >
          <Icon icon={ArrowLeft01Icon} size={16} />
          Kembali ke Lamaran Saya
        </Link>
      </div>
    );
  }

  const badge = getStatusMeta(detail.status);
  const canWithdraw = !isTerminalStatus(detail.status);
  const logs = detail.status_logs ?? [];
  const snapshot = detail.profile_snapshot;
  const experiences = snapshot.experiences ?? [];
  const educations = snapshot.educations ?? [];
  const ijazah = snapshot.ijazah_nilai;

  return (
    <div className="space-y-6">
      <Link
        href="/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <Icon icon={ArrowLeft01Icon} size={16} />
        Kembali ke Lamaran Saya
      </Link>

      {justSubmitted && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <Icon
            icon={CheckmarkCircle02Icon}
            size={20}
            className="mt-0.5 shrink-0"
          />
          <div>
            <p className="font-semibold">Lamaran berhasil dikirim!</p>
            <p className="mt-0.5 text-xs text-emerald-800">
              Tim HR akan meninjau berkas Anda. Pantau perkembangan tahapan
              seleksi di halaman ini.
            </p>
          </div>
        </div>
      )}

      {/* Header & Progress Bar */}
      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-slate-500">
                {detail.code}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.badgeClass}`}
              >
                {badge.label}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              {detail.job.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Icon icon={Briefcase01Icon} size={14} />
                {detail.job.code} · {detail.job.work_mode}
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon icon={Clock01Icon} size={14} />
                Dikirim {formatDateTime(detail.submitted_at)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/jobs/${detail.job.slug}`}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Lihat Lowongan
            </Link>
            {canWithdraw && (
              <button
                type="button"
                onClick={() => setShowWithdrawBox((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100"
              >
                <Icon icon={Cancel01Icon} size={15} />
                Tarik Lamaran
              </button>
            )}
          </div>
        </div>

        {showWithdrawBox && canWithdraw && (
          <form
            onSubmit={handleWithdraw}
            className="space-y-3 rounded-xl border border-red-200 bg-red-50/60 p-4"
          >
            <p className="text-sm font-semibold text-red-900">
              Konfirmasi Penarikan Lamaran
            </p>
            <p className="text-xs text-red-800">
              Tindakan ini bersifat final dan tidak dapat dibatalkan. Status
              tahapan terakhir Anda akan tercatat di riwayat.
            </p>

            {withdrawError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-white p-2.5 text-xs text-red-700">
                <Icon
                  icon={AlertCircleIcon}
                  size={15}
                  className="mt-0.5 shrink-0"
                />
                <span>{withdrawError}</span>
              </div>
            )}

            <textarea
              rows={2}
              maxLength={500}
              value={withdrawNote}
              onChange={(e) => setWithdrawNote(e.target.value)}
              placeholder="Alasan penarikan lamaran (opsional)..."
              className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-sm outline-none focus:border-red-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowWithdrawBox(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={withdrawMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {withdrawMutation.isPending && (
                  <Icon
                    icon={Loading03Icon}
                    size={14}
                    className="animate-spin"
                  />
                )}
                Ya, Tarik Lamaran
              </button>
            </div>
          </form>
        )}

        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">
            Progres Tahapan Seleksi
          </h2>
          <StatusProgress
            status={detail.status}
            statusLast={detail.status_last}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Timeline Log Status */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">
            Riwayat Perubahan Status
          </h2>
          <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-4">
            {logs.map((log) => {
              const toMeta = getStatusMeta(log.to_status);
              const fromMeta = log.from_status
                ? getStatusMeta(log.from_status)
                : null;

              return (
                <li key={log.id} className="relative">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-slate-900 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${toMeta.badgeClass}`}
                    >
                      {toMeta.label}
                    </span>
                    <span className="text-xs text-slate-500">
                      oleh {ACTOR_LABELS[log.actor_type] ?? log.actor_type}
                    </span>
                  </div>
                  {fromMeta && (
                    <p className="mt-1 text-xs text-slate-500">
                      Dari tahap {fromMeta.label}
                    </p>
                  )}
                  {log.note && (
                    <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      {log.note}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatDateTime(log.created_at)}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Snapshot Profil & Berkas */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Icon icon={UserIcon} size={18} className="text-slate-700" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Snapshot Profil & Berkas Terkirim
              </h2>
              <p className="text-xs text-slate-500">
                Data ini direkam saat lamaran dikirim dan tidak berubah meski
                profil utama diperbarui.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Nama Lengkap</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {snapshot.full_name}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Kontak</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {snapshot.email} · {snapshot.phone}
              </p>
            </div>
          </div>

          {/* Berkas Lampiran */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Dokumen Lampiran
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {detail.cv && (
                <a
                  href={getPortalFileUrl(detail.cv.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs transition hover:border-slate-400"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Icon
                      icon={File01Icon}
                      size={16}
                      className="shrink-0 text-slate-500"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        CV: {detail.cv.original_name}
                      </p>
                      <p className="text-slate-500">
                        {formatFileSize(detail.cv.size_bytes)}
                      </p>
                    </div>
                  </div>
                  <Icon
                    icon={ViewIcon}
                    size={15}
                    className="shrink-0 text-slate-600"
                  />
                </a>
              )}

              {ijazah && (
                <a
                  href={getPortalFileUrl(ijazah.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs transition hover:border-slate-400"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Icon
                      icon={File01Icon}
                      size={16}
                      className="shrink-0 text-slate-500"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        Ijazah: {ijazah.original_name}
                      </p>
                      <p className="text-slate-500">
                        {formatFileSize(ijazah.size_bytes)}
                      </p>
                    </div>
                  </div>
                  <Icon
                    icon={ViewIcon}
                    size={15}
                    className="shrink-0 text-slate-600"
                  />
                </a>
              )}

              {detail.photo && (
                <a
                  href={getPortalFileUrl(detail.photo.id)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs transition hover:border-slate-400"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Icon
                      icon={UserIcon}
                      size={16}
                      className="shrink-0 text-slate-500"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        Foto: {detail.photo.original_name}
                      </p>
                      <p className="text-slate-500">
                        {formatFileSize(detail.photo.size_bytes)}
                      </p>
                    </div>
                  </div>
                  <Icon
                    icon={ViewIcon}
                    size={15}
                    className="shrink-0 text-slate-600"
                  />
                </a>
              )}
            </div>
          </div>

          {/* Ringkasan Pendidikan */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Pendidikan ({educations.length})
            </p>
            <div className="space-y-2">
              {educations.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <p className="font-semibold text-slate-900">
                    {edu.institution_name} — {edu.education_level}
                    {edu.major ? ` ${edu.major}` : ""}
                  </p>
                  <p className="mt-0.5 text-slate-500">
                    {formatDate(edu.start_date)} –{" "}
                    {edu.is_current ? "Sekarang" : formatDate(edu.end_date)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Ringkasan Pengalaman */}
          {experiences.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pengalaman Kerja ({experiences.length})
              </p>
              <div className="space-y-2">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                  >
                    <p className="font-semibold text-slate-900">
                      {exp.job_title} · {exp.company_name}
                    </p>
                    <p className="mt-0.5 text-slate-500">
                      {exp.employment_type.name} · {exp.city_name},{" "}
                      {exp.country} · {formatDate(exp.start_date)} –{" "}
                      {exp.is_current ? "Sekarang" : formatDate(exp.end_date)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}