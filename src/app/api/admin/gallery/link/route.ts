import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { atomicDb } from "@/app/lib/db";
import { sseHub } from "@/app/lib/sse";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

function loadGalleries() {
  return atomicDb.readJson("galleries.json", {});
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const clientEmail = req.nextUrl.searchParams.get("client")?.toLowerCase().trim();
    if (!clientEmail) {
      return NextResponse.json({ success: false, message: "Client parameter is required" }, { status: 400 });
    }

    const galleries = loadGalleries();
    const clientGalleries = Object.values(galleries)
      .filter((g: any) => g.clientEmail?.toLowerCase() === clientEmail)
      .map((g: any) => ({
        id: g.id,
        name: g.name || "Photography Session",
        token: g.token,
        filesCount: g.files?.length || 0,
        files: g.files || [],
        createdAt: g.createdAt || new Date().toISOString(),
      }));

    return NextResponse.json({
      success: true,
      client: clientEmail,
      galleries: clientGalleries,
    });
  } catch (error: unknown) {
    console.error("GET galleries error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const galleryId = req.nextUrl.searchParams.get("galleryId");
    const fileId = req.nextUrl.searchParams.get("fileId");

    if (!galleryId || !fileId) {
      return NextResponse.json({ success: false, message: "galleryId and fileId are required" }, { status: 400 });
    }

    const galleries = loadGalleries();
    if (!galleries[galleryId]) {
      return NextResponse.json({ success: false, message: "Gallery session not found" }, { status: 404 });
    }

    const gallery = galleries[galleryId];
    const initialLength = gallery.files?.length || 0;
    gallery.files = (gallery.files || []).filter((f: any) => f.id !== fileId);

    if (gallery.files.length === initialLength) {
      return NextResponse.json({ success: false, message: "File not found in gallery session" }, { status: 404 });
    }

    await atomicDb.writeJson("galleries.json", galleries);
    sseHub.broadcast("data_changed", { type: "storage_updated" });

    return NextResponse.json({
      success: true,
      message: "File deleted successfully from gallery session",
    });
  } catch (error: unknown) {
    console.error("DELETE gallery file error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const clientEmail = body.client?.toLowerCase().trim();
    const galleryName = body.name?.trim() || "New Shoots Gallery";

    if (!clientEmail) {
      return NextResponse.json({ success: false, message: "Client parameter is required" }, { status: 400 });
    }

    const galleries = loadGalleries();
    const galleryId = "gal-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex");
    const token = crypto.randomBytes(12).toString("hex");

    const newGallery = {
      id: galleryId,
      name: galleryName,
      clientEmail,
      token,
      files: [],
      createdAt: new Date().toISOString(),
    };

    galleries[galleryId] = newGallery;
    await atomicDb.writeJson("galleries.json", galleries);

    return NextResponse.json({
      success: true,
      message: "New gallery created successfully",
      gallery: {
        id: galleryId,
        name: galleryName,
        token,
        filesCount: 0,
        files: [],
        createdAt: newGallery.createdAt,
      },
    });
  } catch (error: unknown) {
    console.error("POST create gallery error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
