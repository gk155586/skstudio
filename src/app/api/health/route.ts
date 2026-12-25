import { NextResponse } from "next/server";
import { SITE_URL } from "@/app/lib/config";

export const dynamic = "force-dynamic";

let keepAliveTimer: NodeJS.Timeout | null = null;

function ensureKeepAlive() {
  if (process.env.ENABLE_KEEPALIVE === "true" && !keepAliveTimer && typeof window === "undefined") {
    keepAliveTimer = setInterval(async () => {
      try {
        await fetch(`${SITE_URL}/api/health`, {
          headers: { "User-Agent": "SK-Studio-Self-KeepAlive/1.0" },
          cache: "no-store",
        });
      } catch {}
    }, 4 * 60 * 1000);
  }
}

export async function GET() {
  ensureKeepAlive();
  return NextResponse.json(
    {
      status: "ok",
      service: "SK Photo Studio Pune API",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      memoryUsageMB: Math.round(process.memoryUsage().rss / (1024 * 1024)),
      keepAlive: process.env.ENABLE_KEEPALIVE === "true" ? "active 24/7" : "on-demand",
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
