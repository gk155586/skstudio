const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.SESSION_SECRET ||
  "sk-studio-pune-enterprise-secret-signature-2026";

function base64UrlToUint8Array(str: string): Uint8Array<ArrayBuffer> {
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4;
  const padded = pad ? base64 + "=".repeat(4 - pad) : base64;

  if (typeof Buffer !== "undefined") {
    const buf = Buffer.from(padded, "base64");
    const ab = new ArrayBuffer(buf.length);
    const view = new Uint8Array(ab);
    view.set(buf);
    return view;
  }

  const binary = atob(padded);
  const ab = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(ab);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBase64Url(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");
  }
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

async function getCryptoKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signJWT(
  payload: Record<string, unknown>,
  expiryMs: number = 30 * 24 * 60 * 60 * 1000
): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Date.now() + expiryMs;
  const fullPayload = { ...payload, iat: Date.now(), exp };

  const enc = new TextEncoder();
  const encodedHeader = uint8ArrayToBase64Url(enc.encode(JSON.stringify(header)));
  const encodedPayload = uint8ArrayToBase64Url(enc.encode(JSON.stringify(fullPayload)));

  const key = await getCryptoKey();
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(`${encodedHeader}.${encodedPayload}`)
  );

  const sigArray = new Uint8Array(new ArrayBuffer(signatureBuffer.byteLength));
  sigArray.set(new Uint8Array(signatureBuffer));
  const signature = uint8ArrayToBase64Url(sigArray);
  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export async function verifyJWT(token: string): Promise<Record<string, any> | null> {
  try {
    if (!token || typeof token !== "string") return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;
    const headerRaw = new TextDecoder().decode(base64UrlToUint8Array(encodedHeader));
    const header = JSON.parse(headerRaw);
    if (!header || header.alg !== "HS256" || header.typ !== "JWT") {
      return null;
    }

    const enc = new TextEncoder();
    const key = await getCryptoKey();
    const dataBuf = enc.encode(`${encodedHeader}.${encodedPayload}`);
    const sigBuf = base64UrlToUint8Array(signature);

    const isValid = await crypto.subtle.verify("HMAC", key, sigBuf, dataBuf);
    if (!isValid) return null;

    const payloadRaw = new TextDecoder().decode(base64UrlToUint8Array(encodedPayload));
    const payload = JSON.parse(payloadRaw);

    if (!payload || typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
