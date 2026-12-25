import { NextResponse } from "next/server";
import { hashPasswordAsync, verifyPasswordAsync, timingSafeCompareStrings } from "@/app/lib/auth";
import { ADMIN_IDENTIFIERS, PRIMARY_ADMIN_EMAIL, STUDIO_INFO } from "@/app/lib/config";
import { getUsers, saveUsers, findUserByIdentifier } from "@/app/lib/users";
import { attachSessionCookies } from "@/app/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(
        { success: false, message: "Email or mobile number and password are required" },
        { status: 400 }
      );
    }

    const cleanInput = email.trim().toLowerCase();
    const digitsInput = cleanInput.replace(/\D/g, "");
    const users = getUsers();

    const isAdminAttempt =
      (ADMIN_IDENTIFIERS as readonly string[]).includes(cleanInput) ||
      (digitsInput.length >= 10 && digitsInput.endsWith("9307112119"));

    // 1. Admin Authentication Branch
    if (isAdminAttempt) {
      const envAdminPw = process.env.ADMIN_PASSWORD;
      const storedAdminHash = users["admin"]?.password;

      const matchesEnvPw = Boolean(envAdminPw && timingSafeCompareStrings(password, envAdminPw));
      const matchesStoredHash = !matchesEnvPw && Boolean(storedAdminHash && await verifyPasswordAsync(password, storedAdminHash));

      if (!matchesEnvPw && !matchesStoredHash) {
        return NextResponse.json(
          { success: false, message: "Invalid email/mobile or password" },
          { status: 401 }
        );
      }

      const nowIso = new Date().toISOString();
      const adminUser = {
        ...(users["admin"] || {}),
        id: "admin",
        email: PRIMARY_ADMIN_EMAIL,
        name: "Ganesh Kalapad (Admin)",
        phone: STUDIO_INFO.phone,
        password: storedAdminHash || await hashPasswordAsync(password),
        role: "admin",
        isActive: true,
        isOnline: true,
        isLoggedIn: true,
        lastActiveAt: nowIso,
      };

      users["admin"] = adminUser;
      await saveUsers(users);

      const sessionObj = {
        userId: "admin",
        email: PRIMARY_ADMIN_EMAIL,
        name: adminUser.name,
        phone: adminUser.phone,
        role: "admin",
      };

      const response = NextResponse.json({
        success: true,
        user: sessionObj,
      });

      return attachSessionCookies(response, sessionObj, request);
    }

    // 2. Standard Client User Authentication Branch
    const userEntry = findUserByIdentifier(users, cleanInput);
    if (!userEntry) {
      return NextResponse.json(
        { success: false, message: "Invalid email/mobile or password" },
        { status: 401 }
      );
    }

    const [userId, user] = userEntry;

    if (!user.password || !(await verifyPasswordAsync(password, user.password))) {
      return NextResponse.json(
        { success: false, message: "Invalid email/mobile or password" },
        { status: 401 }
      );
    }

    if (user.isActive === false) {
      return NextResponse.json(
        { success: false, message: "Your account is suspended. Please contact studio support." },
        { status: 403 }
      );
    }

    user.lastActiveAt = new Date().toISOString();
    user.isOnline = true;
    user.isLoggedIn = true;
    users[userId] = user;
    await saveUsers(users);

    const sessionObj = {
      userId,
      email: user.email || cleanInput,
      name: user.name || "User",
      phone: user.phone || user.mobile || "",
      role: user.role || "user",
    };

    const response = NextResponse.json({
      success: true,
      user: sessionObj,
    });

    return attachSessionCookies(response, sessionObj, request);
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
