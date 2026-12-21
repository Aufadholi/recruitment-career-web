import { Suspense } from "react";
import { ApplicationsListClient } from "@/features/applications/applications-list-client";

export default function ApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-2xl bg-white" />
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <ApplicationsListClient />
    </Suspense>
  );
}