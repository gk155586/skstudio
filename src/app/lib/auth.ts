import crypto from "crypto";

const SALT = process.env.PASSWORD_SALT || "sk-studio-salt-change-in-prod";

// Hash password using PBKDF2 (built-in Node.js crypto)
export function hashPassword(password: string): string {
  return crypto
    .pbkdf2Sync(password, SALT, 100000, 64, "sha512")
    .toString("hex");
}

// Non-blocking async PBKDF2 hash so auth routes never stall the Node event loop
export function hashPasswordAsync(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.pbkdf2(password, SALT, 100000, 64, "sha512", (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey.toString("hex"));
    });
  });
}

// Constant-time string equality check using SHA-256 digests to avoid length leaks
export function timingSafeCompareStrings(a: string, b: string): boolean {
  if (!a || !b) return false;
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function compareHashConstantTime(computedHash: string, storedHash: string): boolean {
  const normalizedStored = storedHash.trim().toLowerCase();
  const buf1 = Buffer.from(normalizedStored, "utf8");
  const buf2 = Buffer.from(computedHash.toLowerCase(), "utf8");
  return buf1.length === buf2.length && crypto.timingSafeEqual(buf1, buf2);
}

// Verify password strictly against PBKDF2 hash (synchronous helper)
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  try {
    return compareHashConstantTime(hashPassword(password), storedHash);
  } catch (err) {
    console.error("verifyPassword error:", err);
    return false;
  }
}

// Verify password asynchronously off the main JS event loop
export async function verifyPasswordAsync(password: string, storedHash: string): Promise<boolean> {
  if (!password || !storedHash) return false;
  try {
    const computedHash = await hashPasswordAsync(password);
    return compareHashConstantTime(computedHash, storedHash);
  } catch (err) {
    console.error("verifyPasswordAsync error:", err);
    return false;
  }
}
