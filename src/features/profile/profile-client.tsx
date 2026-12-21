"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Add01Icon,
  AlertCircleIcon,
  ArrowRight01Icon,
  Briefcase01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  File01Icon,
  Image01Icon,
  Loading03Icon,
  Upload01Icon,
  UserGroupIcon,
  UserIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { usePortalMe } from "@/features/auth/hooks";
import { usePublicEmploymentTypes } from "@/features/jobs/hooks";
import {
  ExperienceCard,
  type ExperienceDraft,
} from "@/features/profile/experience-card";
import {
  getPortalFileUrl,
  useProvinces,
  useUpdateProfile,
  useUploadProfileFile,
  type UploadFileTarget,
} from "@/features/profile/hooks";
import { extractApiError } from "@/lib/api/axios";
import type {
  ApplicantFileItem,
  ApplicantProfile,
  EducationInput,
  ExperienceInput,
  FamilyMemberInput,
} from "@/lib/api/types";
import { formatFileSize } from "@/lib/utils/format";

const MAX_EXPERIENCES = 5;

interface FamilyDraft {
  relation_type: "FATHER" | "MOTHER" | "EMERGENCY";
  full_name: string;
  phone: string;
  relation_label: string;
  education_level: string;
  occupation: string;
  age: string;
}

interface EducationDraft {
  key: string;
  institution_name: string;
  education_level: string;
  major: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
}

function getSafeNextPath(raw: string | null): string | null {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return null;
}

function buildFamilyDraft(
  profile: ApplicantProfile,
  type: "FATHER" | "MOTHER" | "EMERGENCY"
): FamilyDraft {
  const existing = (profile.family_members ?? []).find(
    (m) => m.relation_type === type
  );
  return {
    relation_type: type,
    full_name: existing?.full_name ?? "",
    phone: existing?.phone ?? "",
    relation_label: existing?.relation_label ?? "",
    education_level: existing?.education_level ?? "",
    occupation: existing?.occupation ?? "",
    age: existing?.age != null ? String(existing.age) : "",
  };
}

function buildInitialExperiences(profile: ApplicantProfile): ExperienceDraft[] {
  return (profile.experiences ?? []).map((exp) => ({
    key: exp.id,
    company_name: exp.company_name,
    job_title: exp.job_title,
    employment_type_id: exp.employment_type.id,
    country: exp.country || "Indonesia",
    province_code: exp.province_code ?? "",
    province_name: exp.province_name ?? "",
    city_name: exp.city_name,
    start_date: exp.start_date,
    end_date: exp.end_date ?? "",
    is_current: exp.is_current,
    description: exp.description ?? "",
  }));
}

function buildInitialEducations(profile: ApplicantProfile): EducationDraft[] {
  const rows = profile.educations ?? [];
  if (rows.length === 0) {
    return [
      {
        key: "edu-init-1",
        institution_name: "",
        education_level: "",
        major: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: "",
      },
    ];
  }
  return rows.map((edu) => ({
    key: edu.id,
    institution_name: edu.institution_name,
    education_level: edu.education_level,
    major: edu.major ?? "",
    start_date: edu.start_date,
    end_date: edu.end_date ?? "",
    is_current: edu.is_current,
    description: edu.description ?? "",
  }));
}

function optionalStr(val: string): string | undefined {
  const trimmed = val.trim();
  return trimmed ? trimmed : undefined;
}

function FileSlotCard({
  title,
  description,
  accept,
  required,
  file,
  isImagePreview,
  uploading,
  onSelectFile,
}: {
  title: string;
  description: string;
  accept: string;
  required?: boolean;
  file?: ApplicantFileItem;
  isImagePreview?: boolean;
  uploading: boolean;
  onSelectFile: (file: File) => void;
}) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onSelectFile(selected);
      e.target.value = "";
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {title}{" "}
              {required && <span className="text-xs text-red-600">*Wajib</span>}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 shadow-xs">
            <Icon
              icon={isImagePreview ? Image01Icon : File01Icon}
              size={18}
            />
          </span>
        </div>

        {file ? (
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5">
            {isImagePreview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getPortalFileUrl(file.id)}
                alt="Foto Profil"
                className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-emerald-950">
                {file.original_name}
              </p>
              <p className="text-[11px] text-emerald-700">
                {formatFileSize(file.size_bytes)}
              </p>
            </div>
            <a
              href={getPortalFileUrl(file.id)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-50"
            >
              <Icon icon={ViewIcon} size={14} />
              Lihat
            </a>
          </div>
        ) : (
          <p className="mt-3 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs text-slate-500">
            Belum ada file diunggah
          </p>
        )}
      </div>

      <label className="mt-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition hover:bg-slate-100">
        <Icon
          icon={uploading ? Loading03Icon : Upload01Icon}
          size={15}
          className={uploading ? "animate-spin" : undefined}
        />
        {uploading
          ? "Mengunggah..."
          : file
            ? "Ganti File"
            : "Pilih File (Maks. 500 KB)"}
        <input
          type="file"
          accept={accept}
          disabled={uploading}
          onChange={handleChange}
          className="hidden"
        />
      </label>
    </div>
  );
}

function ProfileForm({
  profile,
  nextPath,
  isOnboarding,
}: {
  profile: ApplicantProfile;
  nextPath: string | null;
  isOnboarding: boolean;
}) {
  const { data: employmentTypes = [] } = usePublicEmploymentTypes();
  const { data: provinces = [] } = useProvinces();
  const updateProfile = useUpdateProfile();
  const uploadFile = useUploadProfileFile();

  const [fullName, setFullName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone);
  const [father, setFather] = useState<FamilyDraft>(() =>
    buildFamilyDraft(profile, "FATHER")
  );
  const [mother, setMother] = useState<FamilyDraft>(() =>
    buildFamilyDraft(profile, "MOTHER")
  );
  const [emergency, setEmergency] = useState<FamilyDraft>(() =>
    buildFamilyDraft(profile, "EMERGENCY")
  );
  const [experiences, setExperiences] = useState<ExperienceDraft[]>(() =>
    buildInitialExperiences(profile)
  );
  const [educations, setEducations] = useState<EducationDraft[]>(() =>
    buildInitialEducations(profile)
  );

  const [uploadingTarget, setUploadingTarget] =
    useState<UploadFileTarget | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const handleUpload = async (target: UploadFileTarget, file: File) => {
    setUploadError(null);
    setUploadSuccess(null);
    setUploadingTarget(target);
    try {
      await uploadFile.mutateAsync({ target, file });
      const labels: Record<UploadFileTarget, string> = {
        cv: "CV",
        ijazah: "Ijazah / Nilai",
        photo: "Foto Profil",
      };
      setUploadSuccess(`${labels[target]} berhasil diunggah.`);
    } catch (err) {
      setUploadError(extractApiError(err, "Gagal mengunggah berkas."));
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleAddExperience = () => {
    if (experiences.length >= MAX_EXPERIENCES) return;
    setExperiences((prev) => [
      ...prev,
      {
        key: `exp-${Date.now()}-${prev.length}`,
        company_name: "",
        job_title: "",
        employment_type_id: employmentTypes[0]?.id ?? "",
        country: "Indonesia",
        province_code: "",
        province_name: "",
        city_name: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: "",
      },
    ]);
  };

  const handleAddEducation = () => {
    if (educations.length >= 10) return;
    setEducations((prev) => [
      ...prev,
      {
        key: `edu-${Date.now()}-${prev.length}`,
        institution_name: "",
        education_level: "",
        major: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: "",
      },
    ]);
  };

  const toFamilyPayload = (draft: FamilyDraft): FamilyMemberInput => {
    const parsedAge = draft.age.trim() ? Number(draft.age) : undefined;
    return {
      relation_type: draft.relation_type,
      full_name: optionalStr(draft.full_name),
      phone: optionalStr(draft.phone),
      relation_label: optionalStr(draft.relation_label),
      education_level: optionalStr(draft.education_level),
      occupation: optionalStr(draft.occupation),
      age:
        parsedAge !== undefined && !Number.isNaN(parsedAge)
          ? parsedAge
          : undefined,
    };
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(null);

    if (educations.length === 0) {
      setSaveError("Tambahkan minimal 1 riwayat pendidikan.");
      return;
    }

    const familyMembers: FamilyMemberInput[] = [
      toFamilyPayload(father),
      toFamilyPayload(mother),
    ];

    const hasEmergency = Boolean(
      emergency.full_name.trim() ||
        emergency.phone.trim() ||
        emergency.relation_label.trim()
    );
    if (hasEmergency) {
      familyMembers.push(toFamilyPayload(emergency));
    }

    const experiencePayload: ExperienceInput[] = experiences.map((exp) => ({
      company_name: exp.company_name.trim(),
      job_title: exp.job_title.trim(),
      employment_type_id: exp.employment_type_id,
      country: exp.country.trim() || "Indonesia",
      province_code: optionalStr(exp.province_code),
      province_name: optionalStr(exp.province_name),
      city_name: exp.city_name.trim(),
      start_date: exp.start_date,
      end_date: exp.is_current ? undefined : optionalStr(exp.end_date),
      is_current: exp.is_current,
      description: optionalStr(exp.description),
    }));

    const educationPayload: EducationInput[] = educations.map((edu) => ({
      institution_name: edu.institution_name.trim(),
      education_level: edu.education_level.trim(),
      major: optionalStr(edu.major),
      start_date: edu.start_date,
      end_date: edu.is_current ? undefined : optionalStr(edu.end_date),
      is_current: edu.is_current,
      description: optionalStr(edu.description),
    }));

    try {
      const updated = await updateProfile.mutateAsync({
        full_name: fullName.trim(),
        phone: phone.trim(),
        family_members: familyMembers,
        experiences: experiencePayload,
        educations: educationPayload,
      });
      setSaveSuccess(
        updated.is_profile_completed
          ? "Profil tersimpan dan sudah lengkap. Anda siap melamar lowongan."
          : "Profil tersimpan. Pastikan CV (PDF) sudah diunggah agar status profil menjadi lengkap."
      );
    } catch (err) {
      setSaveError(
        extractApiError(err, "Gagal menyimpan profil. Periksa kembali isian.")
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Profil Pelamar
            </h1>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {profile.code}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {isOnboarding
              ? "Akun berhasil dibuat! Lengkapi berkas dan biodata sekali saja untuk melamar berbagai lowongan."
              : "Data profil ini akan tersimpan sebagai snapshot saat Anda mengirim lamaran."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile.is_profile_completed ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Icon icon={CheckmarkCircle02Icon} size={15} />
              Profil Lengkap
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              <Icon icon={AlertCircleIcon} size={15} />
              Belum Lengkap
            </span>
          )}

          {profile.is_profile_completed && (
            <Link
              href={nextPath ?? "/jobs"}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              {nextPath ? "Lanjut ke Lowongan" : "Lihat Lowongan"}
              <Icon icon={ArrowRight01Icon} size={16} />
            </Link>
          )}
        </div>
      </div>

      {/* Bagian 1: Upload Dokumen & Foto */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Dokumen & Foto Profil
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Setiap file maksimal <strong>500 KB</strong> dan otomatis disimpan
            segera setelah dipilih.
          </p>
        </div>

        {uploadError && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <Icon icon={AlertCircleIcon} size={18} className="mt-0.5 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
        {uploadSuccess && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            <Icon
              icon={CheckmarkCircle02Icon}
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span>{uploadSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <FileSlotCard
            title="Curriculum Vitae (CV)"
            description="Format PDF, maks. 500 KB"
            accept="application/pdf"
            required
            file={profile.cv}
            uploading={uploadingTarget === "cv"}
            onSelectFile={(f) => handleUpload("cv", f)}
          />
          <FileSlotCard
            title="Ijazah / Transkrip Nilai"
            description="Format PDF/JPG/PNG/WebP, maks. 500 KB"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            file={profile.ijazah_nilai}
            uploading={uploadingTarget === "ijazah"}
            onSelectFile={(f) => handleUpload("ijazah", f)}
          />
          <FileSlotCard
            title="Foto Profil"
            description="Format JPG/PNG/WebP, maks. 500 KB"
            accept="image/jpeg,image/png,image/webp"
            file={profile.photo}
            isImagePreview
            uploading={uploadingTarget === "photo"}
            onSelectFile={(f) => handleUpload("photo", f)}
          />
        </div>
      </section>

      {/* Form Biodata, Keluarga, Pengalaman, Pendidikan */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bagian 2: Identitas Dasar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Icon icon={UserIcon} size={18} className="text-slate-700" />
            <h2 className="text-lg font-semibold text-slate-900">
              Identitas Dasar
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Email Akun
              </label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Nomor Telepon / WhatsApp *
              </label>
              <input
                type="tel"
                required
                minLength={8}
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />
            </div>
          </div>
        </section>

        {/* Bagian 3: Data Keluarga */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Icon icon={UserGroupIcon} size={18} className="text-slate-700" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Data Keluarga & Kontak Darurat
              </h2>
              <p className="text-xs text-slate-500">
                Data Ayah & Ibu wajib diisi. Kontak Darurat bersifat opsional.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {[
              {
                label: "Data Ayah *",
                state: father,
                setter: setFather,
                required: true,
                isEmergency: false,
              },
              {
                label: "Data Ibu *",
                state: mother,
                setter: setMother,
                required: true,
                isEmergency: false,
              },
              {
                label: "Kontak Darurat (Opsional)",
                state: emergency,
                setter: setEmergency,
                required: false,
                isEmergency: true,
              },
            ].map(({ label, state, setter, required, isEmergency }) => (
              <div
                key={state.relation_type}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  {label}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Nama Lengkap {required ? "*" : ""}
                    </label>
                    <input
                      type="text"
                      required={required}
                      maxLength={150}
                      value={state.full_name}
                      onChange={(e) =>
                        setter({ ...state, full_name: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Nomor Telepon
                    </label>
                    <input
                      type="tel"
                      maxLength={30}
                      value={state.phone}
                      onChange={(e) =>
                        setter({ ...state, phone: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  {isEmergency ? (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Hubungan
                      </label>
                      <input
                        type="text"
                        maxLength={50}
                        placeholder="Kakak / Pasangan / Kerabat"
                        value={state.relation_label}
                        onChange={(e) =>
                          setter({ ...state, relation_label: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Usia (Tahun)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={state.age}
                        onChange={(e) =>
                          setter({ ...state, age: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                  )}

                  {!isEmergency && (
                    <>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                          Pendidikan Terakhir
                        </label>
                        <input
                          type="text"
                          maxLength={100}
                          placeholder="SMA / S1 / dll."
                          value={state.education_level}
                          onChange={(e) =>
                            setter({
                              ...state,
                              education_level: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-slate-700">
                          Pekerjaan
                        </label>
                        <input
                          type="text"
                          maxLength={100}
                          placeholder="Wiraswasta / Karyawan Swasta / Ibu Rumah Tangga"
                          value={state.occupation}
                          onChange={(e) =>
                            setter({ ...state, occupation: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bagian 4: Pengalaman Kerja (Maks. 5) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Icon
                icon={Briefcase01Icon}
                size={18}
                className="text-slate-700"
              />
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Pengalaman Kerja ({experiences.length}/{MAX_EXPERIENCES})
                </h2>
                <p className="text-xs text-slate-500">
                  Opsional untuk fresh graduate. Maksimal {MAX_EXPERIENCES}{" "}
                  pengalaman kerja terbaru.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={experiences.length >= MAX_EXPERIENCES}
              onClick={handleAddExperience}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon icon={Add01Icon} size={15} />
              Tambah Pengalaman
            </button>
          </div>

          {experiences.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-xs text-slate-500">
              Belum ada pengalaman kerja ditambahkan. Klik &ldquo;Tambah
              Pengalaman&rdquo; jika memiliki riwayat kerja atau magang.
            </p>
          ) : (
            <div className="space-y-4">
              {experiences.map((exp, idx) => (
                <ExperienceCard
                  key={exp.key}
                  index={idx}
                  value={exp}
                  provinces={provinces}
                  employmentTypes={employmentTypes}
                  onChange={(next) =>
                    setExperiences((prev) =>
                      prev.map((item) => (item.key === exp.key ? next : item))
                    )
                  }
                  onRemove={() =>
                    setExperiences((prev) =>
                      prev.filter((item) => item.key !== exp.key)
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* Bagian 5: Riwayat Pendidikan (Min. 1) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Icon icon={File01Icon} size={18} className="text-slate-700" />
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Riwayat Pendidikan *
                </h2>
                <p className="text-xs text-slate-500">
                  Minimal 1 riwayat pendidikan terakhir wajib diisi.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={educations.length >= 10}
              onClick={handleAddEducation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition hover:bg-slate-100 disabled:opacity-40"
            >
              <Icon icon={Add01Icon} size={15} />
              Tambah Pendidikan
            </button>
          </div>

          <div className="space-y-4">
            {educations.map((edu, idx) => (
              <div
                key={edu.key}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    Pendidikan #{idx + 1}
                  </span>
                  {educations.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEducations((prev) =>
                          prev.filter((item) => item.key !== edu.key)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <Icon icon={Delete02Icon} size={15} />
                      Hapus
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Nama Institusi / Universitas *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={150}
                      value={edu.institution_name}
                      onChange={(e) =>
                        setEducations((prev) =>
                          prev.map((item) =>
                            item.key === edu.key
                              ? { ...item, institution_name: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Universitas Dian Nuswantoro"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Jenjang Pendidikan *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={edu.education_level}
                      onChange={(e) =>
                        setEducations((prev) =>
                          prev.map((item) =>
                            item.key === edu.key
                              ? { ...item, education_level: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="S1 / D3 / SMA / SMK"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Jurusan / Program Studi
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={edu.major}
                      onChange={(e) =>
                        setEducations((prev) =>
                          prev.map((item) =>
                            item.key === edu.key
                              ? { ...item, major: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Teknik Informatika"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Tanggal Mulai *
                    </label>
                    <input
                      type="date"
                      required
                      value={edu.start_date}
                      onChange={(e) =>
                        setEducations((prev) =>
                          prev.map((item) =>
                            item.key === edu.key
                              ? { ...item, start_date: e.target.value }
                              : item
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Tanggal Lulus / Selesai
                    </label>
                    <input
                      type="date"
                      disabled={edu.is_current}
                      value={edu.is_current ? "" : edu.end_date}
                      onChange={(e) =>
                        setEducations((prev) =>
                          prev.map((item) =>
                            item.key === edu.key
                              ? { ...item, end_date: e.target.value }
                              : item
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                    <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={edu.is_current}
                        onChange={(e) =>
                          setEducations((prev) =>
                            prev.map((item) =>
                              item.key === edu.key
                                ? {
                                    ...item,
                                    is_current: e.target.checked,
                                    end_date: e.target.checked
                                      ? ""
                                      : item.end_date,
                                  }
                                : item
                            )
                          )
                        }
                        className="h-3.5 w-3.5 rounded border-slate-300"
                      />
                      Masih menempuh pendidikan
                    </label>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Catatan / IPK / Prestasi
                    </label>
                    <textarea
                      rows={2}
                      maxLength={2000}
                      value={edu.description}
                      onChange={(e) =>
                        setEducations((prev) =>
                          prev.map((item) =>
                            item.key === edu.key
                              ? { ...item, description: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Opsional: IPK, tugas akhir, atau organisasi..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {saveError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <Icon icon={AlertCircleIcon} size={18} className="mt-0.5 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <div className="flex items-start gap-2.5">
              <Icon
                icon={CheckmarkCircle02Icon}
                size={18}
                className="mt-0.5 shrink-0"
              />
              <span>{saveSuccess}</span>
            </div>
            {profile.is_profile_completed && (
              <Link
                href={nextPath ?? "/jobs"}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
              >
                {nextPath ? "Kembali & Lamar Sekarang" : "Cari Lowongan"}
                <Icon icon={ArrowRight01Icon} size={14} />
              </Link>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link
            href={nextPath ?? "/jobs"}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Kembali
          </Link>
          <button
            type="submit"
            disabled={updateProfile.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {updateProfile.isPending ? (
              <>
                <Icon icon={Loading03Icon} size={18} className="animate-spin" />
                Menyimpan...
              </>
            ) : (
              "Simpan Profil"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProfileClient() {
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const isOnboarding = searchParams.get("onboarding") === "1";

  const { data: profile, isLoading } = usePortalMe();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl bg-white" />
        <div className="h-52 animate-pulse rounded-2xl bg-white" />
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">
          Masuk untuk Mengelola Profil
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Silakan masuk atau buat akun pelamar terlebih dahulu untuk mengisi
          profil dan mengunggah CV.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/login?next=/profile"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Masuk
          </Link>
          <Link
            href="/register?next=/profile"
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Daftar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ProfileForm
      key={profile.id}
      profile={profile}
      nextPath={nextPath}
      isOnboarding={isOnboarding}
    />
  );
}