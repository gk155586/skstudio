import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".heic": "image/heic",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".avi": "video/x-msvideo",
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".txt": "text/plain",
};

const OPTIMIZED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

// Bounded in-memory cache for sharp-compressed >1MB images (max ~40 entries)
const compressedCache = new Map<string, { buffer: Buffer; mimeType: string }>();
const MAX_CACHE_ENTRIES = 40;

export function safeDecode(str: string): string {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

/**
 * Safely resolves an untrusted relative path inside a root directory.
 * Rejects path traversal (".."), null bytes, and dotfiles (e.g. ".env").
 */
export function resolveInsideDir(rootDir: string, untrustedPath: string): string | null {
  if (!untrustedPath || untrustedPath.includes("\0")) return null;

  const normalized = untrustedPath.replace(/\\/g, "/");
  const segments = normalized.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  for (const seg of segments) {
    if (seg === "." || seg === ".." || seg.startsWith(".")) {
      return null;
    }
  }

  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, ...segments);

  if (!resolvedTarget.startsWith(resolvedRoot + path.sep)) {
    return null;
  }

  return resolvedTarget;
}

export async function findFirstExistingFile(candidates: Array<string | null>): Promise<string | null> {
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const stat = await fs.promises.stat(candidate);
      if (stat.isFile()) return candidate;
    } catch {
      // Not found, check next
    }
  }
  return null;
}

export async function serveMediaFile(
  req: NextRequest,
  filePath: string,
  downloadName: string,
  allowedExts: Set<string>
): Promise<NextResponse> {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (!allowedExts.has(ext)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const stat = await fs.promises.stat(filePath);
    if (!stat.isFile()) {
      return new NextResponse("File Not Found", { status: 404 });
    }

    const etag = `"${stat.size}-${Math.floor(stat.mtimeMs)}"`;
    const ifNoneMatch = req.headers.get("if-none-match");
    if (ifNoneMatch === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    let mimeType = MIME_MAP[ext] || "application/octet-stream";
    let fileBuffer: Buffer;

    const cacheKey = `${filePath}:${etag}`;
    const cached = compressedCache.get(cacheKey);

    if (cached) {
      fileBuffer = cached.buffer;
      mimeType = cached.mimeType;
    } else {
      fileBuffer = await fs.promises.readFile(filePath);

      if (OPTIMIZED_IMAGE_EXTS.has(ext) && fileBuffer.length > 1024 * 1024) {
        try {
          fileBuffer = await sharp(fileBuffer)
            .rotate()
            .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
            .jpeg({ quality: 82, progressive: true, mozjpeg: true })
            .toBuffer();
          mimeType = "image/jpeg";

          if (compressedCache.size >= MAX_CACHE_ENTRIES) {
            const firstKey = compressedCache.keys().next().value;
            if (firstKey) compressedCache.delete(firstKey);
          }
          compressedCache.set(cacheKey, { buffer: fileBuffer, mimeType });
        } catch (sharpErr) {
          console.error("[Media] On-the-fly compression failed:", sharpErr);
        }
      }
    }

    const cleanName = path.basename(downloadName).replace(/["\r\n\\]/g, "_");

    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        "Content-Type": mimeType,
        ETag: etag,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": `inline; filename="${cleanName}"`,
      },
    });
  } catch {
    return new NextResponse("File Not Found", { status: 404 });
  }
}
