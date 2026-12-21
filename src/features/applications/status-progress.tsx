import {
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { getStatusMeta, PIPELINE_STAGES } from "@/features/applications/status";

interface StatusProgressProps {
  status: string;
  statusLast?: string | null;
}

export function StatusProgress({ status, statusLast }: StatusProgressProps) {
  const isStopped = status === "REJECTED" || status === "WITHDRAW";
  const effectiveStage = isStopped ? (statusLast ?? "APPLIED") : status;
  const activeIndex = Math.max(
    0,
    PIPELINE_STAGES.findIndex((s) => s.key === effectiveStage)
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {PIPELINE_STAGES.map((stage, idx) => {
          const isCompleted =
            status === "ACCEPTED" ? true : idx < activeIndex;
          const isCurrent = status !== "ACCEPTED" && idx === activeIndex;
          const isFailedHere = isCurrent && status === "REJECTED";
          const isWithdrawnHere = isCurrent && status === "WITHDRAW";

          let cardClass = "border-slate-200 bg-slate-50 text-slate-400";
          let badgeClass = "bg-slate-200 text-slate-500";
          let statusLabel = "Menunggu";

          if (isCompleted) {
            cardClass = "border-emerald-200 bg-emerald-50/70 text-emerald-950";
            badgeClass = "bg-emerald-600 text-white";
            statusLabel = "Selesai";
          } else if (isFailedHere) {
            cardClass = "border-red-300 bg-red-50 text-red-950";
            badgeClass = "bg-red-600 text-white";
            statusLabel = "Tidak Lolos";
          } else if (isWithdrawnHere) {
            cardClass = "border-amber-300 bg-amber-50 text-amber-950";
            badgeClass = "bg-amber-600 text-white";
            statusLabel = "Ditarik";
          } else if (isCurrent) {
            cardClass = "border-slate-900 bg-slate-900 text-white";
            badgeClass = "bg-white text-slate-900";
            statusLabel = "Tahap Saat Ini";
          }

          return (
            <div
              key={stage.key}
              className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${cardClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${badgeClass}`}
                >
                  {isCompleted ? (
                    <Icon icon={CheckmarkCircle02Icon} size={14} />
                  ) : isFailedHere || isWithdrawnHere ? (
                    <Icon icon={Cancel01Icon} size={14} />
                  ) : isCurrent ? (
                    <Icon icon={Clock01Icon} size={14} />
                  ) : (
                    idx + 1
                  )}
                </span>
                <span className="text-[11px] font-medium opacity-80">
                  {statusLabel}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold">{stage.label}</p>
            </div>
          );
        })}
      </div>

      {isStopped && statusLast && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs ${
            status === "REJECTED"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-slate-200 bg-slate-100 text-slate-700"
          }`}
        >
          {status === "REJECTED" ? (
            <>
              Proses seleksi berakhir pada tahap{" "}
              <strong>{getStatusMeta(statusLast).label}</strong>. Anda tetap
              dapat melamar pada lowongan lain yang tersedia.
            </>
          ) : (
            <>
              Lamaran ini Anda tarik saat berada pada tahap{" "}
              <strong>{getStatusMeta(statusLast).label}</strong>.
            </>
          )}
        </div>
      )}
    </div>
  );
}