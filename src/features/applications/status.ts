export const PIPELINE_STAGES = [
  { key: "APPLIED", label: "Lamaran Masuk", shortLabel: "Applied" },
  { key: "PSIKOTEST", label: "Psikotest", shortLabel: "Psikotest" },
  { key: "DISC", label: "Tes DISC", shortLabel: "DISC" },
  { key: "KRAEPELIN", label: "Tes Kraepelin", shortLabel: "Kraepelin" },
  { key: "ACCEPTED", label: "Diterima", shortLabel: "Accepted" },
] as const;

export type ApplicationStatus =
  | "APPLIED"
  | "PSIKOTEST"
  | "DISC"
  | "KRAEPELIN"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAW";

export const STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  APPLIED: {
    label: "Lamaran Masuk",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
  PSIKOTEST: {
    label: "Psikotest",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  DISC: {
    label: "Tes DISC",
    badgeClass: "bg-violet-100 text-violet-800 border-violet-200",
  },
  KRAEPELIN: {
    label: "Tes Kraepelin",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
  },
  ACCEPTED: {
    label: "Diterima",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  REJECTED: {
    label: "Tidak Lolos",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
  WITHDRAW: {
    label: "Ditarik Pelamar",
    badgeClass: "bg-slate-200 text-slate-700 border-slate-300",
  },
};

export function getStatusMeta(status: string) {
  return (
    STATUS_META[status] ?? {
      label: status,
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    }
  );
}

export function isTerminalStatus(status: string): boolean {
  return status === "ACCEPTED" || status === "REJECTED" || status === "WITHDRAW";
}