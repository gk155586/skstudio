import { NextResponse } from "next/server";
import { getVerifiedSession, attachSessionCookies } from "@/app/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getVerifiedSession();

    if (!session || !session.userId) {
      return NextResponse.json(
        { success: false, message: "No active session to refresh" },
        { status: 401 }
      );
    }

    const cleanSessionObj = {
      userId: session.userId,
      email: session.email,
      name: session.name,
      phone: session.phone || "",
      role: session.role || "user",
    };

    const response = NextResponse.json({
      success: true,
      message: "Session refreshed successfully",
      user: cleanSessionObj,
    });

    return attachSessionCookies(response, cleanSessionObj, request);
  } catch (error) {
    console.error("Token refresh error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to refresh session" },
      { status: 500 }
    );
  }
}
