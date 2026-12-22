import { NextResponse } from "next/server";
import {
  PORTAL_REFRESH_COOKIE,
  clearPortalRefreshToken,
  clearPortalToken,
  extractUpstreamCookie,
  getPortalRefreshToken,
  setPortalRefreshToken,
  setPortalToken,
} from "@/lib/auth/cookies";

const API_BASE_URL = process.env.API_BASE_URL;

export async function POST() {
  const refreshToken = await getPortalRefreshToken();
  if (!refreshToken) {
    await clearPortalToken();
    return NextResponse.json(
      { detail: "Refresh token tidak ditemukan" },
      { status: 401 }
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${API_BASE_URL}/portal/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Cookie: `${PORTAL_REFRESH_COOKIE}=${refreshToken}`,
      },
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { detail: "Gagal terhubung ke server autentikasi" },
      { status: 502 }
    );
  }

  const data = await upstream.json().catch(() => null);
  if (!upstream.ok || !data?.access_token) {
    await clearPortalToken();
    await clearPortalRefreshToken();
    return NextResponse.json(
      data ?? { detail: "Sesi berakhir" },
      { status: upstream.ok ? 401 : upstream.status }
    );
  }

  await setPortalToken(data.access_token, data.expires_at);

  const rotatedRefresh = extractUpstreamCookie(upstream, PORTAL_REFRESH_COOKIE);
  if (rotatedRefresh) {
    await setPortalRefreshToken(
      rotatedRefresh.value,
      rotatedRefresh.maxAge,
      rotatedRefresh.expires
    );
  }

  return NextResponse.json(
    { applicant: data.applicant ?? null },
    { status: 200 }
  );
}