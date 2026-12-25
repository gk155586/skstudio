import crypto from "crypto";

const SALT = process.env.PASSWORD_SALT || "sk-studio-salt-change-in-prod";

// Hash password using PBKDF2 (built-in Node.js crypto)
export function hashPassword(password: string): string {
  return crypto
    .pbkdf2Sync(password, SALT, 100000, 64, "sha512")
    .toString("hex");
}

// Constant-time string equality check using SHA-256 digests to avoid length leaks
export function timingSafeCompareStrings(a: string, b: string): boolean {
  if (!a || !b) return false;
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

// Verify password strictly against PBKDF2 hash
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;

  try {
    const computedHash = hashPassword(password).toLowerCase();
    const normalizedStored = storedHash.trim().toLowerCase();

    const buf1 = Buffer.from(normalizedStored, "utf8");
    const buf2 = Buffer.from(computedHash, "utf8");
    if (buf1.length === buf2.length && crypto.timingSafeEqual(buf1, buf2)) {
      return true;
    }
  } catch (err) {
    console.error("verifyPassword error:", err);
  }

  return false;
}
