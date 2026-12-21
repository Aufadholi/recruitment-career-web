"use client";

import { Delete02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { useRegencies } from "@/features/profile/hooks";
import type { RegionItem } from "@/lib/api/types";

export interface ExperienceDraft {
  key: string;
  company_name: string;
  job_title: string;
  employment_type_id: string;
  country: string;
  province_code: string;
  province_name: string;
  city_name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
}

interface EmploymentTypeOption {
  id: string;
  name: string;
}

interface ExperienceCardProps {
  index: number;
  value: ExperienceDraft;
  provinces: RegionItem[];
  employmentTypes: EmploymentTypeOption[];
  onChange: (next: ExperienceDraft) => void;
  onRemove: () => void;
}

export function ExperienceCard({
  index,
  value,
  provinces,
  employmentTypes,
  onChange,
  onRemove,
}: ExperienceCardProps) {
  const isIndonesia = value.country.trim().toLowerCase() === "indonesia";
  const { data: regencies = [], isLoading: loadingRegencies } = useRegencies(
    isIndonesia ? value.province_code : undefined
  );

  const handleProvinceChange = (code: string) => {
    const selected = provinces.find((p) => p.code === code);
    onChange({
      ...value,
      province_code: code,
      province_name: selected?.name ?? "",
      city_name: "",
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Pengalaman Kerja #{index + 1}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
        >
          <Icon icon={Delete02Icon} size={15} />
          Hapus
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Nama Perusahaan *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={150}
            value={value.company_name}
            onChange={(e) =>
              onChange({ ...value, company_name: e.target.value })
            }
            placeholder="PT Contoh Teknologi"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Posisi / Jabatan *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={value.job_title}
            onChange={(e) => onChange({ ...value, job_title: e.target.value })}
            placeholder="Fullstack Developer"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Tipe Pekerjaan *
          </label>
          <select
            required
            value={value.employment_type_id}
            onChange={(e) =>
              onChange({ ...value, employment_type_id: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          >
            <option value="">Pilih tipe pekerjaan</option>
            {employmentTypes.map((et) => (
              <option key={et.id} value={et.id}>
                {et.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Negara *
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={value.country}
            onChange={(e) => {
              const nextCountry = e.target.value;
              const stillId = nextCountry.trim().toLowerCase() === "indonesia";
              onChange({
                ...value,
                country: nextCountry,
                province_code: stillId ? value.province_code : "",
                province_name: stillId ? value.province_name : "",
              });
            }}
            placeholder="Indonesia"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
        </div>

        {isIndonesia && provinces.length > 0 ? (
          <>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Provinsi
              </label>
              <select
                value={value.province_code}
                onChange={(e) => handleProvinceChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
              >
                <option value="">Pilih provinsi</option>
                {provinces.map((prov) => (
                  <option key={prov.code} value={prov.code}>
                    {prov.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Kota / Kabupaten *
              </label>
              {value.province_code && regencies.length > 0 ? (
                <select
                  required
                  value={value.city_name}
                  onChange={(e) =>
                    onChange({ ...value, city_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                >
                  <option value="">Pilih kota/kabupaten</option>
                  {regencies.map((reg) => (
                    <option key={reg.code} value={reg.name}>
                      {reg.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={value.city_name}
                  onChange={(e) =>
                    onChange({ ...value, city_name: e.target.value })
                  }
                  placeholder={
                    loadingRegencies
                      ? "Memuat daftar kota..."
                      : "Contoh: Kota Semarang"
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                />
              )}
            </div>
          </>
        ) : (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Kota *
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={value.city_name}
              onChange={(e) =>
                onChange({ ...value, city_name: e.target.value })
              }
              placeholder="Contoh: Singapore"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Tanggal Mulai *
          </label>
          <input
            type="date"
            required
            value={value.start_date}
            onChange={(e) =>
              onChange({ ...value, start_date: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Tanggal Selesai
          </label>
          <input
            type="date"
            disabled={value.is_current}
            value={value.is_current ? "" : value.end_date}
            onChange={(e) => onChange({ ...value, end_date: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
          />
          <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={value.is_current}
              onChange={(e) =>
                onChange({
                  ...value,
                  is_current: e.target.checked,
                  end_date: e.target.checked ? "" : value.end_date,
                })
              }
              className="h-3.5 w-3.5 rounded border-slate-300"
            />
            Masih bekerja di sini
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Deskripsi Pekerjaan
          </label>
          <textarea
            rows={2}
            maxLength={2000}
            value={value.description}
            onChange={(e) =>
              onChange({ ...value, description: e.target.value })
            }
            placeholder="Ringkasan tanggung jawab atau pencapaian utama..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
          />
        </div>
      </div>
    </div>
  );
}