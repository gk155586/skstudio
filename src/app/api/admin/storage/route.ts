import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

function getDirSize(dirPath: string): number {
  let size = 0;
  try {
    if (!fs.existsSync(dirPath)) return 0;
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        size += getDirSize(filePath);
      } else {
        size += stat.size;
      }
    }
  } catch (e) {
    console.error(`[Storage API] Error reading dir: ${dirPath}`, e);
  }
  return size;
}

export async function GET() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const usedBytes = getDirSize(UPLOADS_DIR);
    const totalBytes = 50 * 1024 * 1024 * 1024; // 50 GB allocation
    const remainingBytes = Math.max(0, totalBytes - usedBytes);
    const percentageUsed = parseFloat(((usedBytes / totalBytes) * 100).toFixed(4));

    return NextResponse.json({
      success: true,
      totalBytes,
      usedBytes,
      remainingBytes,
      percentageUsed,
    });
  } catch (error) {
    console.error("Storage scan failed:", error);
    return NextResponse.json({ success: false, message: "Failed to scan files" }, { status: 500 });
  }
}
