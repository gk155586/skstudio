import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyJWT } from "./app/lib/jwt";
import { isAdminUser } from "./app/lib/config";
import { SESSION_JWT_COOKIE } from "./app/lib/session";

// In-memory token bucket rate limit repository (IP + route-group keyed)
const ipRateStore = new Map<string, { tokens: number; lastRefill: number }>();
const BUCKET_CAPACITY = 40; // Max 40 calls per minute per route group
const AUTH_BUCKET_CAPACITY = 20; // Stricter limit for auth endpoints
const REFILL_INTERVAL = 60_000;

function checkRateLimit(key: string, capacity: number = BUCKET_CAPACITY): boolean {
  const now = Date.now();

  // Prevent unbounded memory growth
  if (ipRateStore.size > 2000) {
    for (const [k, v] of ipRateStore.entries()) {
      if (now - v.lastRefill > REFILL_INTERVAL * 2) {
        ipRateStore.delete(k);
      }
    }
  }

  const clientBucket = ipRateStore.get(key) || { tokens: capacity, lastRefill: now };
  const timePassed = now - clientBucket.lastRefill;

  if (timePassed >= REFILL_INTERVAL) {
    clientBucket.tokens = capacity;
    clientBucket.lastRefill = now;
  }

  if (clientBucket.tokens > 0) {
    clientBucket.tokens--;
    ipRateStore.set(key, clientBucket);
    return false;
  }

  return true;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  if (process.env.NODE_ENV === "production") {
    response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const ip = getClientIp(request);
  const path = request.nextUrl.pathname;
  const method = request.method.toUpperCase();

  // 1. Rate Limiting Enforcer
  if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register")) {
    if (checkRateLimit(`auth:${ip}`, AUTH_BUCKET_CAPACITY)) {
      return applySecurityHeaders(
        new NextResponse(
          JSON.stringify({ success: false, message: "Too many authentication attempts. Please try again in a minute." }),
          { status: 429, headers: { "Content-Type": "application/json", "Retry-After": "60" } }
        )
      );
    }
  } else if (
    (path.startsWith("/api/bookings") && method === "POST") ||
    (path === "/api/admin/enquiries" && method === "POST") ||
    (path === "/api/public/messages" && method === "POST")
  ) {
    if (checkRateLimit(`submit:${ip}`, BUCKET_CAPACITY)) {
      return applySecurityHeaders(
        new NextResponse(
          JSON.stringify({ success: false, message: "Too many concurrent requests. Rate limit exceeded." }),
          { status: 429, headers: { "Content-Type": "application/json", "Retry-After": "60" } }
        )
      );
    }
  }

  // 2. Admin API & Page Protection (Strict signed JWT verification only)
  const isPublicAdminRoute =
    (method === "POST" && path === "/api/admin/enquiries") ||
    (method === "GET" && path === "/api/admin/frames") ||
    (method === "GET" && path.startsWith("/api/admin/gallery/file"));

  if (!isPublicAdminRoute && (path.startsWith("/api/admin") || (path.startsWith("/admin") && path !== "/admin/login"))) {
    const jwtCookie = request.cookies.get(SESSION_JWT_COOKIE);
    let isAuthorized = false;

    if (jwtCookie?.value) {
      const payload = await verifyJWT(jwtCookie.value);
      if (payload && isAdminUser(payload)) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      if (path.startsWith("/api/admin")) {
        return applySecurityHeaders(
          new NextResponse(
            JSON.stringify({ success: false, error: "Unauthorized access" }),
            { status: 401, headers: { "Content-Type": "application/json" } }
          )
        );
      } else {
        const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
        const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || request.nextUrl.protocol.replace(":", "") || "http";
        const redirectTarget = host ? new URL("/admin/login", `${proto}://${host}`) : new URL("/admin/login", request.url);
        return applySecurityHeaders(NextResponse.redirect(redirectTarget, 302));
      }
    }
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|img/|images/|assets/|css/|js/).*)",
  ],
};
