import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { signJWT, verifyJWT } from "@/app/lib/jwt";
import { isAdminUser, PRIMARY_ADMIN_EMAIL } from "@/app/lib/config";

export const SESSION_JWT_COOKIE = "sk_session_jwt";
export const LEGACY_SESSION_COOKIE = "sk_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  [key: string]: unknown;
}

export async function getVerifiedSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const jwtCookie = cookieStore.get(SESSION_JWT_COOKIE);
    if (!jwtCookie?.value) return null;

    const payload = await verifyJWT(jwtCookie.value);
    if (!payload || !payload.userId) return null;

    const emailLower = String(payload.email || "").toLowerCase();
    const role = emailLower === PRIMARY_ADMIN_EMAIL ? "admin" : String(payload.role || "user");

    return {
      ...payload,
      userId: String(payload.userId),
      email: String(payload.email || ""),
      name: String(payload.name || "User"),
      phone: payload.phone ? String(payload.phone) : "",
      role,
    };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<SessionPayload | null> {
  const session = await getVerifiedSession();
  if (!session || !isAdminUser(session)) {
    return null;
  }
  return session;
}

export async function attachSessionCookies(
  response: NextResponse,
  sessionObj: SessionPayload
): Promise<NextResponse> {
  const token = await signJWT(sessionObj, SESSION_MAX_AGE_SECONDS * 1000);
  const isProd = process.env.NODE_ENV === "production";

  response.cookies.set(SESSION_JWT_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  // Clear legacy unsigned cookie if present so nothing trusts unsigned JSON
  response.cookies.set(LEGACY_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });

  return response;
}

export function clearSessionCookies(response: NextResponse): NextResponse {
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  };
  response.cookies.set(SESSION_JWT_COOKIE, "", opts);
  response.cookies.set(LEGACY_SESSION_COOKIE, "", opts);
  return response;
}
