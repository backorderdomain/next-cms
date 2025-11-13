import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import slugify from "slugify";
import { z } from "zod";

const updateArticleSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  slug: z.string().optional(),
  content: z.string().optional(),
  excerpt: z.string().optional(),
  thumbnail: z.string().optional(),
  status: z.enum(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"]).optional(),
  scheduledAt: z.string().nullable().optional(),
  categoryIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  canonicalUrl: z.string().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
});

// GET /api/articles/[id] - Fetch single article
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const article = await prisma.article.findUnique({
      where: { id: params.id },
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
        _count: {
          select: {
            revisions: true,
            views: true,
          },
        },
      },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Check permissions - authors can only view their own articles
    if (
      session.user.role === "AUTHOR" &&
      article.authorId !== session.user.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(article);
  } catch (error) {
    console.error("Error fetching article:", error);
    return NextResponse.json(
      { error: "Failed to fetch article" },
      { status: 500 }
    );
  }
}

// PUT /api/articles/[id] - Update article
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateArticleSchema.parse(body);

    // Check if article exists
    const existingArticle = await prisma.article.findUnique({
      where: { id: params.id },
    });

    if (!existingArticle) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Check permissions
    const canEdit =
      session.user.role === "ADMIN" ||
      session.user.role === "EDITOR" ||
      existingArticle.authorId === session.user.id;

    if (!canEdit) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Handle slug update
    let slug = validatedData.slug;
    if (validatedData.title && !validatedData.slug) {
      slug = slugify(validatedData.title, { lower: true, strict: true });
    }

    // Ensure slug is unique (if changed)
    if (slug && slug !== existingArticle.slug) {
      let slugExists = await prisma.article.findUnique({ where: { slug } });
      let counter = 1;
      const baseSlug = slug;
      while (slugExists && slugExists.id !== params.id) {
        slug = `${baseSlug}-${counter}`;
        slugExists = await prisma.article.findUnique({ where: { slug } });
        counter++;
      }
    }

    // Check if content or title changed (for revision creation)
    const shouldCreateRevision =
      (validatedData.title && validatedData.title !== existingArticle.title) ||
      (validatedData.content && validatedData.content !== existingArticle.content);

    // Update article
    const updateData: any = {
      title: validatedData.title,
      slug,
      content: validatedData.content,
      excerpt: validatedData.excerpt,
      thumbnail: validatedData.thumbnail,
      status: validatedData.status,
      metaTitle: validatedData.metaTitle,
      metaDescription: validatedData.metaDescription,
      canonicalUrl: validatedData.canonicalUrl,
      ogTitle: validatedData.ogTitle,
      ogDescription: validatedData.ogDescription,
      ogImage: validatedData.ogImage,
    };

    // Handle scheduledAt - allow null
    if (validatedData.scheduledAt !== undefined) {
      updateData.scheduledAt = validatedData.scheduledAt ? new Date(validatedData.scheduledAt) : null;
    }

    // Set publishedAt when status changes to PUBLISHED
    if (
      validatedData.status === "PUBLISHED" &&
      existingArticle.status !== "PUBLISHED"
    ) {
      updateData.publishedAt = new Date();
    }

    // Handle categories
    if (validatedData.categoryIds !== undefined) {
      // Delete existing category relations
      await prisma.articleCategory.deleteMany({
        where: { articleId: params.id },
      });

      // Create new relations
      if (validatedData.categoryIds.length > 0) {
        updateData.categories = {
          create: validatedData.categoryIds.map((categoryId) => ({
            category: { connect: { id: categoryId } },
          })),
        };
      }
    }

    // Handle tags
    if (validatedData.tagIds !== undefined) {
      // Delete existing tag relations
      await prisma.articleTag.deleteMany({
        where: { articleId: params.id },
      });

      // Create new relations
      if (validatedData.tagIds.length > 0) {
        updateData.tags = {
          create: validatedData.tagIds.map((tagId) => ({
            tag: { connect: { id: tagId } },
          })),
        };
      }
    }

    const article = await prisma.article.update({
      where: { id: params.id },
      data: updateData,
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

    // Create revision if content or title changed
    if (shouldCreateRevision) {
      await prisma.revision.create({
        data: {
          articleId: article.id,
          title: article.title,
          content: article.content,
          excerpt: article.excerpt,
          createdBy: session.user.id,
        },
      });
    }

    return NextResponse.json(article);
  } catch (error) {
    console.error("Error updating article:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update article" },
      { status: 500 }
    );
  }
}

// DELETE /api/articles/[id] - Delete article
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if article exists
    const existingArticle = await prisma.article.findUnique({
      where: { id: params.id },
    });

    if (!existingArticle) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Check permissions - only author, admin, or editor can delete
    const canDelete =
      session.user.role === "ADMIN" ||
      session.user.role === "EDITOR" ||
      existingArticle.authorId === session.user.id;

    if (!canDelete) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete article (cascades to relations)
    await prisma.article.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting article:", error);
    return NextResponse.json(
      { error: "Failed to delete article" },
      { status: 500 }
    );
  }
}
