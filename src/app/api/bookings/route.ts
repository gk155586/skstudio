import { NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { sseHub } from "@/app/lib/sse";
import { getVerifiedSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

function getBookings() {
  return atomicDb.readJson("bookings.json", []);
}

function getEnquiries() {
  return atomicDb.readJson("enquiries.json", []);
}

export async function GET() {
  try {
    const session = await getVerifiedSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      );
    }

    const userId = session.userId;
    const userEmail = (session.email || "").toLowerCase();

    const bookings = getBookings().filter((b: any) => !b?.isDeleted);
    const userBookings = bookings.filter(
      (booking: any) =>
        booking.user_id === userId ||
        (userEmail && (booking.email || "").toLowerCase() === userEmail)
    );

    const enquiries = getEnquiries().filter((e: any) => !e?.isDeleted);
    const userEnquiries = enquiries
      .filter(
        (enq: any) =>
          !enq.bookingId &&
          userEmail &&
          (enq.customerEmail || enq.email || "").toLowerCase() === userEmail
      )
      .map((enq: any) => ({
        id: enq.id,
        name: enq.customerName || enq.name,
        email: enq.customerEmail || enq.email,
        phone: enq.customerPhone || enq.phone,
        service: enq.frameCode ? `Photo Frame: ${enq.frameCode} (${enq.frameName})` : (enq.service || "Photo Frame Order"),
        date: enq.eventDate || enq.date || (enq.createdAt ? new Date(enq.createdAt).toISOString().split("T")[0] : "N/A"),
        status: enq.status || "New",
        createdAt: enq.createdAt || new Date().toISOString(),
      }));

    const combined = [...userBookings, ...userEnquiries];
    combined.sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    return NextResponse.json({
      success: true,
      bookings: combined,
    });
  } catch (error) {
    console.error("Get bookings error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getVerifiedSession();
    let userId = session?.userId || "";
    let userEmail = session?.email || "";

    const body = await request.json();
    const { name, email, phone, service, date, message } = body;

    if (!name || !phone || !service || !date) {
      return NextResponse.json(
        { success: false, message: "Name, phone number, photoshoot service, and date are required" },
        { status: 400 }
      );
    }

    const cleanName = String(name).trim().slice(0, 120);
    const cleanPhone = String(phone).trim().slice(0, 30);
    const cleanService = String(service).trim().slice(0, 120);
    const cleanDate = String(date).trim().slice(0, 30);
    const cleanMessage = String(message || "").trim().slice(0, 2000);

    if (!userEmail) {
      userEmail = email ? String(email).trim().toLowerCase().slice(0, 120) : `${cleanPhone}@guest.skstudio.store`;
    }
    if (!userId) {
      userId = "guest_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    }

    const priceVal = Number(body.price) || 0;
    const advanceVal = Number(body.advancePaid) || 0;
    const balanceVal = Math.max(0, priceVal - advanceVal);

    const bookings = getBookings();
    const booking = {
      id: "bk-" + Date.now(),
      user_id: userId,
      name: cleanName,
      email: userEmail,
      phone: cleanPhone,
      service: cleanService,
      date: cleanDate,
      message: cleanMessage,
      price: priceVal,
      advancePaid: advanceVal,
      balanceDue: balanceVal,
      createdAt: new Date().toISOString(),
      status: "pending",
    };

    bookings.push(booking);
    await atomicDb.writeJson("bookings.json", bookings);

    const enquiries = getEnquiries();
    const newEnquiry = {
      id: "enq-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
      bookingId: booking.id,
      name: booking.name,
      customerName: booking.name,
      email: booking.email,
      customerEmail: booking.email,
      phone: booking.phone,
      customerPhone: booking.phone,
      service: booking.service,
      frameName: booking.service,
      budget: priceVal,
      price: priceVal,
      date: booking.date,
      eventDate: booking.date,
      message: booking.message,
      details: booking.message ? `${booking.message} (Preferred Date: ${booking.date})` : `Preferred Date: ${booking.date}`,
      source: "Book a Session",
      status: "New",
      createdAt: booking.createdAt,
    };
    enquiries.unshift(newEnquiry);
    await atomicDb.writeJson("enquiries.json", enquiries);

    sseHub.broadcast("data_changed", { type: "booking_created", data: booking });
    sseHub.broadcast("data_changed", { type: "enquiry_received", data: newEnquiry });
    sseHub.broadcast("booking_created", booking);
    sseHub.broadcast("enquiry_received", newEnquiry);

    return NextResponse.json({
      success: true,
      booking,
      enquiry: newEnquiry,
      message: "Booking created successfully",
    });
  } catch (error: unknown) {
    console.error("Booking API Error:", error);
    const message = error instanceof Error ? error.message : "Failed to process booking.";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getVerifiedSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { bookingId, action } = body;

    if (!bookingId || action !== "cancel") {
      return NextResponse.json({ success: false, message: "Invalid cancellation request" }, { status: 400 });
    }

    const userEmail = (session.email || "").toLowerCase();
    const bookings = getBookings();
    const idx = bookings.findIndex(
      (b: any) =>
        b.id === bookingId &&
        !b.isDeleted &&
        (b.user_id === session.userId || (userEmail && (b.email || "").toLowerCase() === userEmail))
    );

    if (idx === -1) {
      return NextResponse.json({ success: false, message: "Booking not found" }, { status: 404 });
    }

    if (bookings[idx].status === "completed") {
      return NextResponse.json({ success: false, message: "Completed shoots cannot be cancelled" }, { status: 400 });
    }

    bookings[idx].status = "cancelled";
    bookings[idx].updatedAt = new Date().toISOString();
    await atomicDb.writeJson("bookings.json", bookings);

    const enquiries = getEnquiries();
    let enqUpdated = false;
    enquiries.forEach((e: any) => {
      if (e.bookingId === bookingId || e.convertedBookingId === bookingId) {
        e.status = "Lost";
        e.updatedAt = new Date().toISOString();
        enqUpdated = true;
      }
    });
    if (enqUpdated) {
      await atomicDb.writeJson("enquiries.json", enquiries);
    }

    sseHub.broadcast("data_changed", { type: "booking_cancelled", data: bookings[idx] });

    return NextResponse.json({
      success: true,
      booking: bookings[idx],
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
