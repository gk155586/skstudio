import { NextResponse } from "next/server";
import { getVerifiedSession, clearSessionCookies } from "@/app/lib/session";
import { getUsers, saveUsers, findUserByIdentifier } from "@/app/lib/users";
import { sseHub } from "@/app/lib/sse";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const session = await getVerifiedSession();

    if (session?.userId) {
      const users = getUsers();
      const entry =
        users[session.userId]
          ? ([session.userId, users[session.userId]] as const)
          : findUserByIdentifier(users, session.email || session.userId);

      if (entry) {
        const [key, userRecord] = entry;
        users[key] = {
          ...userRecord,
          isOnline: false,
          isLoggedIn: false,
          lastActiveAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        };
        await saveUsers(users);
        sseHub.broadcast("data_changed", { type: "user_logout", userId: session.userId });
      }
    }
  } catch (err) {
    console.error("Logout update error:", err);
  }

  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully",
  });

  return clearSessionCookies(response);
}
