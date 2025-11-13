import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";
import { ArticleStatus } from "@prisma/client";

async function getDashboardData(userId: string, userRole: string) {
  // Get stats based on user role
  const [totalArticles, draftArticles, publishedArticles, totalUsers, recentArticles] =
    await Promise.all([
      // Total articles (filtered by author if not ADMIN/EDITOR)
      prisma.article.count({
        where:
          userRole === "ADMIN" || userRole === "EDITOR"
            ? {}
            : { authorId: userId },
      }),

      // Draft articles
      prisma.article.count({
        where: {
          status: ArticleStatus.DRAFT,
          ...(userRole === "ADMIN" || userRole === "EDITOR"
            ? {}
            : { authorId: userId }),
        },
      }),

      // Published articles
      prisma.article.count({
        where: {
          status: ArticleStatus.PUBLISHED,
          ...(userRole === "ADMIN" || userRole === "EDITOR"
            ? {}
            : { authorId: userId }),
        },
      }),

      // Total users (only for ADMIN)
      userRole === "ADMIN" ? prisma.user.count() : Promise.resolve(0),

      // Recent articles (last 5)
      prisma.article.findMany({
        take: 5,
        where:
          userRole === "ADMIN" || userRole === "EDITOR"
            ? {}
            : { authorId: userId },
        orderBy: { updatedAt: "desc" },
        include: {
          author: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      }),
    ]);

  return {
    stats: {
      totalArticles,
      draftArticles,
      publishedArticles,
      totalUsers,
    },
    recentArticles,
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const data = await getDashboardData(session.user.id, session.user.role);

  return (
    <DashboardClient
      userName={session.user.name || "User"}
      userRole={session.user.role}
      stats={data.stats}
      recentArticles={data.recentArticles}
    />
  );
}
