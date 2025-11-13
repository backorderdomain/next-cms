import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import ArticleEditor from "@/components/admin/article-editor";
import prisma from "@/lib/prisma";

export const metadata = {
  title: "Edit Article - Admin",
  description: "Edit your article",
};

async function getArticle(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return null;
  }

  try {
    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!article) {
      return null;
    }

    // Check permissions
    if (
      session.user.role === "AUTHOR" &&
      article.authorId !== session.user.id
    ) {
      return null;
    }

    return article;
  } catch (error) {
    console.error("Error fetching article:", error);
    return null;
  }
}

export default async function EditArticlePage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const article = await getArticle(params.id);

  if (!article) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Edit Article</h1>
        <p className="text-muted-foreground mt-1">
          Update your article content and settings
        </p>
      </div>
      <ArticleEditor article={article} />
    </div>
  );
}
