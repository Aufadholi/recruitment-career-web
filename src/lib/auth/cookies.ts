
import { cookies } from "next/headers";
import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

export const PORTAL_TOKEN_COOKIE = "portal_access_token";
export const PORTAL_REFRESH_COOKIE = "portal_refresh_token";

const DEFAULT_ACCESS_MAX_AGE = 60 * 60;
const DEFAULT_REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

function buildCookieOptions(
  overrides: Partial<ResponseCookie> = {}
): Partial<ResponseCookie> {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...overrides,
  };
}

function parseExpiration(value?: string): Date | undefined {
  if (!value) return undefined;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

export async function getPortalToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(PORTAL_TOKEN_COOKIE)?.value;
}

export async function getPortalRefreshToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(PORTAL_REFRESH_COOKIE)?.value;
}

export async function setPortalToken(
  token: string,
  expiresAt?: string
): Promise<void> {
  const store = await cookies();
  const expires = parseExpiration(expiresAt);

  store.set(
    PORTAL_TOKEN_COOKIE,
    token,
    buildCookieOptions(
      expires
        ? { expires }
        : { maxAge: DEFAULT_ACCESS_MAX_AGE }
    )
  );
}

export async function setPortalRefreshToken(
  token: string,
  maxAge?: number,
  expires?: Date
): Promise<void> {
  const store = await cookies();

  const validMaxAge =
    maxAge !== undefined &&
    Number.isSafeInteger(maxAge) &&
    maxAge >= 0;

  const validExpires =
    expires instanceof Date &&
    !Number.isNaN(expires.getTime());

  store.set(
    PORTAL_REFRESH_COOKIE,
    token,
    buildCookieOptions(
      validMaxAge
        ? { maxAge }
        : validExpires
          ? { expires }
          : { maxAge: DEFAULT_REFRESH_MAX_AGE }
    )
  );
}

export async function clearPortalToken(): Promise<void> {
  const store = await cookies();

  store.set(
    PORTAL_TOKEN_COOKIE,
    "",
    buildCookieOptions({ maxAge: 0 })
  );
}

export async function clearPortalRefreshToken(): Promise<void> {
  const store = await cookies();

  store.set(
    PORTAL_REFRESH_COOKIE,
    "",
    buildCookieOptions({ maxAge: 0 })
  );
}

export async function clearPortalAuth(): Promise<void> {
  const store = await cookies();

  store.set(
    PORTAL_TOKEN_COOKIE,
    "",
    buildCookieOptions({ maxAge: 0 })
  );

  store.set(
    PORTAL_REFRESH_COOKIE,
    "",
    buildCookieOptions({ maxAge: 0 })
  );
}

export function extractUpstreamCookie(
  upstream: Response,
  cookieName: string
): { value: string; maxAge?: number; expires?: Date } | null {
  const setCookies =
    typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : upstream.headers.get("set-cookie")
        ? [upstream.headers.get("set-cookie")!]
        : [];

  for (const header of setCookies) {
    const parts = header.split(";").map((p) => p.trim());
    const [nameVal, ...attrs] = parts;
    if (!nameVal) continue;

    const eqIdx = nameVal.indexOf("=");
    if (eqIdx === -1) continue;

    const name = nameVal.slice(0, eqIdx).trim();
    if (name !== cookieName) continue;

    const value = nameVal.slice(eqIdx + 1);
    let maxAge: number | undefined;
    let expires: Date | undefined;

    for (const attr of attrs) {
      const [k, v] = attr.split("=");
      const key = k?.trim().toLowerCase();
      if (key === "max-age" && v != null) {
        const parsed = Number.parseInt(v.trim(), 10);
        if (!Number.isNaN(parsed)) maxAge = parsed;
      } else if (key === "expires" && v != null) {
        const d = new Date(v.trim());
        if (!Number.isNaN(d.getTime())) expires = d;
      }
    }

    return { value, maxAge, expires };
  }

  return null;
}
