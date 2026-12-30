import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { resolveInsideDir, safeDecode } from "@/app/lib/media";

export const dynamic = "force-dynamic";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

// Bounded LRU cache for ultra-fast repeated image delivery across users
const imgCache = new Map<string, { buffer: Buffer; mimeType: string; etag: string }>();
const MAX_ENTRIES = 220;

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
    const width = Number.isFinite(widthRaw) ? Math.min(Math.max(widthRaw, 48), 1920) : 1200;

    const qualityRaw = parseInt(req.nextUrl.searchParams.get("q") || "90", 10);
    const quality = Number.isFinite(qualityRaw) ? Math.min(Math.max(qualityRaw, 50), 96) : 90;

    const accept = req.headers.get("accept") || "";
    const supportsWebp = accept.includes("image/webp");
    const targetFormat = supportsWebp ? "webp" : ext === ".png" ? "png" : "jpeg";

    const etag = `"${stat.size}-${Math.floor(stat.mtimeMs)}-${width}-${quality}-${targetFormat}-v2"`;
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

    const rawBuf = await fs.promises.readFile(fullPath);
    let outBuf: Buffer = rawBuf;
    let mimeType =
      ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";

    try {
      const pipeline = sharp(rawBuf)
        .rotate()
        .resize(width, undefined, { fit: "inside", withoutEnlargement: true })
        .sharpen({ sigma: 0.45 });

      if (targetFormat === "webp") {
        outBuf = await pipeline.webp({ quality, effort: 4, smartSubsample: false }).toBuffer();
        mimeType = "image/webp";
      } else if (targetFormat === "png") {
        outBuf = await pipeline.png({ quality, compressionLevel: 8 }).toBuffer();
        mimeType = "image/png";
      } else {
        outBuf = await pipeline.jpeg({ quality, progressive: true, mozjpeg: true }).toBuffer();
        mimeType = "image/jpeg";
      }
    } catch (err) {
      console.error("[/api/img] Sharp transform error:", err);
    }

    if (imgCache.size >= MAX_ENTRIES) {
      const oldest = imgCache.keys().next().value;
      if (oldest) imgCache.delete(oldest);
    }
    imgCache.set(cacheKey, { buffer: outBuf, mimeType, etag });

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
