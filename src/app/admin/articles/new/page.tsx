import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ArticleEditor from "@/components/admin/article-editor";

export const metadata = {
  title: "New Article - Admin",
  description: "Create a new article",
};

export default async function NewArticlePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create New Article</h1>
        <p className="text-muted-foreground mt-1">
          Write and publish your article
        </p>
      </div>
      <ArticleEditor />
    </div>
  );
}
