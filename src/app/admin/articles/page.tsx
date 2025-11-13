import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ArticleListClient from "@/components/admin/article-list-client";

export const metadata = {
  title: "Articles - Admin",
  description: "Manage your articles",
};

async function getArticles() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return [];
  }

  try {
    // Use internal API URL for server-side fetching
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const response = await fetch(`${baseUrl}/api/articles`, {
      headers: {
        Cookie: `next-auth.session-token=${session.user.id}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Failed to fetch articles");
      return [];
    }

    return response.json();
  } catch (error) {
    console.error("Error fetching articles:", error);
    return [];
  }
}

export default async function ArticlesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const articles = await getArticles();

  return (
    <div className="container mx-auto py-8 px-4">
      <ArticleListClient initialArticles={articles} userRole={session.user.role} />
    </div>
  );
}
