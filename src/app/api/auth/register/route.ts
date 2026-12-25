import { NextResponse } from "next/server";
import { hashPasswordAsync } from "@/app/lib/auth";
import { ADMIN_IDENTIFIERS } from "@/app/lib/config";
import { getUsers, saveUsers } from "@/app/lib/users";
import { attachSessionCookies } from "@/app/lib/session";
import { sseHub } from "@/app/lib/sse";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, mobile, password } = body;

    if (!name || !email || !mobile || !password) {
      return NextResponse.json(
        { success: false, message: "All fields are required (name, email, mobile, password)" },
        { status: 400 }
      );
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanMobile = String(mobile).trim();
    const digitsMobile = cleanMobile.replace(/\D/g, "");

    if (cleanName.length < 2 || cleanName.length > 100) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid name (2-100 characters)" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
        { status: 400 }
      );
    }

    if (digitsMobile.length < 10 || digitsMobile.length > 15) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // Prevent reserving admin identifiers
    if (
      (ADMIN_IDENTIFIERS as readonly string[]).includes(cleanEmail) ||
      (digitsMobile.length >= 10 && digitsMobile.endsWith("9307112119"))
    ) {
      return NextResponse.json(
        { success: false, message: "This email or mobile number cannot be registered." },
        { status: 409 }
      );
    }

    const users = getUsers();

    // Prevent account takeover by rejecting duplicate registrations
    const existingUserEntry = Object.entries(users).find(([, user]) => {
      if (!user) return false;
      const uEmail = (user.email || "").toLowerCase();
      const uPhone = (user.phone || user.mobile || "").replace(/\D/g, "");
      return (
        uEmail === cleanEmail ||
        (digitsMobile.length >= 10 && uPhone.length >= 10 && uPhone.slice(-10) === digitsMobile.slice(-10))
      );
    });

    if (existingUserEntry) {
      return NextResponse.json(
        { success: false, message: "An account with this email or mobile number already exists. Please login instead." },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();
    const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const hashedPassword = await hashPasswordAsync(password);

    const userObjToSave = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanMobile,
      mobile: cleanMobile,
      password: hashedPassword,
      role: "user",
      isActive: true,
      isOnline: true,
      isLoggedIn: true,
      lastActiveAt: nowIso,
      createdAt: nowIso,
    };

    users[userId] = userObjToSave;
    await saveUsers(users);

    const userSessionObj = {
      userId,
      email: cleanEmail,
      name: cleanName,
      phone: cleanMobile,
      role: "user",
    };

    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully",
        user: {
          id: userId,
          name: cleanName,
          email: cleanEmail,
          role: "user",
          phone: cleanMobile,
        },
      },
      { status: 201 }
    );

    await attachSessionCookies(response, userSessionObj, request);

    sseHub.broadcast("data_changed", {
      type: "new_user",
      data: {
        id: userId,
        name: cleanName,
        email: cleanEmail,
        phone: cleanMobile,
        role: "user",
        createdAt: nowIso,
      },
    });

    return response;
  } catch (error: unknown) {
    console.error("Registration error:", error);
    const message = error instanceof Error ? error.message : "Failed to create account";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
