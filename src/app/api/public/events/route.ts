import { NextRequest } from "next/server";
import { sseHub } from "@/app/lib/sse";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const clientId = "public-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);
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

        // Initial connection handshake
        try {
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ type: "connected", clientId })}\n\n`)
          );
        } catch {
          // Ignore if controller enqueue fails on start
        }

        // Immediately release server resources & sockets when client navigates away or aborts
        request.signal.addEventListener("abort", () => cleanup(controller), { once: true });

        // Keep-alive ping interval every 15 seconds to prevent server timeouts
        pingInterval = setInterval(() => {
          try {
            controller.enqueue(new TextEncoder().encode(`:ping\n\n`));
          } catch {
            cleanup(controller);
          }
        }, 15000);
      },
      cancel() {
        cleanup();
      }
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive"
      }
    });
  } catch (error: unknown) {
    return new Response(`data: ${JSON.stringify({ type: "error" })}\n\n`, {
      headers: { "Content-Type": "text/event-stream" }
    });
  }
}
