import { Suspense } from "react";
import { ApplicationDetailClient } from "@/features/applications/application-detail-client";

export default function ApplicationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-44 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <ApplicationDetailClient />
    </Suspense>
  );
}