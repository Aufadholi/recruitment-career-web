"use client";

import axios from "axios";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Briefcase01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Loading03Icon,
  Location01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { usePortalMe } from "@/features/auth/hooks";
import {
  usePublicJobDetail,
  useSubmitApplication,
} from "@/features/jobs/hooks";
import { extractApiError } from "@/lib/api/axios";
import { formatDate, formatSalaryRange } from "@/lib/utils/format";

export function JobDetailClient() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const router = useRouter();

  const { data: job, isLoading, isError, error } = usePublicJobDetail(slug);
  const { data: me, isLoading: isMeLoading } = usePortalMe();
  const submitMutation = useSubmitApplication();

  const [applyError, setApplyError] = useState<string | null>(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  const handleApply = async () => {
    if (!job) return;
    setApplyError(null);
    setAlreadyApplied(false);

    try {
      const created = await submitMutation.mutateAsync(job.id);
      router.push(`/applications/${created.id}?submitted=1`);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setAlreadyApplied(true);
        return;
      }
      setApplyError(
        extractApiError(err, "Gagal mengirim lamaran. Silakan coba lagi.")
      );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p className="font-medium">Lowongan tidak ditemukan atau sudah tutup</p>
        <p className="mt-1">
          {extractApiError(error, "Periksa kembali tautan lowongan.")}
        </p>
        <Link
          href="/jobs"
          className="mt-4 inline-flex items-center gap-1.5 font-medium text-slate-900 underline underline-offset-4"
        >
          <Icon icon={ArrowLeft01Icon} size={16} />
          Kembali ke daftar lowongan
        </Link>
      </div>
    );
  }

  const skills = job.skills ?? [];
  const locationLabel = job.job_location.province
    ? `${job.job_location.name} — ${job.job_location.city}, ${job.job_location.province}`
    : `${job.job_location.name} — ${job.job_location.city}`;
  const currentJobPath = `/jobs/${job.slug}`;

  return (
    <div className="space-y-6">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <Icon icon={ArrowLeft01Icon} size={16} />
        Kembali ke Daftar Lowongan
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <article className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="rounded-full bg-slate-900 px-3 py-1 text-white">
                {job.work_mode}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                {job.employment_type.name}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                {job.job_level.name}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                {job.department.name}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {job.title}
            </h1>

            {job.summary && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {job.summary}
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 text-sm text-slate-700 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Icon
                  icon={Location01Icon}
                  size={18}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <span>{locationLabel}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Icon
                  icon={Briefcase01Icon}
                  size={18}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <span>
                  {formatSalaryRange(
                    job.salary_min,
                    job.salary_max,
                    job.salary_currency
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Icon
                  icon={UserGroupIcon}
                  size={18}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <span>Kebutuhan {job.headcount} kandidat</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Icon
                  icon={Clock01Icon}
                  size={18}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <span>
                  {job.expires_at
                    ? `Batas lamaran ${formatDate(job.expires_at)}`
                    : `Diterbitkan ${formatDate(job.published_at)}`}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <section>
              <h2 className="text-lg font-semibold text-slate-900">
                Deskripsi Pekerjaan
              </h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {job.description}
              </div>
            </section>

            <section className="border-t border-slate-100 pt-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Kualifikasi & Persyaratan
              </h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {job.requirements}
              </div>
            </section>

            {job.benefits && (
              <section className="border-t border-slate-100 pt-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Benefit & Fasilitas
                </h2>
                <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {job.benefits}
                </div>
              </section>
            )}

            {skills.length > 0 && (
              <section className="border-t border-slate-100 pt-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Keahlian yang Dibutuhkan
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill.id}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium ${
                        skill.is_required
                          ? "bg-slate-900 text-white"
                          : "border border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {skill.name}
                      {skill.is_required ? " (Wajib)" : ""}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">
              Tertarik dengan posisi ini?
            </h2>

            {applyError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <Icon
                  icon={AlertCircleIcon}
                  size={16}
                  className="mt-0.5 shrink-0"
                />
                <span>{applyError}</span>
              </div>
            )}

            {alreadyApplied && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
                <p className="font-medium">
                  Anda sudah melamar pada posisi ini.
                </p>
                <Link
                  href="/applications"
                  className="mt-2 inline-flex items-center gap-1 font-semibold underline underline-offset-4"
                >
                  Lihat progres lamaran
                  <Icon icon={ArrowRight01Icon} size={14} />
                </Link>
              </div>
            )}

            {isMeLoading ? (
              <div className="mt-4 h-11 animate-pulse rounded-xl bg-slate-100" />
            ) : !me ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-slate-600">
                  Masuk atau buat akun pelamar terlebih dahulu untuk mengirim
                  lamaran.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(currentJobPath)}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Masuk untuk Melamar
                  <Icon icon={ArrowRight01Icon} size={16} />
                </Link>
                <Link
                  href={`/register?next=${encodeURIComponent(
                    `/profile?onboarding=1&next=${encodeURIComponent(
                      currentJobPath
                    )}`
                  )}`}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Daftar Akun Baru
                </Link>
              </div>
            ) : !me.is_profile_completed ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                  Lengkapi profil Anda terlebih dahulu (identitas, CV PDF, data
                  ayah & ibu, dan minimal 1 riwayat pendidikan) sebelum mengirim
                  lamaran pertama.
                </div>
                <Link
                  href={`/profile?next=${encodeURIComponent(currentJobPath)}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Lengkapi Profil & Lamar
                  <Icon icon={ArrowRight01Icon} size={16} />
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <Icon
                    icon={CheckmarkCircle02Icon}
                    size={16}
                    className="mt-0.5 shrink-0"
                  />
                  <span>
                    Profil Anda sudah lengkap. Data profil dan CV aktif akan
                    dikirim sebagai snapshot lamaran ini.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={submitMutation.isPending || alreadyApplied}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitMutation.isPending ? (
                    <>
                      <Icon
                        icon={Loading03Icon}
                        size={18}
                        className="animate-spin"
                      />
                      Mengirim Lamaran...
                    </>
                  ) : (
                    <>
                      Lamar Sekarang
                      <Icon icon={ArrowRight01Icon} size={16} />
                    </>
                  )}
                </button>
                <Link
                  href="/profile"
                  className="block text-center text-xs font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900"
                >
                  Periksa atau perbarui profil sebelum melamar
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}