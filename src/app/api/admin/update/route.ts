import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { sseHub } from "@/app/lib/sse";
import { atomicDb } from "@/app/lib/db";
import { backgroundQueue } from "@/app/lib/queue";
import { requireAdminSession } from "@/app/lib/session";
import { normalizeUsers } from "@/app/lib/users";
import { PRIMARY_ADMIN_EMAIL } from "@/app/lib/config";

export const dynamic = "force-dynamic";

function readJsonFile(filename: string, defaultVal: any) {
  return atomicDb.readJson(filename, defaultVal);
}

async function writeJsonFile(filename: string, content: any): Promise<boolean> {
  return atomicDb.writeJson(filename, content);
}

function logAuditTrail(userEmail: string, action: string, details: any) {
  backgroundQueue.push(async () => {
    const logs = atomicDb.readJson("audit_logs.json", []);
    logs.push({
      id: "audit-" + Date.now(),
      userEmail,
      action,
      details,
      timestamp: new Date().toISOString(),
    });
    await atomicDb.writeJson("audit_logs.json", logs);
  });
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { action, data } = body;

    if (!action || !data) {
      return NextResponse.json({ success: false, message: "Missing action or data parameter" }, { status: 400 });
    }

    let success = false;
    let message = "";
    let updatedPayload: any = null;

    const normAction = String(action || "").toLowerCase().trim();

    switch (normAction) {
      case "update_booking": {
        const bookings = readJsonFile("bookings.json", []);
        const idx = bookings.findIndex((b: any) => b.id === data.id);
        if (idx !== -1) {
          const price = data.price !== undefined ? Number(data.price) : Number(bookings[idx].price || 0);
          const advancePaid = data.advancePaid !== undefined ? Number(data.advancePaid) : Number(bookings[idx].advancePaid || 0);
          const balanceDue = Math.max(0, price - advancePaid);

          bookings[idx] = {
            ...bookings[idx],
            ...data,
            price,
            advancePaid,
            balanceDue,
            updatedAt: new Date().toISOString(),
          };
          success = await writeJsonFile("bookings.json", bookings);
          updatedPayload = bookings[idx];

          const enquiries = readJsonFile("enquiries.json", []);
          let enqModified = false;
          enquiries.forEach((e: any) => {
            if (e.bookingId === data.id || e.id === data.id || e.id === `enq-${data.id}` || e.convertedBookingId === data.id) {
              if (data.status) {
                if (data.status === "confirmed" || data.status === "completed") {
                  e.status = "Converted";
                } else if (data.status === "cancelled") {
                  e.status = "Lost";
                }
              }
              if (data.price !== undefined) e.budget = price;
              e.updatedAt = new Date().toISOString();
              enqModified = true;
            }
          });
          if (enqModified) {
            await writeJsonFile("enquiries.json", enquiries);
          }

          message = "Booking updated successfully";
          logAuditTrail(session.email, "UPDATE_BOOKING", { bookingId: data.id, fields: Object.keys(data) });
        } else {
          // Support creating a brand-new booking from Admin BookingsView
          const price = Number(data.price) || 0;
          const advancePaid = Number(data.advancePaid) || 0;
          const balanceDue = Math.max(0, price - advancePaid);
          const newBooking = {
            id: data.id || `bk-${Date.now()}`,
            user_id: data.user_id || "admin_created",
            name: data.name || "Client",
            email: data.email || "",
            phone: data.phone || "",
            service: data.service || "Photography Session",
            date: data.date || new Date().toISOString().split("T")[0],
            message: data.message || "",
            photographer: data.photographer || "Unassigned",
            status: data.status || "confirmed",
            price,
            advancePaid,
            balanceDue,
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          bookings.unshift(newBooking);
          success = await writeJsonFile("bookings.json", bookings);
          updatedPayload = newBooking;
          message = "New booking created successfully";
          logAuditTrail(session.email, "CREATE_BOOKING", { bookingId: newBooking.id });
        }
        break;
      }

      case "delete_booking": {
        const bookings = readJsonFile("bookings.json", []);
        const enquiries = readJsonFile("enquiries.json", []);
        const targetId = String(data.id || "").trim();
        const rawId = targetId.startsWith("enq-") ? targetId.replace(/^enq-/, "") : targetId;
        const prefixedId = targetId.startsWith("enq-") ? targetId : `enq-${targetId}`;

        let modified = false;

        bookings.forEach((b: any) => {
          if (b.id === targetId || b.id === rawId) {
            b.isDeleted = true;
            b.deletedAt = new Date().toISOString();
            modified = true;
          }
        });

        enquiries.forEach((e: any) => {
          if (e.bookingId === targetId || e.bookingId === rawId || e.id === targetId || e.id === prefixedId) {
            e.isDeleted = true;
            e.deletedAt = new Date().toISOString();
            modified = true;
          }
        });

        if (modified) {
          const bSuccess = await writeJsonFile("bookings.json", bookings);
          const eSuccess = await writeJsonFile("enquiries.json", enquiries);
          success = bSuccess && eSuccess;
          updatedPayload = { id: targetId, isDeleted: true };
          message = "Booking deleted successfully";
          logAuditTrail(session.email, "DELETE_BOOKING", { bookingId: targetId });
          sseHub.broadcast("data_changed", { type: "delete_booking", data: { id: targetId } });
        } else {
          message = "Booking not found";
        }
        break;
      }

      case "update_enquiry": {
        const enquiries = readJsonFile("enquiries.json", []);
        const idx = enquiries.findIndex((e: any) => e.id === data.id);
        if (idx !== -1) {
          enquiries[idx] = {
            ...enquiries[idx],
            ...data,
            updatedAt: new Date().toISOString(),
          };
          success = await writeJsonFile("enquiries.json", enquiries);
          updatedPayload = enquiries[idx];

          if (data.status) {
            const bookings = readJsonFile("bookings.json", []);
            let bookingModified = false;
            bookings.forEach((b: any) => {
              if (b.id === data.id || b.id === enquiries[idx].bookingId || b.id === enquiries[idx].convertedBookingId || `enq-${b.id}` === data.id) {
                if (data.status === "Converted") {
                  b.status = "confirmed";
                } else if (data.status === "Lost") {
                  b.status = "cancelled";
                }
                b.updatedAt = new Date().toISOString();
                bookingModified = true;
              }
            });
            if (bookingModified) {
              await writeJsonFile("bookings.json", bookings);
            }
          }

          message = "Enquiry updated successfully";
          logAuditTrail(session.email, "UPDATE_ENQUIRY", { enquiryId: data.id, status: data.status });
          sseHub.broadcast("data_changed", { type: "update_enquiry", data: updatedPayload });
        } else {
          const newEnq = {
            id: data.id && data.id !== "new" ? data.id : "enq-" + Date.now(),
            ...data,
            createdAt: data.createdAt || new Date().toISOString(),
            status: data.status || "New",
          };
          enquiries.unshift(newEnq);
          success = await writeJsonFile("enquiries.json", enquiries);
          updatedPayload = newEnq;
          message = "New enquiry captured";
          logAuditTrail(session.email, "CREATE_ENQUIRY", { enquiryId: newEnq.id });
          sseHub.broadcast("data_changed", { type: "create_enquiry", data: updatedPayload });
        }
        break;
      }

      case "delete_enquiry": {
        const enquiries = readJsonFile("enquiries.json", []);
        const bookings = readJsonFile("bookings.json", []);
        const targetId = String(data.id || "").trim();
        const rawBookingId = targetId.startsWith("enq-") ? targetId.replace(/^enq-/, "") : targetId;
        const prefixedId = targetId.startsWith("enq-") ? targetId : `enq-${targetId}`;

        let modified = false;

        enquiries.forEach((e: any) => {
          if (
            e.id === targetId ||
            e.id === rawBookingId ||
            e.id === prefixedId ||
            e.bookingId === targetId ||
            e.bookingId === rawBookingId
          ) {
            e.isDeleted = true;
            e.deletedAt = new Date().toISOString();
            modified = true;
          }
        });

        bookings.forEach((b: any) => {
          if (b.id === targetId || b.id === rawBookingId) {
            b.isDeleted = true;
            b.deletedAt = new Date().toISOString();
            modified = true;
          }
        });

        if (modified) {
          const eSuccess = await writeJsonFile("enquiries.json", enquiries);
          const bSuccess = await writeJsonFile("bookings.json", bookings);
          success = eSuccess && bSuccess;
          updatedPayload = { id: targetId, isDeleted: true };
          message = "Enquiry removed successfully";
          logAuditTrail(session.email, "DELETE_ENQUIRY", { enquiryId: targetId });
          sseHub.broadcast("data_changed", { type: "delete_enquiry", data: { id: targetId, bookingId: rawBookingId } });
        } else {
          message = "Enquiry not found";
        }
        break;
      }

      case "convert_enquiry": {
        const enquiries = readJsonFile("enquiries.json", []);
        const enqIdx = enquiries.findIndex((e: any) => e.id === data.enquiryId);
        if (enqIdx !== -1) {
          const enq = enquiries[enqIdx];

          const bookings = readJsonFile("bookings.json", []);
          const clientName = enq.name || enq.customerName || "Client";
          const clientEmail = enq.email || enq.customerEmail || "";
          const clientPhone = enq.phone || enq.customerPhone || "";
          const shootService = data.service || enq.service || enq.frameName || "Photography Session";
          const shootDate = data.date || enq.eventDate || new Date().toISOString().split("T")[0];
          const shootMessage = enq.message || enq.details || "Converted from lead pipeline";
          const price = Number(data.price) || Number(enq.budget) || Number(enq.price) || 0;
          const advance = Number(data.advancePaid) || 0;
          const balance = Math.max(0, price - advance);
          const photographer = data.photographer || "Unassigned";

          let targetBooking: any;
          const existingBookingIdx = enq.bookingId ? bookings.findIndex((b: any) => b.id === enq.bookingId) : -1;
          if (existingBookingIdx !== -1) {
            bookings[existingBookingIdx] = {
              ...bookings[existingBookingIdx],
              name: clientName,
              email: clientEmail,
              phone: clientPhone,
              service: shootService,
              date: shootDate,
              status: "confirmed",
              photographer,
              price,
              advancePaid: advance,
              balanceDue: balance,
              updatedAt: new Date().toISOString(),
            };
            targetBooking = bookings[existingBookingIdx];
          } else {
            targetBooking = {
              id: "bk-" + Date.now(),
              user_id: enq.user_id || "guest",
              name: clientName,
              email: clientEmail,
              phone: clientPhone,
              service: shootService,
              date: shootDate,
              message: shootMessage,
              createdAt: new Date().toISOString(),
              status: "confirmed",
              photographer,
              price,
              advancePaid: advance,
              balanceDue: balance,
            };
            bookings.push(targetBooking);
          }

          enquiries[enqIdx].status = "Converted";
          enquiries[enqIdx].convertedBookingId = targetBooking.id;
          enquiries[enqIdx].updatedAt = new Date().toISOString();

          const bSuccess = await writeJsonFile("bookings.json", bookings);
          const eSuccess = await writeJsonFile("enquiries.json", enquiries);

          success = bSuccess && eSuccess;
          updatedPayload = targetBooking;
          message = "Enquiry successfully converted to confirmed booking";
          logAuditTrail(session.email, "CONVERT_ENQUIRY", { enquiryId: data.enquiryId, bookingId: targetBooking.id });
          sseHub.broadcast("data_changed", { type: "convert_enquiry", data: updatedPayload });
          sseHub.broadcast("data_changed", { type: "update_enquiry", data: enquiries[enqIdx] });
          sseHub.broadcast("data_changed", { type: "booking_created", data: targetBooking });
        } else {
          message = "Enquiry not found";
        }
        break;
      }

      case "update_review": {
        const reviews = readJsonFile("reviews.json", []);
        const idx = reviews.findIndex((r: any) => r.id === data.id);
        if (idx !== -1) {
          reviews[idx] = {
            ...reviews[idx],
            ...(data.status !== undefined ? { status: data.status } : {}),
            ...(data.rating !== undefined ? { rating: Number(data.rating) || 5 } : {}),
            ...(data.comment !== undefined ? { comment: String(data.comment) } : {}),
            ...(data.shootType !== undefined ? { shootType: String(data.shootType) } : {}),
            moderatedAt: new Date().toISOString(),
          };
          success = await writeJsonFile("reviews.json", reviews);
          updatedPayload = reviews[idx];
          message = `Review status updated to ${reviews[idx].status}`;
          logAuditTrail(session.email, "MODERATE_REVIEW", { reviewId: data.id, status: reviews[idx].status });
        } else {
          const newReview = {
            id: "rv-" + Date.now(),
            name: data.name || "Client",
            rating: Number(data.rating) || 5,
            comment: data.comment || "",
            shootType: data.shootType || data.service || "Studio Photoshoot",
            source: data.source || "google_maps",
            googleVerified: data.source === "google_maps" || Boolean(data.googleVerified),
            status: data.status || "pending",
            createdAt: new Date().toISOString(),
          };
          reviews.unshift(newReview);
          success = await writeJsonFile("reviews.json", reviews);
          updatedPayload = newReview;
          message = "Review registered";
          logAuditTrail(session.email, "CREATE_REVIEW", { reviewId: newReview.id });
        }
        break;
      }

      case "delete_review": {
        const reviews = readJsonFile("reviews.json", []);
        const targetId = String(data?.id || "");
        const filtered = reviews.filter((r: any) => r.id !== targetId);
        if (filtered.length < reviews.length) {
          success = await writeJsonFile("reviews.json", filtered);
          updatedPayload = { id: targetId };
          message = "Review deleted successfully";
          logAuditTrail(session.email, "DELETE_REVIEW", { reviewId: targetId });
        } else {
          message = "Review not found";
        }
        break;
      }

      case "save_package": {
        const packages = readJsonFile("packages.json", []);
        const pkgId = String(data?.id || "").trim() || `pkg-${Date.now()}`;
        const normalizedPkg = {
          id: pkgId,
          name: String(data?.name || "Custom Photoshoot Package").trim(),
          price: Number(data?.price) || 0,
          offerPrice:
            data?.offerPrice !== undefined && data?.offerPrice !== "" && Number(data?.offerPrice) > 0
              ? Number(data.offerPrice)
              : undefined,
          duration: String(data?.duration || "2 Hours").trim(),
          editedPhotos: Number(data?.editedPhotos) || 25,
          rawPhotos: Number(data?.rawPhotos) || 100,
          albums: String(data?.albums || "Digital Gallery").trim(),
          drone: Boolean(data?.drone),
          reels: Number(data?.reels) || 0,
          cinematography: Boolean(data?.cinematography),
          deliveryTime: String(data?.deliveryTime || "15 Days").trim(),
          printOptions: String(data?.printOptions || "").trim(),
          faqs: Array.isArray(data?.faqs) ? data.faqs : [],
          isActive: data?.isActive !== false,
          updatedAt: new Date().toISOString(),
        };

        const idx = packages.findIndex((p: any) => p.id === pkgId);
        if (idx !== -1) {
          packages[idx] = { ...packages[idx], ...normalizedPkg };
          updatedPayload = packages[idx];
          message = `Package "${normalizedPkg.name}" updated`;
        } else {
          packages.push(normalizedPkg);
          updatedPayload = normalizedPkg;
          message = `Package "${normalizedPkg.name}" created`;
        }
        success = await writeJsonFile("packages.json", packages);
        logAuditTrail(session.email, idx !== -1 ? "UPDATE_PACKAGE" : "CREATE_PACKAGE", {
          packageId: pkgId,
          name: normalizedPkg.name,
        });
        break;
      }

      case "delete_package": {
        const packages = readJsonFile("packages.json", []);
        const targetId = String(data?.id || "");
        const filtered = packages.filter((p: any) => p.id !== targetId);
        if (filtered.length < packages.length) {
          success = await writeJsonFile("packages.json", filtered);
          updatedPayload = { id: targetId };
          message = "Package deleted successfully";
          logAuditTrail(session.email, "DELETE_PACKAGE", { packageId: targetId });
        } else {
          message = "Package not found";
        }
        break;
      }

      case "manage_coupon": {
        const coupons = readJsonFile("coupons.json", []);
        if (data.action === "add" && data.code) {
          const newCoupon = {
            id: "coupon-" + String(data.code).toLowerCase(),
            code: String(data.code).trim().toUpperCase(),
            type: data.type || "percentage",
            value: parseFloat(data.value) || 0,
            minPurchase: parseFloat(data.minPurchase) || 0,
            isActive: true,
          };
          coupons.push(newCoupon);
          success = await writeJsonFile("coupons.json", coupons);
          updatedPayload = newCoupon;
          message = "Promo coupon added";
          logAuditTrail(session.email, "ADD_COUPON", { couponCode: newCoupon.code });
        } else if (data.action === "delete") {
          const filtered = coupons.filter((c: any) => c.id !== data.id);
          success = await writeJsonFile("coupons.json", filtered);
          message = "Promo coupon deleted";
          logAuditTrail(session.email, "DELETE_COUPON", { couponId: data.id });
        }
        break;
      }

      case "update_order": {
        const orders = readJsonFile("orders.json", []);
        const idx = orders.findIndex((o: any) => o.id === data.id);
        if (idx !== -1) {
          orders[idx].status = data.status;
          orders[idx].trackingNumber = data.trackingNumber || orders[idx].trackingNumber || "";
          orders[idx].updatedAt = new Date().toISOString();
          success = await writeJsonFile("orders.json", orders);
          updatedPayload = orders[idx];
          message = "Physical product order status updated";
          logAuditTrail(session.email, "UPDATE_ORDER", { orderId: data.id, status: data.status });
        } else {
          message = "Order not found";
        }
        break;
      }

      case "save_settings": {
        const content = readJsonFile("content.json", {});
        if (!content.navigation) content.navigation = {};
        if (!content.contact) content.contact = {};

        content.navigation.logoText1 = data.studioName || content.navigation.logoText1;
        content.contact.address = data.address || content.contact.address;
        content.contact.phone = data.phone || content.contact.phone;
        content.contact.email = data.email || content.contact.email;
        content.contact.hours = data.hours || content.contact.hours;
        content.contact.instagram = data.instagram || content.contact.instagram;
        content.contact.whatsapp = data.whatsapp || content.contact.whatsapp;

        success = await writeJsonFile("content.json", content);
        updatedPayload = data;
        message = "Studio settings updated successfully";
        logAuditTrail(session.email, "SAVE_SETTINGS", { keys: Object.keys(data) });
        break;
      }

      case "save_content": {
        success = await writeJsonFile("content.json", data);
        updatedPayload = data;
        message = "Website content and categories updated successfully";
        logAuditTrail(session.email, "SAVE_CONTENT", { status: "Success" });
        break;
      }

      case "manage_crew": {
        const content = readJsonFile("content.json", {});
        if (!content.crew) {
          content.crew = ["Ganesh SK", "Sunil K", "Rohit P"];
        }

        if (data.action === "add") {
          const newName = String(data.name || "").trim();
          if (newName && !content.crew.includes(newName)) {
            content.crew.push(newName);
            success = await writeJsonFile("content.json", content);
            updatedPayload = content.crew;
            message = `Crew member ${newName} added successfully`;
            logAuditTrail(session.email, "ADD_CREW", { crewName: newName });
          } else {
            message = "Crew member already exists or empty name";
          }
        } else if (data.action === "update") {
          const oldName = String(data.oldName || "").trim();
          const newName = String(data.newName || "").trim();
          const idx = content.crew.indexOf(oldName);
          if (idx !== -1 && newName && !content.crew.includes(newName)) {
            content.crew[idx] = newName;

            const bookings = readJsonFile("bookings.json", []);
            bookings.forEach((b: any) => {
              if (b.photographer === oldName) b.photographer = newName;
            });
            await writeJsonFile("bookings.json", bookings);

            const enquiries = readJsonFile("enquiries.json", []);
            enquiries.forEach((e: any) => {
              if (e.assignedStaff === oldName) e.assignedStaff = newName;
            });
            await writeJsonFile("enquiries.json", enquiries);

            success = await writeJsonFile("content.json", content);
            updatedPayload = content.crew;
            message = `Crew member updated from ${oldName} to ${newName}`;
            logAuditTrail(session.email, "UPDATE_CREW", { oldName, newName });
          } else {
            message = "Crew name invalid or already exists";
          }
        } else if (data.action === "delete") {
          const nameToDelete = String(data.name || "").trim();
          content.crew = content.crew.filter((c: string) => c !== nameToDelete);
          success = await writeJsonFile("content.json", content);
          updatedPayload = content.crew;
          message = `Crew member ${nameToDelete} deleted successfully`;
          logAuditTrail(session.email, "DELETE_CREW", { crewName: nameToDelete });
        }
        break;
      }

      case "update_user":
      case "user_update":
      case "toggle_user":
      case "suspend_user":
      case "update_user_status": {
        const users = normalizeUsers(readJsonFile("users.json", {}));
        const targetId = String(data.id || data.email || "").toLowerCase();
        let userEntry = Object.entries(users).find(
          ([key, u]) =>
            key.toLowerCase() === targetId ||
            (u.email || "").toLowerCase() === targetId ||
            (u.id || "").toLowerCase() === targetId
        );

        if (!userEntry) {
          const newKey = data.id || `user_${Date.now()}`;
          users[newKey] = {
            id: newKey,
            email: data.email || targetId,
            name: data.name || data.email || "Client",
            phone: data.phone || data.mobile || "",
            role: "user",
            isActive: data.isActive !== undefined ? data.isActive : true,
            createdAt: new Date().toISOString(),
          };
          userEntry = [newKey, users[newKey]];
        }

        const [matchedKey, existingUser] = userEntry;
        // Never allow overwriting password hash or elevating arbitrary accounts to admin
        const { password: _ignoredPassword, role: requestedRole, ...safeUpdates } = data;
        const nextRole =
          matchedKey === "admin" || existingUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL
            ? "admin"
            : existingUser.role || "user";

        users[matchedKey] = {
          ...existingUser,
          ...safeUpdates,
          role: requestedRole && nextRole === "admin" ? "admin" : nextRole,
          updatedAt: new Date().toISOString(),
        };
        success = await writeJsonFile("users.json", users);
        const { password: _p, ...sanitized } = users[matchedKey];
        updatedPayload = sanitized;
        message = "User account status updated successfully";
        logAuditTrail(session.email, "UPDATE_USER", { userId: matchedKey, fields: Object.keys(safeUpdates) });
        break;
      }

      case "delete_user":
      case "user_delete":
      case "remove_user": {
        const users = normalizeUsers(readJsonFile("users.json", {}));
        const targetId = String(data.id || data.email || "").toLowerCase();
        const userEntries = Object.entries(users).filter(
          ([key, u]) =>
            key.toLowerCase() === targetId ||
            (u.email || "").toLowerCase() === targetId ||
            (u.id || "").toLowerCase() === targetId
        );

        if (userEntries.length > 0) {
          const isAdminDelete = userEntries.some(([key, u]) => u.role === "admin" || key === "admin");
          if (isAdminDelete) {
            message = "Cannot delete primary administrator account";
          } else {
            let targetEmail = "";
            userEntries.forEach(([key, u]) => {
              targetEmail = u.email || targetEmail;
              delete users[key];
            });

            success = await writeJsonFile("users.json", users);

            if (targetEmail) {
              const messages = readJsonFile("messages.json", []);
              const cleanedMsgs = messages.filter(
                (m: any) =>
                  (m.senderEmail || "").toLowerCase() !== targetEmail.toLowerCase() &&
                  (m.recipientEmail || "").toLowerCase() !== targetEmail.toLowerCase()
              );
              await writeJsonFile("messages.json", cleanedMsgs);
            }

            updatedPayload = { id: targetId, isDeleted: true };
            message = "User account and linked records deleted successfully";
            logAuditTrail(session.email, "DELETE_USER", { userId: targetId });
          }
        } else {
          if (targetId && targetId !== "admin") {
            const messages = readJsonFile("messages.json", []);
            const cleanedMsgs = messages.filter(
              (m: any) =>
                (m.senderEmail || "").toLowerCase() !== targetId &&
                (m.recipientEmail || "").toLowerCase() !== targetId
            );
            await writeJsonFile("messages.json", cleanedMsgs);
          }
          success = true;
          updatedPayload = { id: targetId, isDeleted: true };
          message = "User account removed";
        }
        break;
      }

      case "delete_message_thread":
      case "delete_chat": {
        const targetEmail = String(data.email || data.id || "").toLowerCase().trim();
        if (targetEmail) {
          const messages = readJsonFile("messages.json", []);
          const cleanedMsgs = messages.filter(
            (m: any) =>
              (m.senderEmail || "").toLowerCase() !== targetEmail &&
              (m.recipientEmail || "").toLowerCase() !== targetEmail &&
              m.id !== data.id
          );
          success = await writeJsonFile("messages.json", cleanedMsgs);
          updatedPayload = { email: targetEmail, isDeleted: true };
          message = "Message thread deleted successfully";
          logAuditTrail(session.email, "DELETE_MESSAGE_THREAD", { threadEmail: targetEmail });
        } else {
          message = "Invalid thread target email";
        }
        break;
      }

      default: {
        message = `Invalid update action specified: ${action}`;
        break;
      }
    }

    if (success) {
      if (
        normAction === "save_content" ||
        normAction === "save_settings" ||
        normAction === "save_package" ||
        normAction === "delete_package" ||
        normAction === "update_review" ||
        normAction === "delete_review"
      ) {
        try {
          revalidatePath("/", "layout");
        } catch {}
      }
      sseHub.broadcast("data_changed", { action, data: updatedPayload });
      return NextResponse.json({ success: true, message, data: updatedPayload });
    } else {
      return NextResponse.json({ success: false, message: message || "Failed to save data changes" }, { status: 400 });
    }
  } catch (error: unknown) {
    console.error("ADMIN UPDATE API ERROR:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
