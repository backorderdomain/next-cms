import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ArticleStatus } from "@prisma/client";

/**
 * Get status of scheduled articles
 * Returns list of articles that are scheduled for future publishing
 */
export async function GET() {
  try {
    const now = new Date();

    // Get articles scheduled for the future
    const futureScheduled = await prisma.article.findMany({
      where: {
        scheduledAt: {
          gt: now, // scheduled time is greater than now
        },
        status: {
          in: [ArticleStatus.DRAFT, ArticleStatus.REVIEW],
        },
      },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        status: true,
        author: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        scheduledAt: "asc",
      },
    });

    // Get articles that should have been published but weren't (overdue)
    const overdue = await prisma.article.findMany({
      where: {
        scheduledAt: {
          lte: now,
        },
        status: {
          in: [ArticleStatus.DRAFT, ArticleStatus.REVIEW],
        },
      },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        status: true,
        author: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        scheduledAt: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        scheduled: futureScheduled,
        overdue: overdue,
        stats: {
          totalScheduled: futureScheduled.length,
          totalOverdue: overdue.length,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching scheduled articles:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch scheduled articles",
      },
      { status: 500 }
    );
  }
}
