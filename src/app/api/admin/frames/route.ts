import { NextRequest, NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { sseHub } from "@/app/lib/sse";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

function loadFrames() {
  return atomicDb.readJson("frames.json", {});
}

// GET: Public query frames with search, filtering, and pagination
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get("search")?.toLowerCase().trim();
    const category = searchParams.get("category");
    const material = searchParams.get("material");
    const color = searchParams.get("color");
    const orientation = searchParams.get("orientation");
    const size = searchParams.get("size");
    const sort = searchParams.get("sort") || "newest";

    const isFeatured = searchParams.get("isFeatured") === "true";
    const isPopular = searchParams.get("isPopular") === "true";
    const isBestSeller = searchParams.get("isBestSeller") === "true";
    const isNew = searchParams.get("isNew") === "true";

    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = parseInt(searchParams.get("limit") || "12", 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 12;

    const framesMap = loadFrames();
    let framesList = Object.values(framesMap) as any[];

    if (search) {
      framesList = framesList.filter(
        (f) =>
          f.name?.toLowerCase().includes(search) ||
          f.code?.toLowerCase().includes(search) ||
          f.description?.toLowerCase().includes(search) ||
          f.category?.toLowerCase().includes(search) ||
          f.material?.toLowerCase().includes(search)
      );
    }

    if (category && category !== "all") {
      framesList = framesList.filter((f) => f.category === category);
    }
    if (material && material !== "all") {
      framesList = framesList.filter((f) => f.material === material);
    }
    if (color && color !== "all") {
      framesList = framesList.filter((f) => f.color === color);
    }
    if (orientation && orientation !== "all") {
      framesList = framesList.filter((f) => f.orientation === orientation);
    }
    if (size && size !== "all") {
      framesList = framesList.filter((f) => f.size === size);
    }

    if (isFeatured) framesList = framesList.filter((f) => f.isFeatured);
    if (isPopular) framesList = framesList.filter((f) => f.isPopular);
    if (isBestSeller) framesList = framesList.filter((f) => f.isBestSeller);
    if (isNew) framesList = framesList.filter((f) => f.isNew);

    if (sort === "newest") {
      framesList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else if (sort === "price_asc") {
      framesList.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sort === "price_desc") {
      framesList.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sort === "name") {
      framesList.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    }

    const totalCount = framesList.length;
    const startIndex = (page - 1) * limit;
    const paginatedList = framesList.slice(startIndex, startIndex + limit);

    return NextResponse.json(
      {
        success: true,
        totalCount,
        page,
        totalPages: Math.max(1, Math.ceil(totalCount / limit)),
        frames: paginatedList,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (error: unknown) {
    console.error("GET frames API error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// POST: Add new frame design (Admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      category,
      style,
      size,
      material,
      color,
      orientation,
      thickness,
      finish,
      description,
      recommendedSizes,
      price,
      discount,
      isFeatured,
      isPopular,
      isBestSeller,
      isNew,
      images,
    } = body;

    if (!name || !category || !size || !material) {
      return NextResponse.json({ success: false, message: "Missing required parameters" }, { status: 400 });
    }

    const frames = loadFrames();
    const id = "frm-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);
    const count = Object.keys(frames).length + 1;
    const code = `SK-FR-${String(count).padStart(3, "0")}`;

    const newFrame = {
      id,
      code,
      name,
      category,
      style: style || "Classic Elegant",
      size,
      material,
      color: color || "Black",
      orientation: orientation || "Portrait",
      thickness: thickness || "1 inch",
      finish: finish || "Matte",
      description: description || "",
      recommendedSizes: recommendedSizes || [size],
      price: price || 0,
      discount: discount || 0,
      availability: true,
      isFeatured: !!isFeatured,
      isPopular: !!isPopular,
      isBestSeller: !!isBestSeller,
      isNew: !!isNew,
      images: images || [],
      createdAt: new Date().toISOString(),
    };

    frames[id] = newFrame;
    await atomicDb.writeJson("frames.json", frames);
    sseHub.broadcast("data_changed", { type: "frames_updated" });

    return NextResponse.json({ success: true, message: "Frame added successfully", frame: newFrame });
  } catch (error: unknown) {
    console.error("POST frame API error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// PUT: Edit frame details (Admin only)
export async function PUT(req: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { ids, updates, id, frame } = body;
    const frames = loadFrames();

    if (ids && Array.isArray(ids) && updates) {
      ids.forEach((currId: string) => {
        if (frames[currId]) {
          frames[currId] = { ...frames[currId], ...updates };
        }
      });
      await atomicDb.writeJson("frames.json", frames);
      sseHub.broadcast("data_changed", { type: "frames_updated" });
      return NextResponse.json({ success: true, message: `Bulk updated ${ids.length} frames successfully` });
    }

    if (id && frame) {
      if (!frames[id]) {
        return NextResponse.json({ success: false, message: "Frame not found" }, { status: 404 });
      }
      frames[id] = { ...frames[id], ...frame, updatedAt: new Date().toISOString() };
      await atomicDb.writeJson("frames.json", frames);
      sseHub.broadcast("data_changed", { type: "frames_updated" });
      return NextResponse.json({ success: true, message: "Frame updated successfully", frame: frames[id] });
    }

    return NextResponse.json({ success: false, message: "Invalid payload parameters" }, { status: 400 });
  } catch (error: unknown) {
    console.error("PUT frame API error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// DELETE: Delete frames (Admin only)
export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const id = searchParams.get("id");
    const bulkIdsParam = searchParams.get("ids");

    const frames = loadFrames();

    if (bulkIdsParam) {
      const idsToDelete = bulkIdsParam.split(",");
      let deletedCount = 0;
      idsToDelete.forEach((currId: string) => {
        if (frames[currId]) {
          delete frames[currId];
          deletedCount++;
        }
      });
      if (deletedCount > 0) {
        await atomicDb.writeJson("frames.json", frames);
        sseHub.broadcast("data_changed", { type: "frames_updated" });
      }
      return NextResponse.json({ success: true, message: `Bulk deleted ${deletedCount} frames successfully` });
    }

    if (id) {
      if (!frames[id]) {
        return NextResponse.json({ success: false, message: "Frame not found" }, { status: 404 });
      }
      delete frames[id];
      await atomicDb.writeJson("frames.json", frames);
      sseHub.broadcast("data_changed", { type: "frames_updated" });
      return NextResponse.json({ success: true, message: "Frame deleted successfully" });
    }

    return NextResponse.json({ success: false, message: "Missing frame ID parameter" }, { status: 400 });
  } catch (error: unknown) {
    console.error("DELETE frame API error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
