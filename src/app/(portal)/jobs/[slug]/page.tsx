import { Suspense } from "react";
import { JobDetailClient } from "@/features/jobs/job-detail-client";

export default function JobDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-36 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-72 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <JobDetailClient />
    </Suspense>
  );
}