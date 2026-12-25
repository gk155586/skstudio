import { NextRequest, NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { timingSafeCompareStrings } from "@/app/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const galleryId = searchParams.get("id");
    const clientEmail = searchParams.get("client")?.toLowerCase().trim();
    const secToken = searchParams.get("sec_token");

    if (!secToken) {
      return NextResponse.json({ success: false, message: "Security token is missing" }, { status: 400 });
    }

    const galleries = atomicDb.readJson("galleries.json", {});
    let gallery: any = null;

    if (galleryId && galleries[galleryId]) {
      gallery = galleries[galleryId];
    } else if (clientEmail) {
      gallery = Object.values(galleries).find((g: any) => g.clientEmail?.toLowerCase() === clientEmail);
    }

    if (!gallery) {
      return NextResponse.json({ success: false, message: "Requested gallery portfolio not found" }, { status: 404 });
    }

    if (!gallery.token || !timingSafeCompareStrings(String(gallery.token), secToken)) {
      return NextResponse.json({ success: false, message: "Unauthorized access: invalid token" }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      id: gallery.id,
      name: gallery.name || "Photography Session",
      client: gallery.clientEmail,
      files: gallery.files || [],
    });
  } catch (error: unknown) {
    console.error("Shared gallery query error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
