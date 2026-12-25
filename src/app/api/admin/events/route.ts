import { NextResponse } from "next/server";
import { sseHub } from "@/app/lib/sse";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Administrator access required" },
        { status: 403 }
      );
    }

    const clientId = "admin-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);

    const responseStream = new ReadableStream({
      start(controller) {
        sseHub.addClient(clientId, controller);
        const encoder = new TextEncoder();
        try {
          controller.enqueue(
            encoder.encode(`event: handshake\ndata: ${JSON.stringify({ clientId, status: "connected" })}\n\n`)
          );
        } catch {}
      },
      cancel() {
        sseHub.removeClient(clientId);
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform, no-store, must-revalidate",
        Connection: "keep-alive",
        "Content-Encoding": "none",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    console.error("SSE Connection Error:", error);
    return NextResponse.json({ success: false, message: "Failed to establish SSE stream connection" }, { status: 500 });
  }
}
