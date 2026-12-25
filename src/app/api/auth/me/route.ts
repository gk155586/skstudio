import { NextResponse } from "next/server";
import { getVerifiedSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getVerifiedSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: session,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid session" },
      { status: 401 }
    );
  }
}
