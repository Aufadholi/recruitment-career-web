"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Briefcase01Icon,
  Clock01Icon,
  Location01Icon,
  Search01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import {
  usePublicEmploymentTypes,
  usePublicJobs,
} from "@/features/jobs/hooks";
import { extractApiError } from "@/lib/api/axios";
import type { PublicJobsQuery } from "@/lib/api/types";
import { formatDate, formatSalaryRange } from "@/lib/utils/format";

const WORK_MODE_OPTIONS: {
  label: string;
  value: NonNullable<PublicJobsQuery["work_mode"]>;
}[] = [
  { label: "Semua Mode Kerja", value: "" },
  { label: "Onsite", value: "ONSITE" },
  { label: "Hybrid", value: "HYBRID" },
  { label: "Remote", value: "REMOTE" },
];

export default function JobsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [workMode, setWorkMode] =
    useState<NonNullable<PublicJobsQuery["work_mode"]>>("");
  const [employmentTypeId, setEmploymentTypeId] = useState("");
  const [page, setPage] = useState(1);

  const { data: employmentTypes } = usePublicEmploymentTypes();
  const { data, isLoading, isError, error } = usePublicJobs({
    page,
    limit: 9,
    search,
    work_mode: workMode,
    employment_type_id: employmentTypeId || undefined,
  });

  const jobs = data?.data ?? [];
  const meta = data?.meta;

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearch("");
    setWorkMode("");
    setEmploymentTypeId("");
    setPage(1);
  };

  const hasActiveFilter = Boolean(search || workMode || employmentTypeId);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Lowongan Kerja Tersedia
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Temukan posisi yang sesuai dengan keahlian Anda dan pantau seluruh
            tahapan seleksi secara transparan.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12"
        >
          <div className="relative md:col-span-5">
            <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
              <Icon icon={Search01Icon} size={18} />
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari posisi atau jabatan..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <select
            aria-label="Filter mode kerja"
            value={workMode}
            onChange={(e) => {
              setWorkMode(
                e.target.value as NonNullable<PublicJobsQuery["work_mode"]>
              );
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 md:col-span-3"
          >
            {WORK_MODE_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter tipe pekerjaan"
            value={employmentTypeId}
            onChange={(e) => {
              setEmploymentTypeId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 md:col-span-2"
          >
            <option value="">Semua Tipe</option>
            {employmentTypes?.map((et) => (
              <option key={et.id} value={et.id}>
                {et.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 md:col-span-2"
          >
            Cari
          </button>
        </form>

        {hasActiveFilter && (
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span>
              Menampilkan {meta?.total_items ?? jobs.length} lowongan sesuai
              filter
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-medium text-slate-900 underline underline-offset-4 hover:text-slate-700"
            >
              Reset filter
            </button>
          </div>
        )}
      </section>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <Icon icon={AlertCircleIcon} size={20} className="shrink-0" />
          <div>
            <p className="font-medium">Gagal memuat daftar lowongan</p>
            <p className="mt-1 text-red-600">
              {extractApiError(error, "Periksa koneksi ke server backend.")}
            </p>
          </div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-medium text-slate-900">
            Belum ada lowongan yang sesuai
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Coba ubah kata kunci pencarian atau hapus filter yang aktif.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => {
              const skills = job.skills ?? [];
              const locationLabel = job.job_location.province
                ? `${job.job_location.city}, ${job.job_location.province}`
                : job.job_location.city;

              return (
                <Link
                  key={job.id}
                  href={`/jobs/${job.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-400 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                        {job.work_mode}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                        {job.employment_type.name}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                        {job.job_level.name}
                      </span>
                    </div>

                    <h2 className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-slate-700">
                      {job.title}
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {job.department.name}
                    </p>

                    {job.summary && (
                      <p className="mt-2.5 line-clamp-2 text-sm text-slate-600">
                        {job.summary}
                      </p>
                    )}

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Icon
                          icon={Location01Icon}
                          size={15}
                          className="shrink-0 text-slate-400"
                        />
                        <span className="truncate">{locationLabel}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon
                          icon={Briefcase01Icon}
                          size={15}
                          className="shrink-0 text-slate-400"
                        />
                        <span>
                          {formatSalaryRange(
                            job.salary_min,
                            job.salary_max,
                            job.salary_currency
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon
                          icon={UserGroupIcon}
                          size={15}
                          className="shrink-0 text-slate-400"
                        />
                        <span>Kebutuhan {job.headcount} orang</span>
                      </div>
                    </div>

                    {skills.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill.id}
                            className="rounded-md border border-slate-200 px-2 py-0.5 text-xs text-slate-600"
                          >
                            {skill.name}
                          </span>
                        ))}
                        {skills.length > 4 && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                            +{skills.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Icon icon={Clock01Icon} size={14} />
                      {job.expires_at
                        ? `Tutup ${formatDate(job.expires_at)}`
                        : `Terbit ${formatDate(job.published_at)}`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                      Detail
                      <Icon icon={ArrowRight01Icon} size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {meta && meta.total_pages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="text-slate-600">
                Halaman {meta.page} dari {meta.total_pages} ({meta.total_items}{" "}
                lowongan)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon icon={ArrowLeft01Icon} size={16} />
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={page >= meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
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