"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Briefcase01Icon,
  Cancel01Icon,
  File01Icon,
  Logout01Icon,
  Menu01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { usePortalLogout, usePortalMe } from "@/features/auth/hooks";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Career Portal";

export function PortalNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: me, isLoading } = usePortalMe();
  const logout = usePortalLogout();

  const handleLogout = async () => {
    await logout.mutateAsync();
    setMobileOpen(false);
    router.push("/jobs");
    router.refresh();
  };

  const linkClass = (href: string) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      active
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/jobs"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Icon icon={Briefcase01Icon} size={18} />
          </span>
          <span className="text-base">{APP_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/jobs" className={linkClass("/jobs")}>
            <Icon icon={Briefcase01Icon} size={16} />
            Lowongan
          </Link>
          {me && (
            <>
              <Link href="/applications" className={linkClass("/applications")}>
                <Icon icon={File01Icon} size={16} />
                Lamaran Saya
              </Link>
              <Link href="/profile" className={linkClass("/profile")}>
                <Icon icon={UserIcon} size={16} />
                Profil
                {!me.is_profile_completed && (
                  <span className="ml-0.5 h-2 w-2 rounded-full bg-amber-500" />
                )}
              </Link>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-100" />
          ) : me ? (
            <>
              <span className="max-w-[160px] truncate text-sm text-slate-600">
                {me.full_name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={logout.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
              >
                <Icon icon={Logout01Icon} size={16} />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
        >
          <Icon icon={mobileOpen ? Cancel01Icon : Menu01Icon} size={20} />
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/jobs"
              onClick={() => setMobileOpen(false)}
              className={linkClass("/jobs")}
            >
              <Icon icon={Briefcase01Icon} size={16} />
              Lowongan
            </Link>

            {me ? (
              <>
                <Link
                  href="/applications"
                  onClick={() => setMobileOpen(false)}
                  className={linkClass("/applications")}
                >
                  <Icon icon={File01Icon} size={16} />
                  Lamaran Saya
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className={linkClass("/profile")}
                >
                  <Icon icon={UserIcon} size={16} />
                  Profil
                  {!me.is_profile_completed && (
                    <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                      Belum lengkap
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logout.isPending}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Icon icon={Logout01Icon} size={16} />
                  Keluar ({me.full_name})
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-slate-900 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}