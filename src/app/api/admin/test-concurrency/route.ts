import { NextResponse } from "next/server";
import { atomicDb } from "@/app/lib/db";
import { requireAdminSession } from "@/app/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAdminSession();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const testFilename = "concurrency_test.json";
    await atomicDb.writeJson(testFilename, []);

    const operationsCount = 200;
    const promises = [];
    const startTime = Date.now();

    for (let i = 0; i < operationsCount; i++) {
      promises.push(
        (async (index) => {
          const currentData = atomicDb.readJson(testFilename, []);
          currentData.push({ id: index, val: `value-${index}`, timestamp: Date.now() });
          await atomicDb.writeJson(testFilename, currentData);
          const verifyData = atomicDb.readJson(testFilename, []);
          return verifyData.length;
        })(i)
      );
    }

    await Promise.all(promises);
    const duration = Date.now() - startTime;

    const finalData = atomicDb.readJson(testFilename, []);
    const isCorrupted = finalData.length !== operationsCount;

    return NextResponse.json({
      success: true,
      operationsAttempted: operationsCount,
      operationsConfirmed: finalData.length,
      isCorrupted,
      durationMs: duration,
      averageOpMs: parseFloat((duration / operationsCount).toFixed(3)),
      message: isCorrupted
        ? "Failure: Data corruption detected. Items mismatched."
        : "Success: Atomic read-cache and write locks successfully verified concurrency safety.",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
