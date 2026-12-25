import { NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { requireAdminSession } from "@/app/lib/session";
import { normalizeUsers } from "@/app/lib/users";
import { PRIMARY_ADMIN_EMAIL, STUDIO_INFO } from "@/app/lib/config";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Administrator access required" },
        { status: 401 }
      );
    }

    let bookings = atomicDb.readJson("bookings.json", []);
    const packages = atomicDb.readJson("packages.json", []);
    const usersRaw = normalizeUsers(atomicDb.readJson("users.json", {}));
    const coupons = atomicDb.readJson("coupons.json", []);
    const orders = atomicDb.readJson("orders.json", []);
    const reviews = atomicDb.readJson("reviews.json", []);
    let enquiries = atomicDb.readJson("enquiries.json", []);
    const content = atomicDb.readJson("content.json", {});
    const auditLogs = atomicDb.readJson("audit_logs.json", []);
    let messages = atomicDb.readJson("messages.json", []);

    if (!usersRaw["admin"]) {
      usersRaw["admin"] = {
        id: "admin",
        email: PRIMARY_ADMIN_EMAIL,
        name: "Ganesh Kalapad (Admin)",
        phone: STUDIO_INFO.phone,
        role: "admin",
        isActive: true,
        createdAt: "2026-08-01T00:00:00.000Z",
      };
      await atomicDb.writeJson("users.json", usersRaw);
    }

    bookings = Array.isArray(bookings) ? bookings.filter((b: any) => !b.isDeleted) : [];
    enquiries = Array.isArray(enquiries) ? enquiries.filter((e: any) => !e.isDeleted) : [];
    messages = Array.isArray(messages) ? messages.filter((m: any) => !m.isDeleted) : [];

    const existingEnquiryBookingIds = new Set();
    enquiries.forEach((e: any) => {
      if (e.bookingId) existingEnquiryBookingIds.add(e.bookingId);
      if (e.id) {
        existingEnquiryBookingIds.add(e.id);
        existingEnquiryBookingIds.add(String(e.id).replace(/^enq-/, ""));
      }
      if (e.convertedBookingId) existingEnquiryBookingIds.add(e.convertedBookingId);
    });

    bookings.forEach((b: any) => {
      if (b && b.id && !existingEnquiryBookingIds.has(b.id) && !existingEnquiryBookingIds.has(`enq-${b.id}`)) {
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

    bookings.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    enquiries.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    if (Array.isArray(auditLogs)) {
      auditLogs.sort((a: any, b: any) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
    }

    const deduplicatedMap = new Map<string, any>();
    Object.entries(usersRaw).forEach(([id, u]: [string, any]) => {
      if (!u) return;
      const key = (u.email || id).toLowerCase();
      if (!deduplicatedMap.has(key) || u.role === "admin") {
        deduplicatedMap.set(key, {
          id: u.id || id,
          name: u.name || "Client",
          email: u.email || id,
          phone: u.phone || u.mobile || "",
          role: u.role || "user",
          isActive: u.isActive !== false,
          isOnline: u.isOnline,
          isLoggedIn: u.isLoggedIn,
          lastActiveAt: u.lastActiveAt,
          createdAt: u.createdAt || new Date().toISOString(),
        });
      }
    });

    const users = Array.from(deduplicatedMap.values());
    users.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    const settings = {
      studioName: content.navigation?.logoText1 || STUDIO_INFO.shortName,
      address: content.contact?.address || STUDIO_INFO.address,
      phone: content.contact?.phone || STUDIO_INFO.phone,
      email: content.contact?.email || STUDIO_INFO.email,
      hours: content.contact?.hours || STUDIO_INFO.hours,
      instagram: content.contact?.instagram || "@sk_kids_pune",
      whatsapp: content.contact?.whatsapp || STUDIO_INFO.phone,
    };

    const crew = content.crew || ["Ganesh SK", "Sunil K", "Rohit P"];

    return NextResponse.json(
      {
        success: true,
        bookings,
        packages,
        users,
        coupons,
        orders,
        reviews,
        enquiries,
        messages,
        auditLogs,
        settings,
        content,
        crew,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error: unknown) {
    console.error("ADMIN DATA API ERROR:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
