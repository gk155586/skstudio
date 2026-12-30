import { NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rawPackages = atomicDb.readJson("packages.json", []);
    const packages = Array.isArray(rawPackages)
      ? rawPackages.filter((pkg: any) => pkg && pkg.isActive !== false)
      : [];

    return NextResponse.json(
      { success: true, packages },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load packages";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
