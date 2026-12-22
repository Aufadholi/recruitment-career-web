import { NextResponse } from "next/server";
import {
  PORTAL_REFRESH_COOKIE,
  clearPortalRefreshToken,
  clearPortalToken,
  getPortalRefreshToken,
} from "@/lib/auth/cookies";

const API_BASE_URL = process.env.API_BASE_URL;

export async function POST() {
  const refreshToken = await getPortalRefreshToken();
  if (refreshToken) {
    await fetch(`${API_BASE_URL}/portal/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: `${PORTAL_REFRESH_COOKIE}=${refreshToken}`,
      },
      cache: "no-store",
    }).catch(() => null);
  }

  await clearPortalToken();
  await clearPortalRefreshToken();
  return NextResponse.json({ ok: true });
}