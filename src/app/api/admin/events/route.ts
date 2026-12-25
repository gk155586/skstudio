import { NextRequest, NextResponse } from "next/server";
import { sseHub } from "@/app/lib/sse";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Administrator access required" },
        { status: 403 }
      );
    }

    const clientId = "admin-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);
    let pingInterval: NodeJS.Timeout | null = null;
    let cleanedUp = false;

    const cleanup = (controller?: ReadableStreamDefaultController) => {
      if (cleanedUp) return;
      cleanedUp = true;
      if (pingInterval) {
        clearInterval(pingInterval);
        pingInterval = null;
      }
      sseHub.removeClient(clientId);
      if (controller) {
        try {
          controller.close();
        } catch {}
      }
    };

    const responseStream = new ReadableStream({
      start(controller) {
        sseHub.addClient(clientId, controller);
        const encoder = new TextEncoder();
        try {
          controller.enqueue(
            encoder.encode(`event: handshake\ndata: ${JSON.stringify({ clientId, status: "connected" })}\n\n`)
          );
        } catch {}

        request.signal.addEventListener("abort", () => cleanup(controller), { once: true });

        pingInterval = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(`:ping\n\n`));
          } catch {
            cleanup(controller);
          }
        }, 15000);
      },
      cancel() {
        cleanup();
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
