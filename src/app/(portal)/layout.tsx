import { Suspense, type ReactNode } from "react";
import { PortalNavbar } from "@/components/layout/portal-navbar";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Suspense
        fallback={
          <header className="h-16 border-b border-slate-200 bg-white" />
        }
      >
        <PortalNavbar />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        &copy; 2026 {process.env.NEXT_PUBLIC_APP_NAME ?? "Career Portal"}. All
        rights reserved.
      </footer>
    </div>
  );
}