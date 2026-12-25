import { NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { sseHub } from "@/app/lib/sse";
import { getVerifiedSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

function getMessages() {
  return atomicDb.readJson("messages.json", []);
}

async function saveMessages(messages: any[]) {
  return atomicDb.writeJson("messages.json", messages);
}

export async function GET(request: Request) {
  try {
    const session = await getVerifiedSession();
    if (!session || !session.email) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const shouldMarkRead = searchParams.get("markRead") === "true";

    const userEmail = session.email.toLowerCase();
    const allMessages = getMessages();

    let updated = false;
    const userMessages = allMessages.filter((msg: any) => {
      const isRecipient = msg.recipientEmail && msg.recipientEmail.toLowerCase() === userEmail;
      const isSender = msg.senderEmail && msg.senderEmail.toLowerCase() === userEmail;
      return isRecipient || isSender;
    });

    if (shouldMarkRead) {
      allMessages.forEach((msg: any) => {
        if (
          msg.recipientEmail &&
          msg.recipientEmail.toLowerCase() === userEmail &&
          msg.sender === "admin" &&
          !msg.isRead
        ) {
          msg.isRead = true;
          updated = true;
        }
      });

      if (updated) {
        await saveMessages(allMessages);
      }
    }

    const unreadCount = userMessages.filter(
      (m: any) => m.sender === "admin" && !m.isRead
    ).length;

    return NextResponse.json({
      success: true,
      messages: userMessages,
      unreadCount,
    });
  } catch (error) {
    console.error("GET user messages error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedSession();
    if (!session || !session.email) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { messageText } = body;

    if (!messageText || !String(messageText).trim()) {
      return NextResponse.json({ success: false, message: "Message content cannot be empty" }, { status: 400 });
    }

    const allMessages = getMessages();

    const newMessage = {
      id: "msg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      channel: "web_chat",
      sender: "user",
      senderName: session.name || "Client",
      senderEmail: session.email,
      recipientEmail: session.email,
      recipientName: "SK Studio Admin",
      recipientPhone: session.phone || "",
      body: String(messageText).trim().slice(0, 2000),
      timestamp: new Date().toISOString(),
      status: "delivered",
      isRead: false,
    };

    allMessages.push(newMessage);
    const success = await saveMessages(allMessages);

    if (success) {
      sseHub.broadcast("data_changed", {
        type: "message_received",
        data: newMessage,
      });

      return NextResponse.json({
        success: true,
        message: "Message sent successfully",
        data: newMessage,
      });
    } else {
      return NextResponse.json({ success: false, message: "Failed to store message" }, { status: 500 });
    }
  } catch (error) {
    console.error("POST user message error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
