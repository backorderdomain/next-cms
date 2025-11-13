import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * GET /api/stats
 * Get dashboard statistics
 * Role-based filtering: authors see only their content
 */
export async function GET() {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const userRole = session.user.role;
    const userId = session.user.id;

    // Build filters based on user role
    const isAuthor = userRole === "AUTHOR";
    const authorFilter = isAuthor ? { authorId: userId } : {};

    // Fetch statistics in parallel
    const [
      totalArticles,
      draftArticles,
      publishedArticles,
      totalUsers,
      totalPages,
      totalMedia,
      totalCategories,
      totalTags,
      recentArticles,
    ] = await Promise.all([
      // Total articles (filtered by author if needed)
      prisma.article.count({
        where: authorFilter,
      }),

      // Draft articles
      prisma.article.count({
        where: {
          ...authorFilter,
          status: "DRAFT",
        },
      }),

      // Published articles
      prisma.article.count({
        where: {
          ...authorFilter,
          status: "PUBLISHED",
        },
      }),

      // Total users (only for ADMIN and EDITOR)
      userRole === "ADMIN" || userRole === "EDITOR"
        ? prisma.user.count()
        : 0,

      // Total pages (filtered by author if needed)
      prisma.page.count({
        where: isAuthor ? { authorId: userId } : {},
      }),

      // Total media (filtered by uploader if needed)
      prisma.media.count({
        where: isAuthor ? { uploaderId: userId } : {},
      }),

      // Total categories
      prisma.category.count(),

      // Total tags
      prisma.tag.count(),

      // Recent articles (last 5)
      prisma.article.findMany({
        where: authorFilter,
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          publishedAt: true,
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
    ]);

    // Calculate additional statistics
    const reviewArticles = await prisma.article.count({
      where: {
        ...authorFilter,
        status: "REVIEW",
      },
    });

    const archivedArticles = await prisma.article.count({
      where: {
        ...authorFilter,
        status: "ARCHIVED",
      },
    });

    const scheduledArticles = await prisma.article.count({
      where: {
        ...authorFilter,
        status: "DRAFT",
        scheduledAt: {
          not: null,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        articles: {
          total: totalArticles,
          draft: draftArticles,
          review: reviewArticles,
          published: publishedArticles,
          archived: archivedArticles,
          scheduled: scheduledArticles,
        },
        totalUsers,
        totalPages,
        totalMedia,
        totalCategories,
        totalTags,
        recentArticles,
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data statistik",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
