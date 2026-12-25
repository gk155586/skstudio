import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { findFirstExistingFile, resolveInsideDir, safeDecode, serveMediaFile } from "@/app/lib/media";

export const dynamic = "force-dynamic";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const ALLOWED_GALLERY_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".heic",
  ".mp4",
  ".mov",
  ".avi",
  ".pdf",
  ".docx",
  ".xlsx",
  ".txt",
]);

export async function GET(req: NextRequest) {
  try {
    const filename = req.nextUrl.searchParams.get("name");
    if (!filename) {
      return new NextResponse("Filename parameter missing", { status: 400 });
    }

    const decodedName = safeDecode(filename);
    if (decodedName.includes("..") || decodedName.includes("\0")) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const safeFilename = path.basename(decodedName);
    if (!safeFilename || safeFilename.startsWith(".")) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const candidates = [
      resolveInsideDir(UPLOADS_DIR, safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "images"), safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img"), safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img", "blog"), safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img", "slid"), safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img", "clients"), safeFilename),
    ];

    const matchedFile = await findFirstExistingFile(candidates);
    if (matchedFile) {
      return serveMediaFile(req, matchedFile, safeFilename, ALLOWED_GALLERY_EXTS);
    }

    if (fs.existsSync(UPLOADS_DIR)) {
      const uploadFiles = await fs.promises.readdir(UPLOADS_DIR);
      const lowerSafe = safeFilename.toLowerCase();
      const matched = uploadFiles.find(
        (f) => f.toLowerCase().endsWith(`-${lowerSafe}`) || f.toLowerCase() === lowerSafe
      );
      if (matched) {
        const fullUploadPath = resolveInsideDir(UPLOADS_DIR, matched);
        if (fullUploadPath) {
          return serveMediaFile(req, fullUploadPath, safeFilename, ALLOWED_GALLERY_EXTS);
        }
      }
    }

    return new NextResponse("File Not Found", { status: 404 });
  } catch (error) {
    console.error("Gallery file serving error:", error);
    return new NextResponse("File Not Found", { status: 404 });
  }
}
