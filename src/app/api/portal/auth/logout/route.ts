import { NextResponse } from "next/server";
import { clearPortalToken } from "@/src/lib/auth/cookies";

export async function POST() {
  await clearPortalToken();
  return NextResponse.json({ ok: true });
}