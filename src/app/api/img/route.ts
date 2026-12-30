import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import { resolveInsideDir, safeDecode } from "@/app/lib/media";

export const dynamic = "force-dynamic";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const CACHE_DIR = path.join(os.tmpdir(), "sk-studio-img-cache-v3");
const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

try {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
} catch {}

// Bounded RAM LRU cache for instant <1ms repeated reads
const imgCache = new Map<string, { buffer: Buffer; mimeType: string; etag: string }>();
const MAX_ENTRIES = 320;

export async function GET(req: NextRequest) {
  try {
    const rawSrc = req.nextUrl.searchParams.get("src");
    if (!rawSrc) {
      return new NextResponse("Missing src", { status: 400 });
    }

    const decoded = safeDecode(rawSrc).replace(/\\/g, "/").replace(/^\/+/, "");
    if (!decoded.startsWith("images/") && !decoded.startsWith("img/")) {
      return new NextResponse("Forbidden path", { status: 403 });
    }

    const fullPath = resolveInsideDir(PUBLIC_DIR, decoded);
    if (!fullPath) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const ext = path.extname(fullPath).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return new NextResponse("Unsupported format", { status: 403 });
    }

    const stat = await fs.promises.stat(fullPath).catch(() => null);
    if (!stat || !stat.isFile()) {
      return new NextResponse("Image Not Found", { status: 404 });
    }

    const widthRaw = parseInt(req.nextUrl.searchParams.get("w") || "1200", 10);
    const width = Number.isFinite(widthRaw) ? Math.min(Math.max(widthRaw, 48), 1600) : 1200;

    const qualityRaw = parseInt(req.nextUrl.searchParams.get("q") || "86", 10);
    const quality = Number.isFinite(qualityRaw) ? Math.min(Math.max(qualityRaw, 50), 94) : 86;

    const accept = req.headers.get("accept") || "";
    const supportsWebp = accept.includes("image/webp");
    const targetFormat = supportsWebp ? "webp" : ext === ".png" ? "png" : "jpeg";

    const etag = `"${stat.size}-${Math.floor(stat.mtimeMs)}-${width}-${quality}-${targetFormat}-v3"`;
    if (req.headers.get("if-none-match") === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          Vary: "Accept",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const cacheKey = `${fullPath}:${etag}`;
    const cached = imgCache.get(cacheKey);
    if (cached) {
      imgCache.delete(cacheKey);
      imgCache.set(cacheKey, cached);
      return new NextResponse(new Uint8Array(cached.buffer), {
        headers: {
          "Content-Type": cached.mimeType,
          ETag: cached.etag,
          Vary: "Accept",
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const mimeType =
      targetFormat === "webp"
        ? "image/webp"
        : targetFormat === "png"
        ? "image/png"
        : "image/jpeg";

    const diskKey = crypto.createHash("md5").update(cacheKey).digest("hex") + `.${targetFormat}`;
    const diskPath = path.join(CACHE_DIR, diskKey);
    try {
      const diskBuf = await fs.promises.readFile(diskPath);
      if (diskBuf.length > 0) {
        if (imgCache.size >= MAX_ENTRIES) {
          const oldest = imgCache.keys().next().value;
          if (oldest) imgCache.delete(oldest);
        }
        imgCache.set(cacheKey, { buffer: diskBuf, mimeType, etag });
        return new NextResponse(new Uint8Array(diskBuf), {
          headers: {
            "Content-Type": mimeType,
            ETag: etag,
            Vary: "Accept",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    } catch {}

    const rawBuf = await fs.promises.readFile(fullPath);
    let outBuf: Buffer = rawBuf;

    try {
      const pipeline = sharp(rawBuf)
        .rotate()
        .resize(width, undefined, { fit: "inside", withoutEnlargement: true });

      if (targetFormat === "webp") {
        // effort: 1 encodes WebP ~3x faster on server CPUs with clean sharpness
        outBuf = await pipeline.webp({ quality, effort: 1, smartSubsample: false }).toBuffer();
      } else if (targetFormat === "png") {
        outBuf = await pipeline.png({ quality, compressionLevel: 6 }).toBuffer();
      } else {
        outBuf = await pipeline.jpeg({ quality, progressive: true }).toBuffer();
      }
    } catch (err) {
      console.error("[/api/img] Sharp transform error:", err);
    }

    if (imgCache.size >= MAX_ENTRIES) {
      const oldest = imgCache.keys().next().value;
      if (oldest) imgCache.delete(oldest);
    }
    imgCache.set(cacheKey, { buffer: outBuf, mimeType, etag });
    fs.promises.writeFile(diskPath, outBuf).catch(() => {});

    return new NextResponse(new Uint8Array(outBuf), {
      headers: {
        "Content-Type": mimeType,
        ETag: etag,
        Vary: "Accept",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Error processing image", { status: 500 });
  }
}
