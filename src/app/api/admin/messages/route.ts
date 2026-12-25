import { NextResponse } from "next/server";
import { sseHub } from "@/app/lib/sse";
import { atomicDb } from "@/app/lib/db";
import { requireAdminSession } from "@/app/lib/session";
import { STUDIO_INFO } from "@/app/lib/config";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized: Admin session required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const markRead = searchParams.get("markRead") === "true";
    const targetEmail = (searchParams.get("email") || "").toLowerCase().trim();

    const messages = atomicDb.readJson("messages.json", []);

    if (markRead && targetEmail) {
      let updated = false;
      messages.forEach((msg: any) => {
        const msgSender = (msg.senderEmail || "").toLowerCase();
        const msgRecipient = (msg.recipientEmail || "").toLowerCase();
        if (msg.sender === "user" && (msgSender === targetEmail || msgRecipient === targetEmail) && !msg.isRead) {
          msg.isRead = true;
          updated = true;
        }
      });

      if (updated) {
        await atomicDb.writeJson("messages.json", messages);
      }
    }

    return NextResponse.json({ success: true, messages });
  } catch {
    return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized: Admin session required" }, { status: 401 });
    }

    const body = await request.json();
    const { recipientEmail, recipientPhone, recipientName, messageText } = body;

    if (!messageText || !String(messageText).trim() || !recipientEmail) {
      return NextResponse.json({ success: false, message: "Recipient email and message text are required" }, { status: 400 });
    }

    const messages = atomicDb.readJson("messages.json", []);

    const newMessage = {
      id: "msg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      channel: "platform",
      sender: "admin",
      senderName: session.name || "SK Studio Admin",
      senderEmail: session.email || STUDIO_INFO.email,
      recipientEmail: String(recipientEmail).trim(),
      recipientPhone: recipientPhone || "",
      recipientName: recipientName || "Client",
      body: String(messageText).trim(),
      timestamp: new Date().toISOString(),
      status: "delivered",
      isRead: false,
    };

    messages.push(newMessage);
    const success = await atomicDb.writeJson("messages.json", messages);

    if (success) {
      sseHub.broadcast("message_received", newMessage);
      sseHub.broadcast("data_changed", { type: "message_received", data: newMessage });
      return NextResponse.json({
        success: true,
        message: "Message dispatched successfully",
        data: newMessage,
      });
    } else {
      return NextResponse.json({ success: false, message: "Failed to store message" }, { status: 500 });
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
