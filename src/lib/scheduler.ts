import cron from "node-cron";
import prisma from "./prisma";
import { ArticleStatus } from "@prisma/client";

/**
 * Check and publish scheduled articles
 * This function runs periodically to find articles with scheduledAt in the past
 * and status DRAFT, then publishes them automatically
 */
export async function publishScheduledArticles() {
  try {
    const now = new Date();

    // Find articles that should be published
    const articlesToPublish = await prisma.article.findMany({
      where: {
        scheduledAt: {
          lte: now, // scheduled time is less than or equal to now
        },
        status: {
          in: [ArticleStatus.DRAFT, ArticleStatus.REVIEW],
        },
      },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
      },
    });

    if (articlesToPublish.length === 0) {
      console.log(`[Scheduler] No scheduled articles to publish at ${now.toISOString()}`);
      return { published: 0, articles: [] };
    }

    // Update all articles to published status
    const updatePromises = articlesToPublish.map((article) =>
      prisma.article.update({
        where: { id: article.id },
        data: {
          status: ArticleStatus.PUBLISHED,
          publishedAt: now,
          scheduledAt: null, // Clear the schedule
        },
      })
    );

    await Promise.all(updatePromises);

    console.log(
      `[Scheduler] Published ${articlesToPublish.length} scheduled articles:`,
      articlesToPublish.map((a) => a.title)
    );

    return {
      published: articlesToPublish.length,
      articles: articlesToPublish.map((a) => ({
        id: a.id,
        title: a.title,
        scheduledAt: a.scheduledAt,
      })),
    };
  } catch (error) {
    console.error("[Scheduler] Error publishing scheduled articles:", error);
    throw error;
  }
}

/**
 * Start the scheduler cron job
 * Runs every minute to check for scheduled articles
 */
export function startScheduler() {
  // Run every minute: "*/1 * * * *"
  // For testing, you can use "*/10 * * * * *" to run every 10 seconds
  const task = cron.schedule("*/1 * * * *", async () => {
    try {
      await publishScheduledArticles();
    } catch (error) {
      console.error("[Scheduler] Cron job error:", error);
    }
  });

  console.log("[Scheduler] Auto-publish scheduler started (runs every minute)");

  return task;
}

/**
 * Stop the scheduler
 */
export function stopScheduler(task: cron.ScheduledTask) {
  task.stop();
  console.log("[Scheduler] Scheduler stopped");
}
