import { NextRequest, NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { sseHub } from "@/app/lib/sse";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

function loadEnquiries(): any[] {
  let enquiries: any[] = atomicDb.readJson("enquiries.json", []);
  let bookings: any[] = atomicDb.readJson("bookings.json", []);

  enquiries = Array.isArray(enquiries) ? enquiries.filter((e: any) => !e.isDeleted) : [];
  bookings = Array.isArray(bookings) ? bookings.filter((b: any) => !b.isDeleted) : [];

  const existingBookingIds = new Set();
  enquiries.forEach((e: any) => {
    if (e.bookingId) existingBookingIds.add(e.bookingId);
    if (e.id) {
      existingBookingIds.add(e.id);
      existingBookingIds.add(String(e.id).replace(/^enq-/, ""));
    }
    if (e.convertedBookingId) existingBookingIds.add(e.convertedBookingId);
  });

  bookings.forEach((b: any) => {
    if (b && b.id && !existingBookingIds.has(b.id) && !existingBookingIds.has(`enq-${b.id}`)) {
      enquiries.push({
        id: `enq-${b.id}`,
        bookingId: b.id,
        name: b.name || "Client",
        customerName: b.name || "Client",
        email: b.email || "",
        customerEmail: b.email || "",
        phone: b.phone || "",
        customerPhone: b.phone || "",
        service: b.service || "Photoshoot Session",
        frameName: b.service || "Photoshoot Session",
        budget: b.price || 0,
        price: b.price || 0,
        date: b.date || "",
        eventDate: b.date || "",
        message: b.message || "",
        details: b.message || `Session booked for ${b.date || "scheduled date"}`,
        status: b.status === "confirmed" || b.status === "completed" ? "Converted" : b.status === "cancelled" ? "Lost" : "New",
        source: "Book a Session",
        createdAt: b.createdAt || new Date().toISOString(),
      });
    }
  });

  return enquiries;
}

export async function GET() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const enquiries = loadEnquiries();
    enquiries.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    return NextResponse.json({ success: true, enquiries });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load enquiries";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const isWhatsApp = body.source?.toLowerCase().includes("whatsapp") || body.service?.toLowerCase().includes("whatsapp");
    const customerName = String(body.customerName || body.name || (isWhatsApp ? "WhatsApp Visitor" : "Guest Visitor")).trim().slice(0, 120);
    const customerPhone = String(body.customerPhone || body.phone || (isWhatsApp ? "+91 9307112119 (WhatsApp Click)" : "N/A")).trim().slice(0, 40);
    const customerEmail = String(body.customerEmail || body.email || `${customerPhone.replace(/\D/g, "") || Date.now()}@inquiry.skstudio.store`).trim().slice(0, 120);
    const frameId = String(body.frameId || (isWhatsApp ? "whatsapp_click" : "contact_inquiry")).slice(0, 80);
    const serviceName = String(body.service || body.eventType || body.frameName || body.frameCode || (isWhatsApp ? "WhatsApp Direct Chat" : "General Enquiry")).slice(0, 120);
    const frameCode = String(body.frameCode || body.eventType || serviceName).slice(0, 80);
    const frameName = String(body.frameName || serviceName).slice(0, 120);
    const dateVal = String(body.eventDate || body.date || "").slice(0, 30);
    const messageVal = String(body.message || body.details || (isWhatsApp ? "Visitor initiated WhatsApp conversation" : "")).trim().slice(0, 2000);
    const details = messageVal || (dateVal ? `Preferred Date: ${dateVal}` : "Inquiry submitted");
    const budgetVal = Number(body.budget || body.price) || 0;
    const sourceVal = String(body.source || (frameId === "contact_inquiry" ? "Contact Page" : body.frameId ? "Photo Frames" : "Direct Enquiry")).slice(0, 80);

    if (!isWhatsApp && !body.customerName && !body.name && !body.customerPhone && !body.phone) {
      return NextResponse.json({ success: false, message: "Customer name and phone number are required" }, { status: 400 });
    }

    const enquiries = atomicDb.readJson("enquiries.json", []);

    const newEnquiry = {
      id: "enq-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
      name: customerName,
      customerName,
      email: customerEmail,
      customerEmail,
      phone: customerPhone,
      customerPhone,
      service: serviceName,
      frameName,
      frameCode,
      frameId,
      budget: budgetVal,
      price: budgetVal,
      date: dateVal,
      eventDate: dateVal,
      message: messageVal,
      details,
      source: sourceVal,
      status: "New",
      createdAt: new Date().toISOString(),
    };

    enquiries.unshift(newEnquiry);
    await atomicDb.writeJson("enquiries.json", enquiries);

    sseHub.broadcast("data_changed", { type: "enquiry_received", data: newEnquiry });
    sseHub.broadcast("enquiry_received", newEnquiry);

    return NextResponse.json({ success: true, message: "Enquiry submitted successfully", enquiry: newEnquiry });
  } catch (error: unknown) {
    console.error("POST enquiries error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
