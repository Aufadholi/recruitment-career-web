import {cookies} from 'next/headers';

export const PORTAL_TOKEN_COOKIE = 'portal_access_token';

export async function getPortalToken(): Promise<string | undefined> {
    const store = await cookies();
    return store.get(PORTAL_TOKEN_COOKIE)?.value;
}

export async function setPortalToken(token: string, expiresAt?: string){
    const store = await cookies();
    const expires = expiresAt ? new Date(expiresAt) : undefined;

    store.set(PORTAL_TOKEN_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: expires && !Number.isNaN(expires.getTime()) ? expires : undefined,
    });
}

export async function clearPortalToken() {
  const store = await cookies();
  store.set(PORTAL_TOKEN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}