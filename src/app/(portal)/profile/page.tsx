import { Suspense } from "react";
import { ProfileClient } from "@/features/profile/profile-client";

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-2xl bg-white" />
          <div className="h-52 animate-pulse rounded-2xl bg-white" />
        </div>
      }
    >
      <ProfileClient />
    </Suspense>
  );
}