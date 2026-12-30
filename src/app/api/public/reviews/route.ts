import { NextRequest, NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { STUDIO_INFO } from "@/app/lib/config";
import { sseHub } from "@/app/lib/sse";

export const dynamic = "force-dynamic";

export interface StudioReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  shootType?: string;
  source?: "google_maps" | "website" | string;
  status: "pending" | "approved" | "rejected";
  googleVerified?: boolean;
  externalUrl?: string;
  relativeTime?: string;
  createdAt: string;
}

export async function GET() {
  try {
    const allReviews = await atomicDb.readJson<StudioReview[]>("reviews.json", []);
    const approved = (Array.isArray(allReviews) ? allReviews : [])
      .filter((r) => r && r.status === "approved")
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    const avg =
      approved.length > 0
        ? (
            approved.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / approved.length
          ).toFixed(1)
        : "5.0";

    return NextResponse.json(
      {
        success: true,
        reviews: approved,
        stats: {
          averageRating: Number(avg),
          totalApproved: approved.length,
          googleMapsUrl: STUDIO_INFO.mapsUrl,
          studioAddress: STUDIO_INFO.address,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[GET /api/public/reviews] Error:", err);
    return NextResponse.json(
      { success: false, reviews: [], message: "Failed to load reviews" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const comment = String(body?.comment || "").trim();
    const shootType = String(body?.shootType || "Studio Photoshoot").trim();
    const ratingNum = Math.min(5, Math.max(1, Math.round(Number(body?.rating) || 5)));

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { success: false, message: "Please provide your valid full name (2–80 characters)." },
        { status: 400 }
      );
    }

    if (comment.length < 8 || comment.length > 1000) {
      return NextResponse.json(
        { success: false, message: "Please share a review between 8 and 1000 characters." },
        { status: 400 }
      );
    }

    const reviews = await atomicDb.readJson<StudioReview[]>("reviews.json", []);
    const newReview: StudioReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      rating: ratingNum,
      comment,
      shootType: shootType.slice(0, 60),
      source: body?.source === "google_maps" ? "google_maps" : "website",
      // Strict requirement: Admin approval needed before displaying on website
      status: "pending",
      googleVerified: body?.source === "google_maps",
      externalUrl: STUDIO_INFO.mapsUrl,
      createdAt: new Date().toISOString(),
    };

    const nextList = [newReview, ...(Array.isArray(reviews) ? reviews : [])];
    await atomicDb.writeJson("reviews.json", nextList);
    sseHub.broadcast("data_changed", { type: "review_submitted", data: newReview });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your review has been received and will appear live once approved by our studio admin.",
        review: newReview,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/public/reviews] Error:", err);
    return NextResponse.json(
      { success: false, message: "Unable to submit review right now." },
      { status: 500 }
    );
  }
}
