import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { findFirstExistingFile, resolveInsideDir, safeDecode, serveMediaFile } from "@/app/lib/media";

export const dynamic = "force-dynamic";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const ALLOWED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".avif", ".mp4"]);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const pathSegments = resolvedParams?.path || [];
    if (pathSegments.length === 0) {
      return new NextResponse("File Not Found", { status: 404 });
    }

    const decodedSegments = pathSegments.map((s) => safeDecode(s));
    const rawPath = decodedSegments.join("/");
    const lastSeg = decodedSegments[decodedSegments.length - 1] || "";

    // Reject path traversal or hidden dotfiles immediately
    if (
      decodedSegments.some((seg) => seg.includes("..") || seg.includes("\0") || seg.startsWith(".")) ||
      !lastSeg
    ) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const safeFilename = path.basename(lastSeg);

    const candidates = [
      resolveInsideDir(path.join(PUBLIC_DIR, "images"), rawPath),
      resolveInsideDir(path.join(PUBLIC_DIR, "images"), safeFilename),
      resolveInsideDir(UPLOADS_DIR, safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img"), rawPath),
      resolveInsideDir(path.join(PUBLIC_DIR, "img"), safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img", "blog"), safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img", "slid"), safeFilename),
      resolveInsideDir(path.join(PUBLIC_DIR, "img", "clients"), safeFilename),
    ];

    const matchedFile = await findFirstExistingFile(candidates);
    if (matchedFile) {
      return serveMediaFile(req, matchedFile, safeFilename, ALLOWED_IMAGE_EXTS);
    }

    // Timestamp-prefixed match in UPLOADS_DIR
    if (fs.existsSync(UPLOADS_DIR)) {
      const uploadFiles = await fs.promises.readdir(UPLOADS_DIR);
      const lowerSafe = safeFilename.toLowerCase();
      const matchedUpload = uploadFiles.find(
        (f) => f.toLowerCase().endsWith(`-${lowerSafe}`) || f.toLowerCase() === lowerSafe
      );
      if (matchedUpload) {
        const fullUploadPath = resolveInsideDir(UPLOADS_DIR, matchedUpload);
        if (fullUploadPath) {
          return serveMediaFile(req, fullUploadPath, safeFilename, ALLOWED_IMAGE_EXTS);
        }
      }
    }

    return new NextResponse("File Not Found", { status: 404 });
  } catch (err) {
    console.error("Error serving /images path:", err);
    return new NextResponse("File Not Found", { status: 404 });
  }
}
