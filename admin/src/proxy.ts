import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function base64UrlToUint8Array(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function getProxyJwtSecret(): string | null {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") return null;
  return "dev-only-jwt-secret-change-in-production";
}

async function isValidJwtToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = getProxyJwtSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [headerB64, payloadB64, signatureB64] = parts;

  try {
    const header = JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(headerB64)));
    if (header?.alg !== "HS256") return false;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const data = encoder.encode(`${headerB64}.${payloadB64}`);
    const signature = base64UrlToUint8Array(signatureB64);
    const verified = await crypto.subtle.verify(
      "HMAC",
      key,
      signature as BufferSource,
      data as BufferSource
    );
    if (!verified) return false;

    const payload = JSON.parse(new TextDecoder().decode(base64UrlToUint8Array(payloadB64)));
    if (typeof payload?.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return Boolean(payload?.email && payload?.role);
  } catch {
    return false;
  }
}

function getAllowedOrigins(): Set<string> {
  const configured = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  const clientUrl = (process.env.NEXT_PUBLIC_CLIENT_URL || "").trim().replace(/\/+$/, "");
  const defaults = [
    "https://okobiz.com",
    "https://www.okobiz.com",
    "https://okobizclient.vercel.app",
    "https://okobizadmin.vercel.app",
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:3000", "http://localhost:3001", "http://localhost:3005"]
      : []),
  ];
  const all = [...defaults, ...configured];
  if (clientUrl) all.push(clientUrl);
  return new Set(all);
}

function applyCorsHeaders(request: NextRequest, response: NextResponse): NextResponse {
  const origin = request.headers.get("origin")?.trim().replace(/\/+$/, "");
  if (origin && getAllowedOrigins().has(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Vary", "Origin");
  }
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Allowlisted CORS support for /api routes
  if (pathname.startsWith("/api/")) {
    if (request.method === "OPTIONS") {
      const response = new NextResponse(null, { status: 204 });
      applyCorsHeaders(request, response);
      response.headers.set("Access-Control-Max-Age", "86400");
      return response;
    }

    const response = NextResponse.next();
    return applyCorsHeaders(request, response);
  }

  const token = request.cookies.get("admin_token")?.value;
  const hasValidSession = await isValidJwtToken(token);

  // 2. Protect all /dashboard routes with verified JWT signature + expiry
  if (pathname.startsWith("/dashboard")) {
    if (!hasValidSession) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      const response = NextResponse.redirect(loginUrl);
      if (token) {
        response.cookies.set("admin_token", "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          expires: new Date(0),
          path: "/",
        });
      }
      return response;
    }
  }

  // 3. Redirect only genuinely authenticated users away from /login
  if (pathname === "/login" && hasValidSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*", "/dashboard/:path*", "/login"],
};
