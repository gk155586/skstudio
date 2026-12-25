import { NextResponse } from "next/server";
import sharp from "sharp";
import fs from "fs";
import path from "path";
import { requireAdminSession } from "@/app/lib/session";
import { resolveInsideDir } from "@/app/lib/media";

const PUBLIC_DIR = path.join(process.cwd(), "public");

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else if (/\.(jpg|jpeg|png|webp|gif)$/i.test(file)) {
      const rel = path.relative(PUBLIC_DIR, fullPath);
      arrayOfFiles.push("/" + rel.split(path.sep).join("/"));
    }
  });

  return arrayOfFiles;
}

export async function GET() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const galleryDir = path.join(PUBLIC_DIR, "img", "gallery");
    const filePaths = getAllFiles(galleryDir);

    // Read image metadata directly from file headers in parallel (fast, low RAM)
    const results = await Promise.all(
      filePaths.map(async (relUrl) => {
        try {
          const fullPath = path.join(PUBLIC_DIR, relUrl.slice(1));
          const meta = await sharp(fullPath).metadata();
          const parts = relUrl.split("/");
          const category = parts[3] || "other";

          return {
            url: relUrl,
            filename: path.basename(fullPath),
            category,
            width: meta.width || 0,
            height: meta.height || 0,
            aspectRatio: meta.width && meta.height ? (meta.width / meta.height).toFixed(2) : "1",
            isLandscape: (meta.width || 0) > (meta.height || 0),
          };
        } catch (err) {
          console.error("Error reading meta for " + relUrl, err);
          return null;
        }
      })
    );

    const images = results.filter(Boolean);
    return NextResponse.json({ success: true, count: images.length, images });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { filePath, angle } = await req.json();
    if (!filePath || typeof filePath !== "string" || typeof angle !== "number" || !Number.isFinite(angle)) {
      return NextResponse.json({ success: false, error: "Invalid parameters" }, { status: 400 });
    }

    const cleanPath = filePath.replace(/^\/+/, "");
    const fullPath = resolveInsideDir(PUBLIC_DIR, cleanPath);

    if (!fullPath || !fs.existsSync(fullPath)) {
      return NextResponse.json({ success: false, error: "File not found or security check failed" }, { status: 404 });
    }

    const inputBuf = await fs.promises.readFile(fullPath);
    const outputBuf = await sharp(inputBuf).rotate(angle).toBuffer();
    await fs.promises.writeFile(fullPath, outputBuf);

    const meta = await sharp(outputBuf).metadata();

    return NextResponse.json({
      success: true,
      filePath,
      width: meta.width,
      height: meta.height,
      message: `Rotated by ${angle}° successfully`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
