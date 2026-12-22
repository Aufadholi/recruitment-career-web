import { NextResponse } from "next/server";
import { setPortalRefreshToken, setPortalToken, extractUpstreamCookie, PORTAL_REFRESH_COOKIE } from "@/lib/auth/cookies";

const API_BASE_URL = process.env.API_BASE_URL;

export async function POST(req: Request) {
  const body = await req.text();

  const upstream = await fetch(`${API_BASE_URL}/portal/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    cache: "no-store",
  });

  const data = await upstream.json().catch(() => null);
  if (!upstream.ok) {
    return NextResponse.json(
      data ?? { detail: "Registrasi gagal" },
      { status: upstream.status }
    );
  }

  if (data?.access_token) {
    await setPortalToken(data.access_token, data.expires_at);
  }

    const refreshCookie = extractUpstreamCookie(upstream, PORTAL_REFRESH_COOKIE);
  if (refreshCookie) {
    await setPortalRefreshToken(
      refreshCookie.value,
      refreshCookie.maxAge,
      refreshCookie.expires
    );
  }

  return NextResponse.json(
    { applicant: data?.applicant ?? null },
    { status: upstream.status }
  );
}