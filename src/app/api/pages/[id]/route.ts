import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import slugify from "slugify";
import { z } from "zod";

const updatePageSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  published: z.boolean().default(false),
  order: z.number().default(0),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  canonicalUrl: z.string().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
});

// GET /api/pages/[id] - Get single page
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only ADMIN and EDITOR can access pages
    if (!["ADMIN", "EDITOR"].includes(session.user.role)) {
      return NextResponse.json(
        { error: "You don't have permission to access pages" },
        { status: 403 }
      );
    }

    const page = await prisma.page.findUnique({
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
      },
    });

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    console.error("Error fetching page:", error);
    return NextResponse.json(
      { error: "Failed to fetch page" },
      { status: 500 }
    );
  }
}

// PUT /api/pages/[id] - Update page
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only ADMIN and EDITOR can update pages
    if (!["ADMIN", "EDITOR"].includes(session.user.role)) {
      return NextResponse.json(
        { error: "You don't have permission to update pages" },
        { status: 403 }
      );
    }

    // Check if page exists
    const existingPage = await prisma.page.findUnique({
      where: { id: params.id },
    });

    if (!existingPage) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = updatePageSchema.parse(body);

    // Handle slug uniqueness
    let slug = validatedData.slug || slugify(validatedData.title, { lower: true, strict: true });

    if (slug !== existingPage.slug) {
      let slugExists = await prisma.page.findUnique({ where: { slug } });
      let counter = 1;
      while (slugExists && slugExists.id !== params.id) {
        slug = `${validatedData.slug || slugify(validatedData.title, { lower: true, strict: true })}-${counter}`;
        slugExists = await prisma.page.findUnique({ where: { slug } });
        counter++;
      }
    }

    // Update page
    const page = await prisma.page.update({
      where: { id: params.id },
      data: {
        title: validatedData.title,
        slug,
        content: validatedData.content,
        published: validatedData.published,
        order: validatedData.order,
        metaTitle: validatedData.metaTitle,
        metaDescription: validatedData.metaDescription,
        canonicalUrl: validatedData.canonicalUrl,
        ogTitle: validatedData.ogTitle,
        ogDescription: validatedData.ogDescription,
        ogImage: validatedData.ogImage,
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
      },
    });

    return NextResponse.json(page);
  } catch (error) {
    console.error("Error updating page:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update page" },
      { status: 500 }
    );
  }
}

// DELETE /api/pages/[id] - Delete page
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only ADMIN and EDITOR can delete pages
    if (!["ADMIN", "EDITOR"].includes(session.user.role)) {
      return NextResponse.json(
        { error: "You don't have permission to delete pages" },
        { status: 403 }
      );
    }

    // Check if page exists
    const page = await prisma.page.findUnique({
      where: { id: params.id },
    });

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    // Delete page
    await prisma.page.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Page deleted successfully" });
  } catch (error) {
    console.error("Error deleting page:", error);
    return NextResponse.json(
      { error: "Failed to delete page" },
      { status: 500 }
    );
  }
}
