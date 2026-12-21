import { NextRequest, NextResponse } from "next/server";
import { getPortalToken } from "@/src/lib/auth/cookies";

const API_BASE_URL = process.env.API_BASE_URL;

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  if (!path.length || path[0] === "admin") {
    return NextResponse.json(
      { detail: "Forbidden proxy target" },
      { status: 403 }
    );
  }

  const targetUrl = `${API_BASE_URL}/${path.join("/")}${req.nextUrl.search}`;

  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) {
    headers.set("content-type", contentType);
  }
  const accept = req.headers.get("accept");
  if (accept) {
    headers.set("accept", accept);
  }

  const token = await getPortalToken();
  if (token) {
    headers.set("authorization", `Bearer ${token}`);
  }

  const hasBody = !["GET", "HEAD"].includes(req.method);
  const body = hasBody ? await req.arrayBuffer() : undefined;

  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    cache: "no-store",
  });

  if (upstream.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  const responseHeaders = new Headers();
  for (const key of ["content-type", "content-disposition", "cache-control"]) {
    const val = upstream.headers.get(key);
    if (val) responseHeaders.set(key, val);
  }

  const respBuffer = await upstream.arrayBuffer();
  return new NextResponse(respBuffer, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;