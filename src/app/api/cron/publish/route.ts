import { NextRequest, NextResponse } from "next/server";
import { publishScheduledArticles } from "@/lib/scheduler";

/**
 * API endpoint to manually trigger scheduled article publishing
 * Can also be called by external cron services (Vercel Cron, etc)
 *
 * Usage:
 * - Manual trigger: POST /api/cron/publish
 * - Vercel Cron: Add to vercel.json
 */
export async function GET(req: NextRequest) {
  try {
    // Optional: Add authorization token for security
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    // If CRON_SECRET is set, require authorization
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const result = await publishScheduledArticles();

    return NextResponse.json({
      success: true,
      message: `Published ${result.published} scheduled articles`,
      data: result,
    });
  } catch (error) {
    console.error("Error in publish cron:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to publish scheduled articles",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
