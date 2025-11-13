/**
 * Next.js Instrumentation
 * This file runs once when the Next.js server starts
 * Perfect for initializing background tasks like schedulers
 */

export async function register() {
  // Only run on server side
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startScheduler } = await import("./lib/scheduler");

    // Start the scheduler in development and production
    // In production on Vercel, you should use Vercel Cron instead
    if (process.env.NODE_ENV === "development") {
      console.log("[Instrumentation] Starting scheduler for development...");
      startScheduler();
    }
  }
}
