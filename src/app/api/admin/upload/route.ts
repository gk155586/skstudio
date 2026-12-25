import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { atomicDb } from "@/app/lib/db";
import { sseHub } from "@/app/lib/sse";
import { uploadFile } from "@/app/lib/storage";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB per file

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const galleryId = formData.get("galleryId")?.toString().trim();
    const clientEmail = formData.get("client")?.toString().trim().toLowerCase();
    const files = formData.getAll("files") as File[];

    if (!galleryId && !clientEmail) {
      return NextResponse.json({ success: false, message: "Gallery ID or client email is required" }, { status: 400 });
    }

    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, message: "No files uploaded" }, { status: 400 });
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { success: false, message: `File "${file.name}" exceeds the 100MB upload limit` },
          { status: 413 }
        );
      }
    }

    const galleries = atomicDb.readJson("galleries.json", {});
    let targetGallery: any = null;

    if (galleryId && galleries[galleryId]) {
      targetGallery = galleries[galleryId];
    } else if (clientEmail) {
      targetGallery = Object.values(galleries).find((g: any) => g.clientEmail?.toLowerCase() === clientEmail);
      if (!targetGallery) {
        const newId = "gal-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex");
        const token = crypto.randomBytes(12).toString("hex");
        targetGallery = {
          id: newId,
          name: "Default Session Gallery",
          clientEmail,
          token,
          files: [],
          createdAt: new Date().toISOString(),
        };
        galleries[newId] = targetGallery;
      }
    }

    const savedFilesMetadata = [];

    for (const file of files) {
      const storageResult = await uploadFile(file);
      const fileId = "file-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex");

      const metadata = {
        id: fileId,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type,
        path: storageResult.path,
        url: storageResult.url,
        uploadedAt: new Date().toISOString(),
      };

      if (targetGallery) {
        targetGallery.files.push(metadata);
      }
      savedFilesMetadata.push(metadata);
    }

    if (targetGallery) {
      await atomicDb.writeJson("galleries.json", galleries);
      sseHub.broadcast("data_changed", { type: "storage_updated" });
    }

    return NextResponse.json({
      success: true,
      message: `${files.length} file(s) uploaded successfully`,
      galleryId: targetGallery?.id || null,
      token: targetGallery?.token || null,
      files: savedFilesMetadata,
    });
  } catch (error: unknown) {
    console.error("Upload handler error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
