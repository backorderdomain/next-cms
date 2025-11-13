import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";

const restoreSchema = z.object({
  revisionId: z.string().min(1, "Revision ID is required"),
});

// POST /api/articles/[id]/restore - Restore article from a revision
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { revisionId } = restoreSchema.parse(body);

    // Check if article exists
    const article = await prisma.article.findUnique({
      where: { id: params.id },
      select: { id: true, authorId: true },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Check permissions
    const canRestore =
      session.user.role === "ADMIN" ||
      session.user.role === "EDITOR" ||
      article.authorId === session.user.id;

    if (!canRestore) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get revision
    const revision = await prisma.revision.findUnique({
      where: { id: revisionId },
    });

    if (!revision || revision.articleId !== params.id) {
      return NextResponse.json(
        { error: "Revision not found" },
        { status: 404 }
      );
    }

    // Update article with revision data
    const updatedArticle = await prisma.article.update({
      where: { id: params.id },
      data: {
        title: revision.title,
        content: revision.content,
        excerpt: revision.excerpt,
      },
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

    // Create a new revision for the restore action
    await prisma.revision.create({
      data: {
        articleId: updatedArticle.id,
        title: updatedArticle.title,
        content: updatedArticle.content,
        excerpt: updatedArticle.excerpt,
        createdBy: session.user.id,
      },
    });

    return NextResponse.json(updatedArticle);
  } catch (error) {
    console.error("Error restoring article:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to restore article" },
      { status: 500 }
    );
  }
}
