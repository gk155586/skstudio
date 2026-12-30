import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import { atomicDb } from "@/app/lib/db";
import { STUDIO_INFO } from "@/app/lib/config";
import { requireAdminSession } from "@/app/lib/session";
import { sseHub } from "@/app/lib/sse";
import type { StudioReview } from "@/app/api/public/reviews/route";

export const dynamic = "force-dynamic";

function fingerprintReview(authorName: string, text: string): string {
  return crypto
    .createHash("sha256")
    .update(`${authorName.trim().toLowerCase()}::${text.trim().slice(0, 120).toLowerCase()}`)
    .digest("hex")
    .slice(0, 20);
}

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const existing = await atomicDb.readJson<any[]>("reviews.json", []);
    const list: any[] = Array.isArray(existing) ? existing : [];

    const existingKeys = new Set<string>(
      list.map((r) => r.googleReviewKey || fingerprintReview(r.name || "", r.comment || ""))
    );

    // Case 1: Admin manually imports verified Google Maps reviews from Studio Google Profile
    if (Array.isArray(body?.manualGoogleReviews) && body.manualGoogleReviews.length > 0) {
      let addedCount = 0;
      const toAdd: any[] = [];

      for (const item of body.manualGoogleReviews) {
        const author = String(item?.authorName || item?.name || "").trim();
        const text = String(item?.text || item?.comment || "").trim();
        if (author.length < 2 || text.length < 4) continue;
        const key = fingerprintReview(author, text);
        if (existingKeys.has(key)) continue;
        existingKeys.add(key);

        toAdd.push({
          id: `grev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          googleReviewKey: key,
          name: author,
          rating: Math.min(5, Math.max(1, Math.round(Number(item?.rating) || 5))),
          comment: text,
          shootType: String(item?.shootType || "Google Maps Verified Client").trim(),
          relativeTime: String(item?.relativeTime || "Google Maps").trim(),
          source: "google_maps",
          googleVerified: true,
          externalUrl: STUDIO_INFO.mapsUrl,
          // Always lands as pending until admin explicitly approves it
          status: "pending",
          createdAt: item?.createdAt || new Date().toISOString(),
        });
        addedCount++;
      }

      if (addedCount > 0) {
        const nextList = [...toAdd, ...list];
        await atomicDb.writeJson("reviews.json", nextList);
        sseHub.broadcast("data_changed", { type: "google_reviews_synced", count: addedCount });
        revalidatePath("/", "layout");
      }

      return NextResponse.json({
        success: true,
        mode: "admin_google_import",
        addedCount,
        pendingCount: list.filter((r) => r.status === "pending").length + addedCount,
        message:
          addedCount > 0
            ? `Imported ${addedCount} Google review(s) as Pending for Admin approval.`
            : "All provided Google reviews are already synced.",
      });
    }

    // Case 2: Official Google Places API v1 real-time sync using GOOGLE_PLACES_API_KEY
    const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        success: false,
        needsApiKey: true,
        googleMapsUrl: STUDIO_INFO.mapsUrl,
        placeQuery: STUDIO_INFO.googlePlaceQuery,
        message:
          "Set GOOGLE_PLACES_API_KEY (and optional GOOGLE_PLACE_ID) in your Render / .env variables for automatic real-time Google Maps API sync, or add verified Google reviews directly below for Admin approval.",
      });
    }

    let placePayload: any = null;
    const configuredPlaceId = String(body?.placeId || process.env.GOOGLE_PLACE_ID || "").trim();

    if (configuredPlaceId) {
      const detailRes = await fetch(
        `https://places.googleapis.com/v1/places/${encodeURIComponent(configuredPlaceId)}`,
        {
          headers: {
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask":
              "id,displayName,formattedAddress,rating,userRatingCount,googleMapsUri,reviews",
          },
          cache: "no-store",
        }
      );
      if (detailRes.ok) {
        placePayload = await detailRes.json();
      }
    }

    if (!placePayload) {
      const searchRes = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.googleMapsUri,places.reviews",
        },
        body: JSON.stringify({
          textQuery: STUDIO_INFO.googlePlaceQuery,
          locationBias: {
            circle: {
              center: {
                latitude: STUDIO_INFO.geo.latitude,
                longitude: STUDIO_INFO.geo.longitude,
              },
              radius: 2500.0,
            },
          },
        }),
        cache: "no-store",
      });

      if (!searchRes.ok) {
        const errText = await searchRes.text().catch(() => "");
        return NextResponse.json(
          {
            success: false,
            message: `Google Places API responded with HTTP ${searchRes.status}. Verify GOOGLE_PLACES_API_KEY has Places API (New) enabled.`,
            details: errText.slice(0, 240),
          },
          { status: 502 }
        );
      }

      const searchData = await searchRes.json();
      placePayload = Array.isArray(searchData?.places) ? searchData.places[0] : null;
    }

    const rawGoogleReviews: any[] = Array.isArray(placePayload?.reviews) ? placePayload.reviews : [];
    let addedCount = 0;
    const syncedItems: StudioReview[] = [];

    for (const rev of rawGoogleReviews) {
      const author = String(
        rev?.authorAttribution?.displayName || "Google Maps Reviewer"
      ).trim();
      const text = String(rev?.text?.text || rev?.originalText?.text || "").trim();
      if (!text) continue;

      const key = fingerprintReview(author, text);
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);

      syncedItems.push({
        id: `grev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: author,
        rating: Math.min(5, Math.max(1, Math.round(Number(rev?.rating) || 5))),
        comment: text,
        shootType: "Google Maps Review",
        source: "google_maps",
        // Requires explicit admin approval before becoming visible on public website
        status: "pending",
        googleVerified: true,
        relativeTime: rev?.relativePublishTimeDescription || undefined,
        externalUrl: placePayload?.googleMapsUri || STUDIO_INFO.mapsUrl,
        createdAt: rev?.publishTime || new Date().toISOString(),
        ...( { googleReviewKey: key } as any ),
      });
      addedCount++;
    }

    if (addedCount > 0) {
      const nextList = [...syncedItems, ...list];
      await atomicDb.writeJson("reviews.json", nextList);
      sseHub.broadcast("data_changed", { type: "google_reviews_synced", count: addedCount });
      revalidatePath("/", "layout");
    }

    return NextResponse.json({
      success: true,
      mode: "google_places_api",
      placeId: placePayload?.id || configuredPlaceId || null,
      placeName: placePayload?.displayName?.text || STUDIO_INFO.name,
      googleRating: placePayload?.rating || null,
      googleUserRatingsTotal: placePayload?.userRatingCount || rawGoogleReviews.length,
      fetchedCount: rawGoogleReviews.length,
      addedCount,
      pendingCount: list.filter((r) => r.status === "pending").length + addedCount,
      message:
        addedCount > 0
          ? `Fetched ${rawGoogleReviews.length} Google review(s); ${addedCount} new review(s) queued as Pending for Admin approval.`
          : `Checked ${rawGoogleReviews.length} Google review(s); no brand-new unqueued reviews found.`,
    });
  } catch (err: any) {
    console.error("[POST /api/admin/reviews/sync-google] Error:", err);
    return NextResponse.json(
      { success: false, message: err?.message || "Failed to sync Google Maps reviews" },
      { status: 500 }
    );
  }
}
