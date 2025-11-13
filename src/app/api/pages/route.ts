import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import slugify from "slugify";
import { z } from "zod";

const createPageSchema = z.object({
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

// GET /api/pages - List all pages
export async function GET(request: NextRequest) {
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

    const pages = await prisma.page.findMany({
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
      orderBy: [
        { order: "asc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(pages);
  } catch (error) {
    console.error("Error fetching pages:", error);
    return NextResponse.json(
      { error: "Failed to fetch pages" },
      { status: 500 }
    );
  }
}

// POST /api/pages - Create new page
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only ADMIN and EDITOR can create pages
    if (!["ADMIN", "EDITOR"].includes(session.user.role)) {
      return NextResponse.json(
        { error: "You don't have permission to create pages" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createPageSchema.parse(body);

    // Generate slug if not provided
    let slug = validatedData.slug || slugify(validatedData.title, { lower: true, strict: true });

    // Ensure slug is unique
    let slugExists = await prisma.page.findUnique({ where: { slug } });
    let counter = 1;
    while (slugExists) {
      slug = `${validatedData.slug || slugify(validatedData.title, { lower: true, strict: true })}-${counter}`;
      slugExists = await prisma.page.findUnique({ where: { slug } });
      counter++;
    }

    // Create page
    const page = await prisma.page.create({
      data: {
        title: validatedData.title,
        slug,
        content: validatedData.content,
        published: validatedData.published,
        order: validatedData.order,
        authorId: session.user.id,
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

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    console.error("Error creating page:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create page" },
      { status: 500 }
    );
  }
}
