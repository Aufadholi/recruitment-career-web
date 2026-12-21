import { NextResponse } from "next/server";
import { clearPortalToken } from "@/lib/auth/cookies";

export async function POST() {
  await clearPortalToken();
  return NextResponse.json({ ok: true });
}