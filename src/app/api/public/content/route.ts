import { NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { SITE_URL } from "@/app/lib/config";

export const dynamic = "force-dynamic";

if (process.env.ENABLE_KEEPALIVE === "true" && typeof globalThis !== "undefined") {
  const globalRef = globalThis as any;
  if (!globalRef.__renderKeepAliveStarted) {
    globalRef.__renderKeepAliveStarted = true;
    setInterval(() => {
      try {
        fetch(`${SITE_URL}/api/public/content`).catch(() => {});
      } catch {}
    }, 8 * 60 * 1000);
  }
}

export async function GET() {
  try {
    const content = atomicDb.readJson("content.json", {});
    return NextResponse.json(
      { success: true, content },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load content";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
