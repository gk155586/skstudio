import { atomicDb } from "@/app/lib/db";

export interface UserRecord {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  password?: string;
  role?: string;
  isActive?: boolean;
  isOnline?: boolean;
  isLoggedIn?: boolean;
  lastActiveAt?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export function normalizeUsers(usersRaw: unknown): Record<string, UserRecord> {
  if (!usersRaw || typeof usersRaw !== "object") return {};
  if (Array.isArray(usersRaw)) {
    const record: Record<string, UserRecord> = {};
    usersRaw.forEach((u: any, idx: number) => {
      if (u && (u.id || u.email)) {
        const key = String(u.id || u.email);
        record[key] = u;
      } else if (u) {
        record[`user_${idx}`] = u;
      }
    });
    return record;
  }
  return usersRaw as Record<string, UserRecord>;
}

export function getUsers(): Record<string, UserRecord> {
  const raw = atomicDb.readJson("users.json", {});
  return normalizeUsers(raw);
}

export async function saveUsers(users: Record<string, UserRecord>): Promise<boolean> {
  return atomicDb.writeJson("users.json", users);
}

export function findUserByIdentifier(
  users: Record<string, UserRecord>,
  identifier: string
): [string, UserRecord] | undefined {
  const cleanInput = identifier.trim().toLowerCase();
  const digitsInput = cleanInput.replace(/\D/g, "");

  return Object.entries(users).find(([key, user]) => {
    if (!user) return false;
    const uEmail = (user.email || "").toLowerCase();
    const uId = (user.id || key || "").toLowerCase();
    const uPhone = (user.phone || user.mobile || "").replace(/\D/g, "");

    if (uEmail === cleanInput || uId === cleanInput) return true;
    if (digitsInput.length >= 7 && uPhone.length >= 7 && uPhone.endsWith(digitsInput)) {
      return true;
    }
    return false;
  });
}
